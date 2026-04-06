const db = require('../config/db');
const fs = require('fs').promises;
const path = require('path');
const sharp = require('sharp');

// Log activity function
const logActivity = async (recruiterId, action, changedBy, oldData = null, newData = null, req = null) => {
  try {
    const ipAddress = req ? (req.headers['x-forwarded-for'] || req.connection.remoteAddress || req.socket.remoteAddress || 'unknown') : 'unknown';
    const userAgent = req ? (req.headers['user-agent'] || 'unknown') : 'unknown';
    
    await db.query(
      `INSERT INTO top_recruiters_logs (top_recruiter_id, action, changed_by, old_data, new_data, ip_address, user_agent) 
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [recruiterId, action, changedBy, oldData ? JSON.stringify(oldData) : null, newData ? JSON.stringify(newData) : null, ipAddress, userAgent]
    );
  } catch (err) {
    console.error('Error logging activity:', err);
  }
};

const UPLOAD_DIR = path.join(__dirname, '..', 'uploads', 'top_recruiters');
const MAX_FILE_SIZE = 50 * 1024; // 50 KB hard limit
const IMAGE_WIDTH = 240;
const IMAGE_HEIGHT = 120;

// Ensure upload directory exists
const ensureUploadDir = async () => {
  try {
    await fs.mkdir(UPLOAD_DIR, { recursive: true });
  } catch (err) {
    console.error('Error creating upload directory:', err);
  }
};

// Process and save logo image
const processImage = async (file) => {
  if (!file) return null;

  if (file.size > MAX_FILE_SIZE) {
    throw new Error('Image size must be less than 50 KB');
  }

  await ensureUploadDir();

  const filename = `recruiter_${Date.now()}_${Math.random().toString(36).substring(7)}.webp`;
  const filepath = path.join(UPLOAD_DIR, filename);

  await sharp(file.buffer)
    .resize(IMAGE_WIDTH, IMAGE_HEIGHT, { fit: 'contain', background: { r: 255, g: 255, b: 255, alpha: 0 } })
    .webp({ quality: 90 })
    .toFile(filepath);

  return `/uploads/top_recruiters/${filename}`;
};

const deleteImageFile = async (imagePath) => {
  if (!imagePath) return;
  try {
    const fullPath = path.join(__dirname, '..', imagePath);
    await fs.unlink(fullPath);
  } catch (err) {
    // Ignore missing file
  }
};

// Public list (active only)
exports.getPublic = async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT id, company_name, logo_path, display_order
       FROM top_recruiters
       WHERE status = 'active'
       ORDER BY display_order ASC, created_at DESC`
    );
    res.json({ recruiters: rows || [] });
  } catch (err) {
    console.error('Error fetching public recruiters:', err);
    res.status(500).json({ message: 'Server error', recruiters: [] });
  }
};

// Admin list
exports.listTopRecruiters = async (req, res) => {
  const { status } = req.query;

  try {
    let query = `SELECT * FROM top_recruiters`;
    const conditions = [];
    const values = [];

    if (status) {
      conditions.push('status = ?');
      values.push(status);
    }

    if (conditions.length) {
      query += ` WHERE ${conditions.join(' AND ')}`;
    }

    query += ' ORDER BY display_order ASC, created_at DESC';

    const [rows] = await db.query(query, values);
    res.json({ recruiters: rows || [] });
  } catch (err) {
    console.error('Error listing recruiters:', err);
    if (err.code === 'ER_NO_SUCH_TABLE' || err.code === '42S02') {
      return res.status(500).json({ message: 'Database tables not found. Please run the top_recruiters_schema.sql script.' });
    }
    res.status(500).json({ message: 'Server error' });
  }
};

exports.getTopRecruiter = async (req, res) => {
  const { id } = req.params;
  try {
    const [rows] = await db.query('SELECT * FROM top_recruiters WHERE id = ?', [id]);
    if (!rows.length) {
      return res.status(404).json({ message: 'Recruiter not found' });
    }
    res.json({ recruiter: rows[0] });
  } catch (err) {
    console.error('Error getting recruiter:', err);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.createTopRecruiter = async (req, res) => {
  const { company_name, display_order = 0 } = req.body;
  const userId = req.user.id;
  const userRole = req.user.role;

  if (!company_name) {
    return res.status(400).json({ message: 'Company name is required' });
  }

  try {
    let logoPath = null;
    if (req.file) {
      logoPath = await processImage(req.file);
    }

    // All entries go to pending status for approval
    const status = 'pending';

    const [result] = await db.query(
      `INSERT INTO top_recruiters (company_name, logo_path, display_order, status, created_by, updated_by)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [company_name, logoPath, display_order || 0, status, userId, userId]
    );

    const newRecruiter = { id: result.insertId, company_name, logo_path: logoPath, display_order, status };
    await logActivity(result.insertId, 'create', userId, null, newRecruiter, req);

    const responseMessage = userRole === 'web_coordinator' ? 'Recruiter created, pending approval' : 'Recruiter added successfully';
    res.status(201).json({
      message: responseMessage,
      recruiter: newRecruiter,
    });
  } catch (err) {
    console.error('Error creating recruiter:', err);
    if (err.message.includes('Image size')) {
      return res.status(400).json({ message: err.message });
    }
    res.status(500).json({ message: 'Server error' });
  }
};

exports.updateTopRecruiter = async (req, res) => {
  const { id } = req.params;
  const { company_name, display_order, status } = req.body;
  const userId = req.user.id;
  const userRole = req.user.role;

  try {
    const [currentRows] = await db.query('SELECT * FROM top_recruiters WHERE id = ?', [id]);
    if (!currentRows.length) {
      return res.status(404).json({ message: 'Recruiter not found' });
    }
    const current = currentRows[0];

    const updateFields = [];
    const updateValues = [];

    if (company_name) {
      updateFields.push('company_name = ?');
      updateValues.push(company_name);
    }
    if (typeof display_order !== 'undefined') {
      updateFields.push('display_order = ?');
      updateValues.push(display_order);
    }
    
    let logoPath = current.logo_path;
    if (req.file) {
      if (current.logo_path) {
        await deleteImageFile(current.logo_path);
      }
      logoPath = await processImage(req.file);
      updateFields.push('logo_path = ?');
      updateValues.push(logoPath);
    }

    // Set status based on user role
    if (userRole === 'web_coordinator') {
      updateFields.push('status = ?');
      updateValues.push('pending');
    } else if (status) {
      updateFields.push('status = ?');
      updateValues.push(status);
    }

    updateFields.push('updated_by = ?');
    updateValues.push(userId);

    if (updateFields.length === 0) {
      return res.status(400).json({ message: 'Nothing to update' });
    }

    updateValues.push(id);

    await db.query(
      `UPDATE top_recruiters SET ${updateFields.join(', ')}, updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
      updateValues
    );

    const [updatedRows] = await db.query('SELECT * FROM top_recruiters WHERE id = ?', [id]);
    await logActivity(id, 'update', userId, current, updatedRows[0], req);

    const responseMessage = userRole === 'web_coordinator' ? 'Recruiter updated, pending approval' : 'Recruiter updated successfully';
    res.json({ message: responseMessage, recruiter: updatedRows[0] });
  } catch (err) {
    console.error('Error updating recruiter:', err);
    if (err.message.includes('Image size')) {
      return res.status(400).json({ message: err.message });
    }
    res.status(500).json({ message: 'Server error' });
  }
};

exports.approveRecruiter = async (req, res) => {
  const { id } = req.params;
  const userId = req.user.id;
  const userRole = req.user.role;

  if (userRole !== 'superadmin') {
    return res.status(403).json({ message: 'Only superadmin can approve recruiters' });
  }

  try {
    const [rows] = await db.query('SELECT * FROM top_recruiters WHERE id = ?', [id]);
    if (!rows.length) {
      return res.status(404).json({ message: 'Recruiter not found' });
    }
    const oldData = rows[0];

    await db.query(
      'UPDATE top_recruiters SET status = "active", updated_by = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
      [userId, id]
    );

    const [updatedRows] = await db.query('SELECT * FROM top_recruiters WHERE id = ?', [id]);
    await logActivity(id, 'approve', userId, oldData, updatedRows[0], req);

    res.json({ message: 'Recruiter approved successfully', recruiter: updatedRows[0] });
  } catch (err) {
    console.error('Error approving recruiter:', err);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.rejectRecruiter = async (req, res) => {
  const { id } = req.params;
  const userId = req.user.id;
  const userRole = req.user.role;

  if (userRole !== 'superadmin') {
    return res.status(403).json({ message: 'Only superadmin can reject recruiters' });
  }

  try {
    const [rows] = await db.query('SELECT * FROM top_recruiters WHERE id = ?', [id]);
    if (!rows.length) {
      return res.status(404).json({ message: 'Recruiter not found' });
    }
    const oldData = rows[0];

    await db.query(
      'UPDATE top_recruiters SET status = "rejected", updated_by = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
      [userId, id]
    );

    const [updatedRows] = await db.query('SELECT * FROM top_recruiters WHERE id = ?', [id]);
    await logActivity(id, 'reject', userId, oldData, updatedRows[0], req);

    res.json({ message: 'Recruiter rejected successfully', recruiter: updatedRows[0] });
  } catch (err) {
    console.error('Error rejecting recruiter:', err);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.deleteTopRecruiter = async (req, res) => {
  const { id } = req.params;

  try {
    const [rows] = await db.query('SELECT * FROM top_recruiters WHERE id = ?', [id]);
    if (!rows.length) {
      return res.status(404).json({ message: 'Recruiter not found' });
    }
    const recruiter = rows[0];

    if (recruiter.logo_path) {
      await deleteImageFile(recruiter.logo_path);
    }

    await db.query('DELETE FROM top_recruiters WHERE id = ?', [id]);
    await logActivity(id, 'delete', req.user.id, recruiter, null, req);

    res.json({ message: 'Recruiter deleted successfully' });
  } catch (err) {
    console.error('Error deleting recruiter:', err);
    res.status(500).json({ message: 'Server error' });
  }
};

