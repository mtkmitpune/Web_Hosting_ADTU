const db = require("../config/db");
const path = require("path");
const fs = require("fs").promises;
const sharp = require("sharp");

const UPLOAD_DIR = path.join(__dirname, "..", "uploads", "latest_news");
const MAX_FILE_SIZE = 500 * 1024; // 500 KB
const IMAGE_WIDTH = 800;
const IMAGE_HEIGHT = 600;

// Ensure upload folder exists
const ensureUploadDir = async () => {
  await fs.mkdir(UPLOAD_DIR, { recursive: true });
};

const processImage = async (file) => {
  if (!file) return null;
  if (file.size > MAX_FILE_SIZE) throw new Error('Image size must be less than 500 KB');

  await ensureUploadDir();
  const filename = `news_${Date.now()}_${Math.random().toString(36).substring(7)}.webp`;
  const filepath = path.join(UPLOAD_DIR, filename);

  await sharp(file.buffer)
    .resize(IMAGE_WIDTH, IMAGE_HEIGHT, { fit: 'cover', position: 'center' })
    .webp({ quality: 85 })
    .toFile(filepath);

  return `/uploads/latest_news/${filename}`;
};

// =========================================
// PUBLIC – fetch approved news
// =========================================
// exports.getPublic= (req, res) => {
//   const query = `
//     SELECT id, category, news_title, news_date, news_photo, link_text, link_url, display_order
//     FROM latest_news
//     WHERE status = 'approved'
//     ORDER BY display_order ASC, news_date DESC
//   `;
//   db.query(query, (err, result) => {
//     if (err) return res.status(500).json({ error: err });

//     // Group by category
//     const grouped = { admissions: [], academics_exam: [], happenings: [] };
//     result.forEach((item) => {
//       if (grouped[item.category]) {
//         grouped[item.category].push(item);
//       }
//     });
    

//     res.json(grouped);
//   });
// };
exports.getPublic = async (req, res) => {
  try {
    const query = `
      SELECT id, category, news_title, description, news_date, news_photo, link_text, link_url, display_order
      FROM latest_news
      WHERE status = 'approved'
      ORDER BY display_order ASC, news_date DESC
    `;

    const [rows] = await db.query(query);

    rows.forEach(item => {
      if (item.news_photo) {
        try {
          item.news_photo = JSON.parse(item.news_photo);
        } catch {
          item.news_photo = [item.news_photo];
        }
      } else {
        item.news_photo = [];
      }
    });

    const grouped = { admissions: [], academics_exam: [], happenings: [] };
    rows.forEach(item => {
      if (grouped[item.category]) {
        grouped[item.category].push(item);
      }
    });

    res.json(grouped);
  } catch (err) {
    console.error("getPublic ERROR:", err);
    res.status(500).json({ error: err.message });
  }
};


// =========================================
// ADMIN – fetch all news
// =========================================
exports.getLatestNews = async (req, res) => {
  const { status } = req.query;
  try {
    let query = "SELECT * FROM latest_news";
    const params = [];
    
    if (status) {
      query += " WHERE status = ?";
      params.push(status);
    }
    
    query += " ORDER BY created_at DESC";
    
    const [rows] = await db.query(query, params);
    
    rows.forEach(item => {
      if (item.news_photo) {
        try {
          item.news_photo = JSON.parse(item.news_photo);
        } catch {
          item.news_photo = [item.news_photo];
        }
      } else {
        item.news_photo = [];
      }
    });
    
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
};


// =========================================
// CREATE
// =========================================
exports.createLatestNews = async (req, res) => {
  const { category, news_title, description, news_date, link_text, link_url, display_order } = req.body;
  const userId = req.user?.id || req.admin?.id;
  const userRole = req.user?.role || req.admin?.role;
  
  try {
    let photoPaths = [];
    if (req.files && req.files.length > 0) {
      for (const file of req.files) {
        const photoPath = await processImage(file);
        photoPaths.push(photoPath);
      }
    }

    const status = userRole === 'superadmin' ? 'approved' : 'pending';
    const approvedBy = userRole === 'superadmin' ? userId : null;
    const photoJson = photoPaths.length > 0 ? JSON.stringify(photoPaths) : null;

    const [result] = await db.query(
      `INSERT INTO latest_news (category, news_title, description, news_date, news_photo, link_text, link_url, display_order, status, created_by, approved_by)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [category, news_title, description || null, news_date, photoJson, link_text || '', link_url || '', display_order || 0, status, userId, approvedBy]
    );

    res.status(201).json({ 
      message: status === 'approved' ? 'News added' : 'News added, pending approval',
      id: result.insertId 
    });
  } catch (err) {
    console.error('Error creating news:', err);
    if (err.message.includes('Image size')) return res.status(400).json({ message: err.message });
    res.status(500).json({ message: 'Server error' });
  }
};

// =========================================
// UPDATE
// =========================================
exports.updateLatestNews = async (req, res) => {
  const { id } = req.params;
  const { category, news_title, description, news_date, link_text, link_url, display_order } = req.body;
  const userRole = req.user?.role || req.admin?.role;
  
  try {
    const updates = [];
    const values = [];

    if (category !== undefined) { updates.push('category = ?'); values.push(category); }
    if (news_title !== undefined) { updates.push('news_title = ?'); values.push(news_title); }
    if (description !== undefined) { updates.push('description = ?'); values.push(description || null); }
    if (news_date !== undefined) { updates.push('news_date = ?'); values.push(news_date); }
    if (link_text !== undefined) { updates.push('link_text = ?'); values.push(link_text || ''); }
    if (link_url !== undefined) { updates.push('link_url = ?'); values.push(link_url || ''); }
    if (display_order !== undefined) { updates.push('display_order = ?'); values.push(display_order || 0); }

    if (req.files && req.files.length > 0) {
      let photoPaths = [];
      for (const file of req.files) {
        const photoPath = await processImage(file);
        photoPaths.push(photoPath);
      }
      updates.push('news_photo = ?');
      values.push(JSON.stringify(photoPaths));
    }

    if (userRole === 'web_coordinator') {
      updates.push("status = 'pending'");
      updates.push('approved_by = NULL');
    }

    if (!updates.length) return res.status(400).json({ message: 'Nothing to update' });

    values.push(id);
    await db.query(
      `UPDATE latest_news SET ${updates.join(', ')}, updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
      values
    );

    res.json({ message: 'News updated' });
  } catch (err) {
    console.error('Error updating news:', err);
    res.status(500).json({ message: 'Server error' });
  }
};

// =========================================
// DELETE
// =========================================
exports.deleteLatestNews = async (req, res) => {
  const { id } = req.params;
  try {
    await db.query('DELETE FROM latest_news WHERE id = ?', [id]);
    res.json({ message: 'News deleted' });
  } catch (err) {
    console.error('Error deleting news:', err);
    res.status(500).json({ message: 'Server error' });
  }
};

// =========================================
// APPROVE
// =========================================
exports.approve = async (req, res) => {
  const { id } = req.params;
  const userId = req.user?.id || req.admin?.id;
  try {
    await db.query(
      "UPDATE latest_news SET status = 'approved', approved_by = ? WHERE id = ?",
      [userId, id]
    );
    res.json({ message: 'Approved' });
  } catch (err) {
    console.error('Error approving news:', err);
    res.status(500).json({ message: 'Server error' });
  }
};

// =========================================
// REJECT
// =========================================
exports.reject = async (req, res) => {
  const { id } = req.params;
  const userId = req.user?.id || req.admin?.id;
  try {
    await db.query(
      "UPDATE latest_news SET status = 'rejected', approved_by = ? WHERE id = ?",
      [userId, id]
    );
    res.json({ message: 'Rejected' });
  } catch (err) {
    console.error('Error rejecting news:', err);
    res.status(500).json({ message: 'Server error' });
  }
};

// =========================================
// Logs (optional)
// =========================================
exports.getLatestNewsLogs = (req, res) => {
  const { id } = req.params;
  db.query(
    "SELECT * FROM latest_news_logs WHERE news_id=? ORDER BY created_at DESC",
    [id],
    (err, result) => {
      if (err) return res.status(500).json({ error: err });
      res.json(result);
    }
  );
};
