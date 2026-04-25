const db = require("../config/db");
const path = require("path");
const fs = require("fs").promises;
const uploadDir = path.join(__dirname, "..", "uploads", "exam_notices");

// Ensure upload directory exists
const ensureUploadDir = async () => {
  try {
    await fs.mkdir(uploadDir, { recursive: true });
  } catch (err) {
    console.error('Error creating upload directory:', err);
  }
};

// Process and save file
const processFile = async (file) => {
  if (!file) return null;

  await ensureUploadDir();

  const ext = path.extname(file.originalname) || '.pdf';
  const filename = `exam_${Date.now()}_${Math.random().toString(36).substring(7)}${ext}`;
  const filepath = path.join(uploadDir, filename);

  await fs.writeFile(filepath, file.buffer);

  return `/uploads/exam_notices/${filename}`;
};

// =============================
// PUBLIC: Approved Notices
// =============================
// exports.getPublic = async (req, res) => {
//   try {
//     const { notice_type } = req.query;

//     const [rows] = await db.query(
//       `SELECT id, category, news_title, news_date, file_path, link_text, link_url 
//        FROM exam_notices 
//        WHERE status = 'approved' AND category = ?
//        ORDER BY display_order ASC`,
//       [notice_type]
//     );

//     return res.json({ success: true, data: rows });
//   } catch (err) {
//     console.error("PUBLIC FETCH ERROR:", err);
//     return res.status(500).json({ success: false, message: "Server Error" });
//   }
// };
exports.getPublic = async (req, res) => {
  try {
    const { notice_type } = req.query;

    let sql = `SELECT id, category, news_title, news_date, file_path, link_text, link_url 
               FROM exam_notices 
               WHERE status = 'approved'`;
    const params = [];

    if (notice_type) {
      sql += ` AND category = ?`;
      params.push(notice_type);
    }

    sql += ` ORDER BY display_order ASC`;

    const [rows] = await db.query(sql, params);

    return res.json({ success: true, data: rows });
  } catch (err) {
    console.error("PUBLIC FETCH ERROR:", err);
    return res.status(500).json({ success: false, message: "Server Error" });
  }
};



// =============================
// ADMIN: List All
// =============================
exports.list = async (req, res) => {
  try {
    const { notice_type, status } = req.query;

    let sql = `SELECT * FROM exam_notices`;
    const params = [];
    const conditions = [];

    if (notice_type) {
      conditions.push('category = ?');
      params.push(notice_type);
    }

    if (status) {
      conditions.push('status = ?');
      params.push(status);
    }

    if (conditions.length > 0) {
      sql += ` WHERE ${conditions.join(' AND ')}`;
    }

    sql += ` ORDER BY created_at DESC`;

    const [rows] = await db.query(sql, params);

    return res.json({ success: true, data: rows });
  } catch (err) {
    console.error("ADMIN LIST ERROR:", err);
    return res.status(500).json({ success: false, message: "Server Error" });
  }
};

// =============================
// ADMIN: Get One
// =============================
exports.getOne = async (req, res) => {
  try {
    const id = req.params.id;

    const [rows] = await db.query(
      `SELECT * FROM exam_notices WHERE id = ?`,
      [id]
    );

    if (rows.length === 0)
      return res.status(404).json({ success: false, message: "Not Found" });

    return res.json({ success: true, data: rows[0] });
  } catch (err) {
    console.error("GET ONE ERROR:", err);
    return res.status(500).json({ success: false, message: "Server Error" });
  }
};

// =============================
// ADMIN: Create
// =============================
exports.create = async (req, res) => {
  try {
    const {
      category,
      notice_type,
      news_title,
      news_date,
      display_order,
      link_text,
      link_url
    } = req.body;

    console.log('Received body:', req.body);
    console.log('category:', category);
    console.log('notice_type:', notice_type);
    
    const finalCategory = category || notice_type;
    
    const file_path = req.file ? await processFile(req.file) : null;
    const created_by = req.user?.id || req.admin?.id;
    
    if (!finalCategory) {
      console.log('No category found, using default');
      const defaultCategory = 'notice';
      console.log('Using default category:', defaultCategory);
      
      const [result] = await db.query(
        `INSERT INTO exam_notices 
         (category, news_title, news_date, file_path, display_order, status, created_by, link_text, link_url) 
         VALUES (?, ?, ?, ?, ?, 'pending', ?, ?, ?)`,
        [
          defaultCategory,
          news_title,
          news_date,
          file_path,
          display_order,
          created_by,
          link_text,
          link_url
        ]
      );
      
      return res.json({ success: true, message: "Notice Created", id: result.insertId });
    }

    const [result] = await db.query(
      `INSERT INTO exam_notices 
       (category, news_title, news_date, file_path, display_order, status, created_by, link_text, link_url) 
       VALUES (?, ?, ?, ?, ?, 'pending', ?, ?, ?)`,
      [
        finalCategory,
        news_title,
        news_date || null,
        file_path,
        display_order || 0,
        created_by,
        link_text || null,
        link_url || null
      ]
    );

    return res.json({ success: true, message: "Notice Created", id: result.insertId });
  } catch (err) {
    console.error("CREATE ERROR:", err);
    return res.status(500).json({ success: false, message: "Server Error" });
  }
};

// =============================
// ADMIN: Update
// =============================
exports.update = async (req, res) => {
  try {
    const id = req.params.id;
    const userRole = req.user?.role || req.admin?.role;

    let file_path = null;
    if (req.file) {
      file_path = await processFile(req.file);
    }

    const {
      news_title,
      news_date,
      display_order,
      status,
      link_text,
      link_url
    } = req.body;

    const updates = [];
    const values = [];

    if (news_title) updates.push("news_title = ?"), values.push(news_title);
    if (news_date) updates.push("news_date = ?"), values.push(news_date);
    if (display_order) updates.push("display_order = ?"), values.push(display_order);
    if (status) updates.push("status = ?"), values.push(status);
    updates.push("link_text = ?"), values.push(link_text || null);
    updates.push("link_url = ?"), values.push(link_url || null);
    if (file_path) updates.push("file_path = ?"), values.push(file_path);

    // If web coordinator edits, set status to pending for approval
    if (userRole === 'web_coordinator') {
      updates.push('status = ?');
      values.push('pending');
      updates.push('approved_by = ?');
      values.push(null);
    }

    values.push(id);

    await db.query(
      `UPDATE exam_notices SET ${updates.join(", ")} WHERE id = ?`,
      values
    );

    const responseMessage = userRole === 'web_coordinator' ? 'Notice updated, pending approval' : 'Notice Updated';
    return res.json({ success: true, message: responseMessage });
  } catch (err) {
    console.error("UPDATE ERROR:", err);
    return res.status(500).json({ success: false, message: "Server Error" });
  }
};

// =============================
// ADMIN: Delete
// =============================
exports.delete = async (req, res) => {
  try {
    const id = req.params.id;

    await db.query(`DELETE FROM exam_notices WHERE id = ?`, [id]);

    return res.json({ success: true, message: "Notice Deleted" });
  } catch (err) {
    console.error("DELETE ERROR:", err);
    return res.status(500).json({ success: false, message: "Server Error" });
  }
};

// =============================
// ADMIN: Submit for Approval
// =============================
exports.submit = async (req, res) => {
  try {
    const id = req.params.id;

    await db.query(
      `UPDATE exam_notices SET status = 'under_review' WHERE id = ?`,
      [id]
    );

    return res.json({ success: true, message: "Submitted for approval" });
  } catch (err) {
    console.error("SUBMIT ERROR:", err);
    return res.status(500).json({ success: false, message: "Server Error" });
  }
};

// =============================
// ADMIN: Approve Notice
// =============================
exports.approve = async (req, res) => {
  try {
    const id = req.params.id;

    await db.query(
      `UPDATE exam_notices SET status = 'approved' WHERE id = ?`,
      [id]
    );

    return res.json({ success: true, message: "Approved" });
  } catch (err) {
    console.error("APPROVE ERROR:", err);
    return res.status(500).json({ success: false, message: "Server Error" });
  }
};

// =============================
// ADMIN: Reject Notice
// =============================
exports.reject = async (req, res) => {
  try {
    const id = req.params.id;

    await db.query(
      `UPDATE exam_notices SET status = 'rejected' WHERE id = ?`,
      [id]
    );

    return res.json({ success: true, message: "Rejected" });
  } catch (err) {
    console.error("REJECT ERROR:", err);
    return res.status(500).json({ success: false, message: "Server Error" });
  }
};

// =============================
// ADMIN: Logs
// =============================
exports.getLogs = async (req, res) => {
  try {
    const id = req.params.id;

    const [rows] = await db.query(
      `SELECT * FROM exam_notice_logs WHERE notice_id = ? ORDER BY created_at DESC`,
      [id]
    );

    return res.json({ success: true, data: rows });
  } catch (err) {
    console.error("LOG FETCH ERROR:", err);
    return res.status(500).json({ success: false, message: "Server Error" });
  }
};
