const db = require('../config/db');
const fs = require('fs').promises;
const path = require('path');
const sharp = require('sharp');

const UPLOAD_DIR = path.join(__dirname, '..', 'uploads', 'placed_students');
const MAX_FILE_SIZE = 100 * 1024; // 100 KB hard limit
const IMAGE_WIDTH = 200;
const IMAGE_HEIGHT = 200;

const ensureUploadDir = async () => {
  await fs.mkdir(UPLOAD_DIR, { recursive: true });
};

const getClientInfo = (req) => ({
  ip: req.headers['x-forwarded-for'] || req.connection.remoteAddress || req.ip || 'UNKNOWN',
  userAgent: req.headers['user-agent'] || '',
});

const logChange = async (placedStudentId, action, changedBy, oldData, newData, req) => {
  const { ip, userAgent } = getClientInfo(req);
  try {
    await db.query(
      `INSERT INTO placed_students_logs (placed_student_id, action, changed_by, old_data, new_data, ip_address, user_agent)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        placedStudentId,
        action,
        changedBy,
        oldData ? JSON.stringify(oldData) : null,
        newData ? JSON.stringify(newData) : null,
        ip,
        userAgent,
      ]
    );
  } catch (err) {
    console.error('Error logging placed student change:', err);
  }
};

const processImage = async (file) => {
  if (!file) return null;
  if (file.size > MAX_FILE_SIZE) throw new Error('Image size must be less than 100 KB');

  await ensureUploadDir();
  const filename = `placed_student_${Date.now()}_${Math.random().toString(36).substring(7)}.webp`;
  const filepath = path.join(UPLOAD_DIR, filename);

  await sharp(file.buffer)
    .resize(IMAGE_WIDTH, IMAGE_HEIGHT, { fit: 'cover', position: 'center' })
    .webp({ quality: 85 })
    .toFile(filepath);

  return `/uploads/placed_students/${filename}`;
};

const deleteImageFile = async (imagePath) => {
  if (!imagePath) return;
  try {
    const full = path.join(__dirname, '..', imagePath);
    await fs.unlink(full);
  } catch (err) {
    // ignore missing
  }
};

// Public: approved only
exports.getPublic = async (_req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT id, student_name, course, company_name, passout_year, student_photo
       FROM placed_students
       WHERE status = 'approved'
       ORDER BY passout_year DESC, created_at DESC`
    );
    res.json({ placedStudents: rows || [] });
  } catch (err) {
    console.error('Error fetching public placed students:', err);
    res.status(500).json({ message: 'Server error', placedStudents: [] });
  }
};

// Admin: list with optional status filter, role rules
exports.list = async (req, res) => {
  const { status } = req.query;
  const role = req.user.role;

  try {
    let query = `SELECT * FROM placed_students`;
    const conditions = [];
    const values = [];

    if (role !== 'superadmin') {
      conditions.push("status IN ('approved','pending')");
    }
    if (status) {
      conditions.push('status = ?');
      values.push(status);
    }
    if (conditions.length) query += ` WHERE ${conditions.join(' AND ')}`;
    query += ' ORDER BY passout_year DESC, created_at DESC';

    const [rows] = await db.query(query, values);
    res.json({ placedStudents: rows || [] });
  } catch (err) {
    console.error('Error listing placed students:', err);
    if (err.code === 'ER_NO_SUCH_TABLE' || err.code === '42S02') {
      return res.status(500).json({ message: 'Run placed_students_schema.sql to create tables.' });
    }
    res.status(500).json({ message: 'Server error' });
  }
};

exports.getOne = async (req, res) => {
  const { id } = req.params;
  try {
    const [rows] = await db.query('SELECT * FROM placed_students WHERE id = ?', [id]);
    if (!rows.length) return res.status(404).json({ message: 'Placed student not found' });
    res.json({ placedStudent: rows[0] });
  } catch (err) {
    console.error('Error getting placed student:', err);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.create = async (req, res) => {
  const { student_name, course, company_name, passout_year } = req.body;
  const userId = req.user.id;
  const role = req.user.role;

  if (!student_name || !course || !company_name || !passout_year) {
    return res.status(400).json({ message: 'All fields are required' });
  }

  try {
    const photo = req.file ? await processImage(req.file) : null;
    const status = role === 'superadmin' ? 'approved' : 'pending';
    const approvedBy = role === 'superadmin' ? userId : null;

    const sql = 'INSERT INTO placed_students (student_name, course, company_name, passout_year, student_photo, status, created_by, approved_by) VALUES (?, ?, ?, ?, ?, ?, ?, ?)';
    const params = [student_name, course, company_name, passout_year, photo, status, userId, approvedBy];
    
    const [result] = await db.query(sql, params);

    const created = {
      id: result.insertId,
      student_name,
      course,
      company_name,
      passout_year,
      student_photo: photo,
      status,
    };

    await logChange(result.insertId, 'create', userId, null, created, req);

    res.status(201).json({
      message: status === 'approved' ? 'Placed student added' : 'Placed student added, pending approval',
      placedStudent: created,
    });
  } catch (err) {
    console.error('Error creating placed student:', err);
    if (err.message.includes('Image size')) return res.status(400).json({ message: err.message });
    res.status(500).json({ message: 'Server error' });
  }
};

exports.update = async (req, res) => {
  const { id } = req.params;
  const { student_name, course, placed_company, company_name, passout_year, status } = req.body;
  const userId = req.user.id;
  const role = req.user.role;

  try {
    const [rows] = await db.query('SELECT * FROM placed_students WHERE id = ?', [id]);
    if (!rows.length) return res.status(404).json({ message: 'Placed student not found' });
    const current = rows[0];

    const updates = [];
    const values = [];

    if (student_name) { updates.push('student_name = ?'); values.push(student_name); }
    if (course) { updates.push('course = ?'); values.push(course); }
    if (company_name) { updates.push('company_name = ?'); values.push(company_name); }
    if (passout_year) { updates.push('passout_year = ?'); values.push(passout_year); }

    let photoPath = current.student_photo;
    if (req.file) {
      if (current.student_photo) await deleteImageFile(current.student_photo);
      photoPath = await processImage(req.file);
      updates.push('student_photo = ?');
      values.push(photoPath);
    }

    if (role === 'web_coordinator') {
      updates.push("status = 'pending'");
      updates.push('approved_by = NULL');
    } else if (status) {
      updates.push('status = ?');
      values.push(status);
    }

    if (!updates.length) return res.status(400).json({ message: 'Nothing to update' });

    values.push(id);
    await db.query(
      `UPDATE placed_students SET ${updates.join(', ')}, updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
      values
    );

    const [newRows] = await db.query('SELECT * FROM placed_students WHERE id = ?', [id]);
    await logChange(id, 'update', userId, current, newRows[0], req);

    res.json({
      message: role === 'superadmin' ? 'Placed student updated' : 'Placed student updated, pending approval',
      placedStudent: newRows[0],
    });
  } catch (err) {
    console.error('Error updating placed student:', err);
    if (err.message.includes('Image size')) return res.status(400).json({ message: err.message });
    res.status(500).json({ message: 'Server error' });
  }
};

exports.delete = async (req, res) => {
  const { id } = req.params;
  const userId = req.user.id;

  try {
    const [rows] = await db.query('SELECT * FROM placed_students WHERE id = ?', [id]);
    if (!rows.length) return res.status(404).json({ message: 'Placed student not found' });
    const current = rows[0];

    // Log before deleting to avoid foreign key constraint
    await logChange(id, 'delete', userId, current, null, req);
    
    if (current.student_photo) await deleteImageFile(current.student_photo);
    await db.query('DELETE FROM placed_students WHERE id = ?', [id]);

    res.json({ message: 'Placed student deleted' });
  } catch (err) {
    console.error('Error deleting placed student:', err);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.exportCSV = async (req, res) => {
  try {
    const [rows] = await db.query('SELECT student_name, course, company_name, passout_year, status FROM placed_students ORDER BY created_at DESC');
    const header = 'student_name,course,company_name,passout_year,status';
    const csv = [header, ...rows.map(r => `"${r.student_name}","${r.course}","${r.company_name}","${r.passout_year}","${r.status}"`)].join('\n');
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename="placed_students_${Date.now()}.csv"`);
    res.send(csv);
  } catch (err) {
    res.status(500).json({ message: 'Export failed' });
  }
};

exports.importCSV = async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ message: 'No file uploaded' });
    const lines = req.file.buffer.toString('utf8').split('\n').filter(l => l.trim());
    const errors = [];
    let imported = 0;
    for (let i = 1; i < lines.length; i++) {
      const cols = lines[i].split(',').map(c => c.replace(/^"|"$/g, '').trim());
      const [student_name, course, company_name, passout_year] = cols;
      if (!student_name || !course || !company_name || !passout_year) { errors.push(`Row ${i + 1}: missing fields`); continue; }
      await db.query('INSERT INTO placed_students (student_name, course, company_name, passout_year, status, created_by) VALUES (?, ?, ?, ?, ?, ?)',
        [student_name, course, company_name, passout_year, 'pending', req.user.id]);
      imported++;
    }
    res.json({ message: `Imported ${imported} records`, errors });
  } catch (err) {
    res.status(500).json({ message: 'Import failed: ' + err.message });
  }
};

exports.approve = async (req, res) => {
  const { id } = req.params;
  const userId = req.user.id;
  try {
    const [rows] = await db.query('SELECT * FROM placed_students WHERE id = ?', [id]);
    if (!rows.length) return res.status(404).json({ message: 'Placed student not found' });
    const current = rows[0];
    await db.query("UPDATE placed_students SET status = 'approved', approved_by = ? WHERE id = ?", [userId, id]);
    const [newRows] = await db.query('SELECT * FROM placed_students WHERE id = ?', [id]);
    await logChange(id, 'approve', userId, current, newRows[0], req);
    res.json({ message: 'Approved', placedStudent: newRows[0] });
  } catch (err) {
    console.error('Error approving placed student:', err);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.reject = async (req, res) => {
  const { id } = req.params;
  const userId = req.user.id;
  try {
    const [rows] = await db.query('SELECT * FROM placed_students WHERE id = ?', [id]);
    if (!rows.length) return res.status(404).json({ message: 'Placed student not found' });
    const current = rows[0];

    await db.query("UPDATE placed_students SET status = 'rejected', approved_by = ? WHERE id = ?", [userId, id]);
    const [newRows] = await db.query('SELECT * FROM placed_students WHERE id = ?', [id]);
    await logChange(id, 'reject', userId, current, newRows[0], req);
    res.json({ message: 'Rejected', placedStudent: newRows[0] });
  } catch (err) {
    console.error('Error rejecting placed student:', err);
    res.status(500).json({ message: 'Server error' });
  }
};

