const db = require('../config/db');
const path = require('path');
const fs = require('fs');
const uploadDir = path.join(__dirname, '..', 'uploads', 'manet_blogs');

if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

// =====================
// PUBLIC: Approved Blogs
// =====================
exports.getPublic = async (req, res) => {
  try {
    const { year } = req.query;
    console.log('getPublic called with year:', year);
    
    const query = `
      SELECT b.id, b.title, b.blog_by, b.blog_date, b.blog_image, b.message,
             (SELECT COUNT(*) FROM manet_blog_comments c WHERE c.blog_id = b.id) AS comment_count
      FROM manet_blogs b
      WHERE b.status = 'approved' ${year ? 'AND YEAR(b.blog_date) = ?' : ''}
      ORDER BY b.blog_date DESC
    `;
    
    console.log('Executing query:', query);
    console.log('Query params:', year ? [year] : []);
    
    const [rows] = year
      ? await db.query(query, [year])
      : await db.query(query);

    console.log('Query result rows:', rows.length);
    console.log('First few rows:', rows.slice(0, 2));

    return res.json({ success: true, data: rows });
  } catch (err) {
    console.error('GET PUBLIC BLOGS ERROR:', err);
    return res.status(500).json({ success: false, message: 'Server Error' });
  }
};

// Available years
exports.getAvailableYears = async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT DISTINCT YEAR(blog_date) AS year
       FROM manet_blogs
       WHERE status='approved'
       ORDER BY year DESC`
    );
    return res.json({ success: true, data: rows });
  } catch (err) {
    console.error('GET BLOG YEARS ERROR:', err);
    return res.status(500).json({ success: false, message: 'Server Error' });
  }
};

// =====================
// ADMIN: Get single blog
// =====================
exports.getOne = async (req, res) => {
  try {
    const id = req.params.id;
    const [rows] = await db.query(`SELECT * FROM manet_blogs WHERE id = ?`, [id]);
    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Blog not found' });
    }
    return res.json({ success: true, data: rows[0] });
  } catch (err) {
    console.error('GET BLOG ERROR:', err);
    return res.status(500).json({ success: false, message: 'Server Error' });
  }
};


// =====================
// PUBLIC: Get single blog
// =====================
exports.getOnePublic = async (req, res) => {
  try {
    const id = req.params.id;
    const [rows] = await db.query(
      `SELECT * FROM manet_blogs WHERE id = ? AND status='approved'`,
      [id]
    );
    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Blog not found' });
    }
    return res.json({ success: true, data: rows[0] });
  } catch (err) {
    console.error('GET PUBLIC BLOG ERROR:', err);
    return res.status(500).json({ success: false, message: 'Server Error' });
  }
};

// =====================
// ADMIN: List All
// =====================
exports.list = async (req, res) => {
  try {
    const [rows] = await db.query(`SELECT * FROM manet_blogs ORDER BY created_at DESC`);
    return res.json({ success: true, data: rows });
  } catch (err) {
    console.error('ADMIN LIST BLOGS ERROR:', err);
    return res.status(500).json({ success: false, message: 'Server Error' });
  }
};

// =====================
// ADMIN: Create
// =====================
exports.create = async (req, res) => {
  try {
    const { title, blog_by, blog_date, message } = req.body;
    const file_path = req.file ? `/uploads/manet_blogs/${req.file.filename}` : null;
    const created_by = req.admin?.id || req.user?.id;

    const [result] = await db.query(
      `INSERT INTO manet_blogs
       (title, blog_by, blog_date, blog_image, message, status, created_by)
       VALUES (?, ?, ?, ?, ?, 'pending', ?)`,
      [title, blog_by, blog_date || null, file_path, message, created_by]
    );

    return res.json({ success: true, message: 'Blog Created', id: result.insertId });
  } catch (err) {
    console.error('CREATE BLOG ERROR:', err);
    return res.status(500).json({ success: false, message: 'Server Error' });
  }
};

// =====================
// ADMIN: Update
// =====================
exports.update = async (req, res) => {
  try {
    const id = req.params.id;
    const { title, blog_by, blog_date, message } = req.body;
    const userRole = req.user?.role || req.admin?.role;
    let file_path = null;
    if (req.file) file_path = `/uploads/manet_blogs/${req.file.filename}`;

    const updates = [];
    const values = [];
    if (title) updates.push('title=?'), values.push(title);
    if (blog_by) updates.push('blog_by=?'), values.push(blog_by);
    if (blog_date !== undefined) updates.push('blog_date=?'), values.push(blog_date || null);
    if (message) updates.push('message=?'), values.push(message);
    if (file_path) updates.push('blog_image=?'), values.push(file_path);

    // If web coordinator edits, set status to pending for approval
    if (userRole === 'web_coordinator') {
      updates.push('status=?');
      values.push('pending');
    }

    values.push(id);

    await db.query(`UPDATE manet_blogs SET ${updates.join(', ')} WHERE id=?`, values);

    const responseMessage = userRole === 'web_coordinator' ? 'Blog updated, pending approval' : 'Blog Updated';
    return res.json({ success: true, message: responseMessage });
  } catch (err) {
    console.error('UPDATE BLOG ERROR:', err);
    return res.status(500).json({ success: false, message: 'Server Error' });
  }
};

// =====================
// ADMIN: Delete
// =====================
exports.delete = async (req, res) => {
  try {
    const id = req.params.id;
    await db.query(`DELETE FROM manet_blogs WHERE id=?`, [id]);
    return res.json({ success: true, message: 'Blog Deleted' });
  } catch (err) {
    console.error('DELETE BLOG ERROR:', err);
    return res.status(500).json({ success: false, message: 'Server Error' });
  }
};

// =====================
// ADMIN: Approve
// =====================
exports.approve = async (req, res) => {
  try {
    const id = req.params.id;
    const approved_by = req.admin?.id || req.user?.id;
    await db.query(`UPDATE manet_blogs SET status='approved', approved_by=? WHERE id=?`, [approved_by, id]);
    return res.json({ success: true, message: 'Approved' });
  } catch (err) {
    console.error('APPROVE BLOG ERROR:', err);
    return res.status(500).json({ success: false, message: 'Server Error' });
  }
};

// =====================
// ADMIN: Reject
// =====================
exports.reject = async (req, res) => {
  try {
    const id = req.params.id;
    await db.query(`UPDATE manet_blogs SET status='rejected' WHERE id=?`, [id]);
    return res.json({ success: true, message: 'Rejected' });
  } catch (err) {
    console.error('REJECT BLOG ERROR:', err);
    return res.status(500).json({ success: false, message: 'Server Error' });
  }
};
