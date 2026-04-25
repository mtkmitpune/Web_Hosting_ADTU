const db = require('../config/db');
const fs = require('fs').promises;
const path = require('path');
const sharp = require('sharp');
const csv = require('csv-parser');
const createCsvWriter = require('csv-writer').createObjectCsvWriter;

const UPLOAD_DIR = path.join(__dirname, '..', 'uploads', 'faculty');
const MAX_FILE_SIZE = 250 * 1024; // 250 KB
const IMAGE_WIDTH = 118;
const IMAGE_HEIGHT = 118;

// Ensure upload directory exists
const ensureUploadDir = async () => {
  try {
    await fs.mkdir(UPLOAD_DIR, { recursive: true });
  } catch (err) {
    console.error('Error creating upload directory:', err);
  }
};

// Get client IP and user agent
const getClientInfo = (req) => ({
  ip: req.headers['x-forwarded-for'] || req.connection.remoteAddress || req.ip || 'UNKNOWN',
  userAgent: req.headers['user-agent'] || '',
});

// Log faculty changes
const logFacultyChange = async (facultyId, action, changedBy, oldData, newData, req) => {
  const { ip, userAgent } = getClientInfo(req);
  try {
    await db.query(
      `INSERT INTO faculty_change_logs 
       (faculty_id, action, changed_by, old_data, new_data, ip_address, user_agent) 
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        facultyId,
        action,
        changedBy,
        oldData ? JSON.stringify(oldData) : null,
        newData ? JSON.stringify(newData) : null,
        ip,
        userAgent,
      ]
    );
  } catch (err) {
    console.error('Error logging faculty change:', err);
  }
};

// Process and save image
const processImage = async (file) => {
  if (!file) return null;

  // Check file size
  if (file.size > MAX_FILE_SIZE) {
    throw new Error('Image size must be less than 250 KB');
  }

  await ensureUploadDir();

  const filename = `faculty_${Date.now()}_${Math.random().toString(36).substring(7)}.webp`;
  const filepath = path.join(UPLOAD_DIR, filename);

  // Resize and convert to webp
  await sharp(file.buffer)
    .resize(IMAGE_WIDTH, IMAGE_HEIGHT, {
      fit: 'cover',
      position: 'center',
    })
    .webp({ quality: 85 })
    .toFile(filepath);

  return `/uploads/faculty/${filename}`;
};

// Delete old image file
const deleteImageFile = async (imagePath) => {
  if (!imagePath) return;
  try {
    const fullPath = path.join(__dirname, '..', imagePath);
    await fs.unlink(fullPath);
  } catch (err) {
    // File might not exist, ignore error
    console.error('Error deleting image file:', err);
  }
};

// Get public faculty list (approved only, no auth required)
exports.getPublicFaculty = async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT f.id, f.name, f.designation, f.profile_picture
       FROM faculty f
       WHERE f.status = 'approved'
       ORDER BY f.created_at DESC`
    );
    res.json({ faculty: rows || [] });
  } catch (err) {
    console.error('Error getting public faculty:', err);
    res.status(500).json({ message: 'Server error', faculty: [] });
  }
};

// List all faculty (with approval status filter)
exports.listFaculty = async (req, res) => {
  const { status, include_pending } = req.query;
  const userRole = req.user.role;

  try {
    let query = `
      SELECT f.*, 
             u1.name AS created_by_name,
             u2.name AS approved_by_name
      FROM faculty f
      LEFT JOIN users u1 ON f.created_by = u1.id
      LEFT JOIN users u2 ON f.approved_by = u2.id
    `;

    const conditions = [];
    const values = [];

    // Superadmin can see all by default (including pending, rejected)
    // Web coordinators can see approved and pending (to track their submissions)
    if (userRole === 'superadmin') {
      if (status) {
        // If specific status is requested, filter by it
        conditions.push('f.status = ?');
        values.push(status);
      }
      // If include_pending is explicitly false, only show live
      // Otherwise, superadmin sees all (live, pending, rejected)
      if (include_pending === 'false') {
        conditions.push("f.status = 'live'");
      }
      // If no status filter and include_pending is not false, show all (no filter)
    } else {
      // Web coordinators see live and pending (but not rejected)
      // This allows them to see their pending submissions
      conditions.push("f.status IN ('live', 'pending')");
    }

    if (conditions.length) {
      query += ` WHERE ${conditions.join(' AND ')}`;
    }

    query += ' ORDER BY f.created_at DESC';

    const [rows] = await db.query(query, values);
    res.json({ faculty: rows || [] });
  } catch (err) {
    console.error('Error listing faculty:', err);
    // Check if table doesn't exist
    if (err.code === 'ER_NO_SUCH_TABLE' || err.code === '42S02') {
      return res.status(500).json({ 
        message: 'Database tables not found. Please run the faculty_schema.sql script to create the required tables.' 
      });
    }
    res.status(500).json({ message: 'Server error: ' + (err.message || 'Unknown error') });
  }
};

// Get single faculty member
exports.getFaculty = async (req, res) => {
  const { id } = req.params;

  try {
    const [rows] = await db.query(
      `SELECT f.*, 
              u1.name AS created_by_name,
              u2.name AS approved_by_name
       FROM faculty f
       LEFT JOIN users u1 ON f.created_by = u1.id
       LEFT JOIN users u2 ON f.approved_by = u2.id
       WHERE f.id = ?`,
      [id]
    );

    if (!rows.length) {
      return res.status(404).json({ message: 'Faculty not found' });
    }

    res.json({ faculty: rows[0] });
  } catch (err) {
    console.error('Error getting faculty:', err);
    res.status(500).json({ message: 'Server error' });
  }
};

// Create new faculty
exports.createFaculty = async (req, res) => {
  const { name, designation } = req.body;
  const userId = req.user.id;
  const userRole = req.user.role;

  if (!name || !designation) {
    return res.status(400).json({ message: 'Name and designation are required' });
  }

  try {
    let profilePicture = null;
    if (req.file) {
      profilePicture = await processImage(req.file);
    }

    // Determine status based on role
    // Superadmin creates as live, web_coordinator creates as pending
    const status = userRole === 'superadmin' ? 'live' : 'pending';
    const approvedBy = userRole === 'superadmin' ? userId : null;

    const [result] = await db.query(
      `INSERT INTO faculty (name, designation, profile_picture, status, created_by, approved_by) 
       VALUES (?, ?, ?, ?, ?, ?)`,
      [name, designation, profilePicture, status, userId, approvedBy]
    );

    const facultyId = result.insertId;

    // Log the creation
    await logFacultyChange(
      facultyId,
      'create',
      userId,
      null,
      { name, designation, profile_picture: profilePicture, status },
      req
    );

    res.status(201).json({
      message: status === 'live' ? 'Faculty created successfully' : 'Faculty created, pending approval',
      faculty: {
        id: facultyId,
        name,
        designation,
        profile_picture: profilePicture,
        status,
      },
    });
  } catch (err) {
    console.error('Error creating faculty:', err);
    if (err.message.includes('Image size')) {
      return res.status(400).json({ message: err.message });
    }
    res.status(500).json({ message: 'Server error' });
  }
};

// Update faculty
exports.updateFaculty = async (req, res) => {
  const { id } = req.params;
  const { name, designation } = req.body;
  const userId = req.user.id;
  const userRole = req.user.role;

  try {
    // Get current faculty data
    const [currentRows] = await db.query('SELECT * FROM faculty WHERE id = ?', [id]);
    if (!currentRows.length) {
      return res.status(404).json({ message: 'Faculty not found' });
    }

    const currentFaculty = currentRows[0];
    const oldData = { ...currentFaculty };

    // Prepare update data
    const updateFields = [];
    const updateValues = [];

    if (name) {
      updateFields.push('name = ?');
      updateValues.push(name);
    }
    if (designation) {
      updateFields.push('designation = ?');
      updateValues.push(designation);
    }

    // Handle image upload
    let profilePicture = currentFaculty.profile_picture;
    if (req.file) {
      // Delete old image
      if (currentFaculty.profile_picture) {
        await deleteImageFile(currentFaculty.profile_picture);
      }
      profilePicture = await processImage(req.file);
      updateFields.push('profile_picture = ?');
      updateValues.push(profilePicture);
    }

    // Determine status based on role
    // Superadmin updates are approved immediately, web_coordinator updates need approval
    if (userRole === 'web_coordinator') {
      updateFields.push("status = 'pending'");
      updateFields.push('approved_by = NULL');
    }

    if (updateFields.length === 0) {
      return res.status(400).json({ message: 'Nothing to update' });
    }

    updateValues.push(id);

    await db.query(
      `UPDATE faculty SET ${updateFields.join(', ')}, updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
      updateValues
    );

    // Get updated data
    const [updatedRows] = await db.query('SELECT * FROM faculty WHERE id = ?', [id]);
    const newData = updatedRows[0];

    // Log the update
    await logFacultyChange(id, 'update', userId, oldData, newData, req);

    res.json({
      message: userRole === 'superadmin' ? 'Faculty updated successfully' : 'Faculty updated, pending approval',
      faculty: newData,
    });
  } catch (err) {
    console.error('Error updating faculty:', err);
    if (err.message.includes('Image size')) {
      return res.status(400).json({ message: err.message });
    }
    res.status(500).json({ message: 'Server error' });
  }
};

// Delete faculty
exports.deleteFaculty = async (req, res) => {
  const { id } = req.params;
  const userId = req.user.id;

  try {
    const [rows] = await db.query('SELECT * FROM faculty WHERE id = ?', [id]);
    if (!rows.length) {
      return res.status(404).json({ message: 'Faculty not found' });
    }

    const faculty = rows[0];

    // Delete image file
    if (faculty.profile_picture) {
      await deleteImageFile(faculty.profile_picture);
    }

    // Log before deletion
    await logFacultyChange(id, 'delete', userId, faculty, null, req);

    await db.query('DELETE FROM faculty WHERE id = ?', [id]);

    res.json({ message: 'Faculty deleted successfully' });
  } catch (err) {
    console.error('Error deleting faculty:', err);
    res.status(500).json({ message: 'Server error' });
  }
};

// Approve faculty (superadmin only)
exports.approveFaculty = async (req, res) => {
  const { id } = req.params;
  const userId = req.user.id;

  try {
    const [rows] = await db.query('SELECT * FROM faculty WHERE id = ?', [id]);
    if (!rows.length) {
      return res.status(404).json({ message: 'Faculty not found' });
    }

    const oldData = { ...rows[0] };

    await db.query(
      "UPDATE faculty SET status = 'live', approved_by = ? WHERE id = ?",
      [userId, id]
    );

    const [updatedRows] = await db.query('SELECT * FROM faculty WHERE id = ?', [id]);
    const newData = updatedRows[0];

    // Log the approval
    await logFacultyChange(id, 'approve', userId, oldData, newData, req);

    res.json({ message: 'Faculty approved successfully', faculty: newData });
  } catch (err) {
    console.error('Error approving faculty:', err);
    res.status(500).json({ message: 'Server error' });
  }
};

// Reject faculty (superadmin only)
exports.rejectFaculty = async (req, res) => {
  const { id } = req.params;
  const userId = req.user.id;

  try {
    const [rows] = await db.query('SELECT * FROM faculty WHERE id = ?', [id]);
    if (!rows.length) {
      return res.status(404).json({ message: 'Faculty not found' });
    }

    const oldData = { ...rows[0] };

    await db.query(
      "UPDATE faculty SET status = 'rejected', approved_by = ? WHERE id = ?",
      [userId, id]
    );

    const [updatedRows] = await db.query('SELECT * FROM faculty WHERE id = ?', [id]);
    const newData = updatedRows[0];

    // Log the rejection
    await logFacultyChange(id, 'reject', userId, oldData, newData, req);

    res.json({ message: 'Faculty rejected', faculty: newData });
  } catch (err) {
    console.error('Error rejecting faculty:', err);
    res.status(500).json({ message: 'Server error' });
  }
};

// Get change logs for a faculty member
exports.getFacultyLogs = async (req, res) => {
  const { id } = req.params;

  try {
    const [rows] = await db.query(
      `SELECT fcl.*, u.name AS changed_by_name, r.name AS role
       FROM faculty_change_logs fcl
       JOIN users u ON fcl.changed_by = u.id
       JOIN roles r ON u.role_id = r.id
       WHERE fcl.faculty_id = ?
       ORDER BY fcl.created_at DESC`,
      [id]
    );

    res.json({ logs: rows });
  } catch (err) {
    console.error('Error getting faculty logs:', err);
    res.status(500).json({ message: 'Server error' });
  }
};

// Export faculty data to CSV
exports.exportFaculty = async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT f.id, f.name, f.designation, f.profile_picture, f.status, 
              f.created_at, f.updated_at,
              u1.name AS created_by_name
       FROM faculty f
       LEFT JOIN users u1 ON f.created_by = u1.id
       WHERE f.status = 'live'
       ORDER BY f.created_at DESC`
    );

    const csvWriter = createCsvWriter({
      path: path.join(__dirname, '..', 'temp', 'faculty_export.csv'),
      header: [
        { id: 'id', title: 'ID' },
        { id: 'name', title: 'Name' },
        { id: 'designation', title: 'Designation' },
        { id: 'profile_picture', title: 'Profile Picture URL' },
        { id: 'created_at', title: 'Created At' },
        { id: 'updated_at', title: 'Updated At' },
        { id: 'created_by_name', title: 'Created By' },
      ],
    });

    // Ensure temp directory exists
    await fs.mkdir(path.join(__dirname, '..', 'temp'), { recursive: true });

    await csvWriter.writeRecords(rows);

    res.download(
      path.join(__dirname, '..', 'temp', 'faculty_export.csv'),
      `faculty_export_${Date.now()}.csv`,
      (err) => {
        if (err) {
          console.error('Error downloading file:', err);
        }
        // Clean up file after download
        setTimeout(() => {
          fs.unlink(path.join(__dirname, '..', 'temp', 'faculty_export.csv')).catch(() => {});
        }, 1000);
      }
    );
  } catch (err) {
    console.error('Error exporting faculty:', err);
    res.status(500).json({ message: 'Server error' });
  }
};

// Import faculty data from CSV
exports.importFaculty = async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ message: 'CSV file is required' });
  }

  const userId = req.user.id;
  const userRole = req.user.role;
  const results = [];
  const errors = [];

  try {
    const csvData = [];
    const fileContent = req.file.buffer.toString('utf8');

    // Parse CSV
    await new Promise((resolve, reject) => {
      const stream = require('stream');
      const readable = stream.Readable.from([fileContent]);

      readable
        .pipe(csv())
        .on('data', (data) => csvData.push(data))
        .on('end', resolve)
        .on('error', reject);
    });

    // Process each row
    for (let i = 0; i < csvData.length; i++) {
      const row = csvData[i];
      const name = row.Name || row.name;
      const designation = row.Designation || row.designation;

      if (!name || !designation) {
        errors.push(`Row ${i + 2}: Name and Designation are required`);
        continue;
      }

      try {
        const status = userRole === 'superadmin' ? 'approved' : 'pending';
        const approvedBy = userRole === 'superadmin' ? userId : null;

        const [result] = await db.query(
          `INSERT INTO faculty (name, designation, status, created_by, approved_by) 
           VALUES (?, ?, ?, ?, ?)`,
          [name.trim(), designation.trim(), status, userId, approvedBy]
        );

        const facultyId = result.insertId;

        // Log the creation
        await logFacultyChange(
          facultyId,
          'create',
          userId,
          null,
          { name, designation, status },
          req
        );

        results.push({ row: i + 2, name, status: 'success' });
      } catch (err) {
        errors.push(`Row ${i + 2}: ${err.message}`);
      }
    }

    res.json({
      message: `Import completed. ${results.length} successful, ${errors.length} errors`,
      results,
      errors,
    });
  } catch (err) {
    console.error('Error importing faculty:', err);
    res.status(500).json({ message: 'Server error: ' + err.message });
  }
};

