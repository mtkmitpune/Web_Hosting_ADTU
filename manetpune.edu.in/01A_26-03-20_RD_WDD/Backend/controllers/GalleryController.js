const db = require('../config/db');
const path = require('path');
const fs = require('fs');

const uploadDir = path.join(__dirname, '..', 'uploads', 'manet_gallery');

// Create folder if it does not exist
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

// =====================
// Helper: parse gallery images safely
// =====================
const parseGalleryImages = (value) => {
  if (!value) return [];
  
  // If it's already an array (MySQL JSON type), return it
  if (Array.isArray(value)) return value;
  
  // If it's a string, try to parse it
  if (typeof value === 'string') {
    try {
      const parsed = JSON.parse(value);
      if (Array.isArray(parsed)) return parsed;
      return [parsed];
    } catch {
      // If JSON.parse fails, treat it as a single path
      return [value];
    }
  }
  
  return [];
};

exports.create = async (req, res) => {
  try {
    const { title, from_date, to_date, meta_tag } = req.body;
    const created_by = req.admin?.id || req.user?.id;
    if (!created_by) {
      console.log('Auth object:', req.admin, req.user);
      return res.status(401).json({ success: false, message: 'Unauthorized' });
    }

    let file_paths = [];
    if (req.files && req.files.length > 0) {
      file_paths = req.files.map(file => `/uploads/manet_gallery/${file.filename}`);
    }

    const gallery_images = file_paths.length > 0 ? JSON.stringify(file_paths) : null;
    
    const [result] = await db.query(
      `INSERT INTO manet_gallery
       (title, from_date, to_date, meta_tag, gallery_image, status, created_by)
       VALUES (?, ?, ?, ?, ?, 'pending', ?)`,
      [title, from_date || null, to_date || null, meta_tag, gallery_images, created_by]
    );

    res.json({ success: true, message: 'Gallery created successfully', id: result.insertId });
  } catch (err) {
    console.error('CREATE GALLERY ERROR:', err);
    res.status(500).json({ success: false, message: 'Server Error' });
  }
};

// =====================
// PUBLIC: Approved Gallery
// =====================
exports.getPublic = async (req, res) => {
  try {
    const { year } = req.query;
    let query = "SELECT * FROM manet_gallery WHERE status='approved'";
    const params = [];
    
    if (year) {
      query += " AND YEAR(from_date) = ?";
      params.push(year);
    }
    
    query += " ORDER BY from_date DESC";
    
    const [rows] = await db.query(query, params);
    rows.forEach(row => {
      row.gallery_image = parseGalleryImages(row.gallery_image);
    });
    res.json({ success: true, data: rows });
  } catch (err) {
    console.error('GET PUBLIC GALLERY ERROR:', err);
    res.status(500).json({ success: false, message: 'Server Error' });
  }
};

// =====================
// PUBLIC: Available Years
// =====================
exports.getAvailableYears = async (req, res) => {
  try {
    const query = `
      SELECT DISTINCT YEAR(from_date) AS year
      FROM manet_gallery
      WHERE status='approved'
      ORDER BY year DESC
    `;
    const [rows] = await db.query(query);
    res.json({ success: true, data: rows.map(r => r.year) });
  } catch (err) {
    console.error('GET GALLERY YEARS ERROR:', err);
    res.status(500).json({ success: false, message: 'Server Error' });
  }
};



// =====================
// ADMIN: Update Gallery
// =====================
exports.update = async (req, res) => {
  try {
    const id = req.params.id;
    const { title, from_date, to_date, meta_tag } = req.body;
    const userRole = req.user?.role || req.admin?.role;

    const updates = [];
    const values = [];

    if (title) { updates.push('title=?'); values.push(title); }
    if (from_date !== undefined) { updates.push('from_date=?'); values.push(from_date || null); }
    if (to_date !== undefined) { updates.push('to_date=?'); values.push(to_date || null); }
    if (meta_tag !== undefined) { updates.push('meta_tag=?'); values.push(meta_tag); }

    if (req.files && req.files.length > 0) {
      const new_file_paths = req.files.map(f => `/uploads/manet_gallery/${f.filename}`);
      updates.push('gallery_image=?');
      values.push(JSON.stringify(new_file_paths));
    }

    // If web coordinator edits, set status to pending for approval
    if (userRole === 'web_coordinator') {
      updates.push('status=?');
      values.push('pending');
      updates.push('approved_by=?');
      values.push(null);
    }

    if (updates.length === 0) {
      return res.status(400).json({ success: false, message: 'No fields to update' });
    }

    values.push(id);

    await db.query(`UPDATE manet_gallery SET ${updates.join(', ')} WHERE id=?`, values);
    
    const responseMessage = userRole === 'web_coordinator' ? 'Gallery updated, pending approval' : 'Gallery updated successfully';
    res.json({ success: true, message: responseMessage });
  } catch (err) {
    console.error('UPDATE GALLERY ERROR:', err);
    res.status(500).json({ success: false, message: 'Server Error' });
  }
};

// =====================
// ADMIN: Delete Gallery
// =====================
exports.delete = async (req, res) => {
  try {
    const id = req.params.id;
    const [rows] = await db.query("SELECT * FROM manet_gallery WHERE id=?", [id]);
    if (!rows.length) return res.status(404).json({ success: false, message: "Gallery not found" });

    await db.query("DELETE FROM manet_gallery WHERE id=?", [id]);
    res.json({ success: true, message: "Gallery deleted" });
  } catch (err) {
    console.error("DELETE GALLERY ERROR:", err);
    res.status(500).json({ success: false, message: "Server Error" });
  }
};

// =====================
// ADMIN: Approve Gallery
// =====================
exports.approve = async (req, res) => {
  console.log('=== CONTROLLER APPROVE CALLED ===');
  try {
    const id = parseInt(req.params.id);
    console.log('Processing gallery ID:', id);
    
    const [result] = await db.query(
      "UPDATE manet_gallery SET status = 'approved' WHERE id = ?", 
      [id]
    );
    
    console.log('Database update result:', result);
    console.log('Affected rows:', result.affectedRows);
    
    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: 'Gallery not found' });
    }
    
    res.json({ success: true, message: "Gallery approved successfully" });
  } catch (err) {
    console.error("APPROVE ERROR:", err);
    res.status(500).json({ success: false, message: err.message });
  }
};

// =====================
// ADMIN: Reject Gallery
// =====================
exports.reject = async (req, res) => {
  try {
    const id = req.params.id;
    await db.query(
      "UPDATE manet_gallery SET status='rejected' WHERE id=?",
      [id]
    );
    res.json({ success: true, message: "Gallery rejected" });
  } catch (err) {
    console.error("REJECT GALLERY ERROR:", err);
    res.status(500).json({ success: false, message: "Server Error" });
  }
};

// =====================
// ADMIN: List Gallery
// =====================
exports.list = async (req, res) => {
  try {
    const [rows] = await db.query(`SELECT * FROM manet_gallery ORDER BY created_at DESC`);

    // Use safe parser
    rows.forEach(row => {
      row.gallery_image = parseGalleryImages(row.gallery_image);
    });

    res.json({ success: true, data: rows });
  } catch (err) {
    console.error('LIST GALLERY ERROR:', err);
    res.status(500).json({ success: false, message: 'Server Error' });
  }
};
