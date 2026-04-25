const db = require("../config/db");
const fs = require("fs").promises;
const path = require("path");
const sharp = require("sharp");

const UPLOAD_DIR = path.join(__dirname, "..", "uploads", "alumni_speak");
const MAX_FILE_SIZE = 200 * 1024; // 200 KB
const IMAGE_WIDTH = 200;
const IMAGE_HEIGHT = 200;

const ensureUploadDir = async () => {
  await fs.mkdir(UPLOAD_DIR, { recursive: true });
};

const getClientInfo = (req) => ({
  ip:
    req.headers["x-forwarded-for"] ||
    req.connection.remoteAddress ||
    req.ip ||
    "UNKNOWN",
  userAgent: req.headers["user-agent"] || "",
});

const logChange = async (
  alumniId,
  action,
  changedBy,
  oldData,
  newData,
  req
) => {
  const { ip, userAgent } = getClientInfo(req);
  try {
    await db.query(
      `INSERT INTO alumni_speak_logs (alumni_id, action, changed_by, old_data, new_data, ip_address, user_agent)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        alumniId,
        action,
        changedBy,
        oldData ? JSON.stringify(oldData) : null,
        newData ? JSON.stringify(newData) : null,
        ip,
        userAgent,
      ]
    );
  } catch (err) {
    console.error("Error logging alumni change:", err);
  }
};

const processImage = async (file) => {
  if (!file) return null;
  if (file.size > MAX_FILE_SIZE)
    throw new Error("Image size must be less than 200 KB");

  await ensureUploadDir();
  const filename = `alumni_${Date.now()}_${Math.random()
    .toString(36)
    .substring(7)}.webp`;
  const filepath = path.join(UPLOAD_DIR, filename);

  await sharp(file.buffer)
    .resize(IMAGE_WIDTH, IMAGE_HEIGHT, { fit: "cover", position: "center" })
    .webp({ quality: 88 })
    .toFile(filepath);

  return `/uploads/alumni_speak/${filename}`;
};

const deleteImageFile = async (imagePath) => {
  if (!imagePath) return;
  try {
    const full = path.join(__dirname, "..", imagePath);
    await fs.unlink(full);
  } catch (err) {
    // ignore missing
  }
};

// Public: approved only
exports.getPublic = async (_req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT id, student_name, placed_company, designation, passout_year, student_photo, student_message
       FROM alumni_speak
       WHERE status = 'approved'
       ORDER BY created_at DESC`
    );
    res.json({ alumni: rows || [] });
  } catch (err) {
    console.error("Error fetching public alumni:", err);
    res.status(500).json({ message: "Server error", alumni: [] });
  }
};

// Admin: list with optional status filter, role rules
exports.list = async (req, res) => {
  const { status } = req.query;
  const role = req.user.role;

  try {
    let query = `SELECT * FROM alumni_speak`;
    const conditions = [];
    const values = [];

    if (role !== "superadmin") {
      conditions.push("status IN ('approved','pending')");
    }
    if (status) {
      conditions.push("status = ?");
      values.push(status);
    }
    if (conditions.length) query += ` WHERE ${conditions.join(" AND ")}`;
    query += " ORDER BY created_at DESC";

    const [rows] = await db.query(query, values);
    res.json({ alumni: rows || [] });
  } catch (err) {
    console.error("Error listing alumni:", err);
    if (err.code === "ER_NO_SUCH_TABLE" || err.code === "42S02") {
      return res
        .status(500)
        .json({
          message:
            "Database tables not found. Please create the alumni_speak table.",
        });
    }
    res
      .status(500)
      .json({ message: "Server error: " + (err.message || "Unknown error") });
  }
};

exports.getOne = async (req, res) => {
  const { id } = req.params;
  try {
    const [rows] = await db.query("SELECT * FROM alumni_speak WHERE id = ?", [
      id,
    ]);
    if (!rows.length)
      return res.status(404).json({ message: "Alumni not found" });
    res.json({ alumni: rows[0] });
  } catch (err) {
    console.error("Error getting alumni:", err);
    res.status(500).json({ message: "Server error" });
  }
};

exports.create = async (req, res) => {
  const {
    student_name,
    placed_company,
    designation,
    passout_year,
    student_message,
  } = req.body;
  const userId = req.user.id;
  const role = req.user.role;

  if (!student_name) {
    return res
      .status(400)
      .json({ message: "Name is required" });
  }

  console.log(
    "Passout year received:",
    passout_year,
    "Length:",
    passout_year.length
  );

  try {
    const photo = req.file ? await processImage(req.file) : null;
    const status = role === "superadmin" ? "approved" : "pending";
    const approvedBy = role === "superadmin" ? userId : null;

    const [result] = await db.query(
      `INSERT INTO alumni_speak (student_name, placed_company, designation, passout_year, student_photo, student_message, status, created_by, approved_by)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        student_name,
        placed_company,
        designation ? designation.trim() : "",
        passout_year,
        photo,
        student_message ? student_message.trim() : "",
        status,
        userId,
        approvedBy,
      ]
    );

    const created = {
      id: result.insertId,
      student_name,
      placed_company,
      designation,
      passout_year,
      student_photo: photo,
      student_message,
      status,
    };

    await logChange(result.insertId, "create", userId, null, created, req);

    res.status(201).json({
      message:
        status === "approved"
          ? "Alumni added"
          : "Alumni added, pending approval",
      alumni: created,
    });
  } catch (err) {
    console.error("Error creating alumni:", err);
    if (err.message.includes("Image size"))
      return res.status(400).json({ message: err.message });
    res.status(500).json({ message: "Server error" });
  }
};

exports.update = async (req, res) => {
  const { id } = req.params;
  const {
    student_name,
    placed_company,
    designation,
    passout_year,
    student_message,
    status,
  } = req.body;
  const userId = req.user.id;
  const role = req.user.role;

  try {
    const [rows] = await db.query("SELECT * FROM alumni_speak WHERE id = ?", [
      id,
    ]);
    if (!rows.length)
      return res.status(404).json({ message: "Alumni not found" });
    const current = rows[0];

    const updates = [];
    const values = [];

    if (student_name) {
      updates.push("student_name = ?");
      values.push(student_name.trim());
    }
    if (placed_company) {
      updates.push("placed_company = ?");
      values.push(placed_company.trim());
    }
    if (designation !== undefined) {
      updates.push("designation = ?");
      values.push(designation ? designation.trim() : "");
    }
    if (passout_year) {
      updates.push("passout_year = ?");
      values.push(passout_year.trim());
    }
    if (student_message !== undefined) {
      updates.push("student_message = ?");
      values.push(student_message ? student_message.trim() : "");
    }

    let photoPath = current.student_photo;
    if (req.file) {
      if (current.student_photo) await deleteImageFile(current.student_photo);
      photoPath = await processImage(req.file);
      updates.push("student_photo = ?");
      values.push(photoPath);
    }

    if (role === "web_coordinator") {
      updates.push("status = 'pending'");
      updates.push("approved_by = NULL");
    } else if (status) {
      updates.push("status = ?");
      values.push(status);
    }

    if (!updates.length)
      return res.status(400).json({ message: "Nothing to update" });

    values.push(id);
    await db.query(
      `UPDATE alumni_speak SET ${updates.join(
        ", "
      )}, updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
      values
    );

    const [newRows] = await db.query(
      "SELECT * FROM alumni_speak WHERE id = ?",
      [id]
    );
    await logChange(id, "update", userId, current, newRows[0], req);

    res.json({
      message:
        role === "superadmin"
          ? "Alumni updated"
          : "Alumni updated, pending approval",
      alumni: newRows[0],
    });
  } catch (err) {
    console.error("Error updating alumni:", err);
    if (err.message.includes("Image size"))
      return res.status(400).json({ message: err.message });
    res.status(500).json({ message: "Server error" });
  }
};

// exports.delete = async (req, res) => {
//   const { id } = req.params;
//   const userId = req.user.id;

//   try {
//     const [rows] = await db.query('SELECT * FROM alumni_speak WHERE id = ?', [id]);
//     if (!rows.length) return res.status(404).json({ message: 'Alumni not found' });
//     const current = rows[0];

//     if (current.student_photo) await deleteImageFile(current.student_photo);
//     await db.query('DELETE FROM alumni_speak WHERE id = ?', [id]);
//     await logChange(id, 'delete', userId, current, null, req);

//     res.json({ message: 'Alumni deleted' });
//   } catch (err) {
//     console.error('Error deleting alumni:', err);
//     res.status(500).json({ message: 'Server error' });
//   }
// };
exports.delete = async (req, res) => {
  const { id } = req.params;
  const userId = req.user.id;

  try {
    const [rows] = await db.query("SELECT * FROM alumni_speak WHERE id = ?", [
      id,
    ]);

    if (!rows.length) {
      return res.status(404).json({ message: "Alumni not found" });
    }

    const current = rows[0];
    await logChange(id, "delete", userId, current, null, req);
    if (current.student_photo) {
      await deleteImageFile(current.student_photo);
    }
    await db.query("DELETE FROM alumni_speak WHERE id = ?", [id]);

    res.json({ message: "Alumni deleted" });
  } catch (err) {
    console.error("Error deleting alumni:", err);
    res.status(500).json({ message: "Server error" });
  }
};

exports.exportCSV = async (req, res) => {
  try {
    const [rows] = await db.query('SELECT student_name, placed_company, designation, passout_year, student_message, status FROM alumni_speak ORDER BY created_at DESC');
    const header = 'student_name,placed_company,designation,passout_year,student_message,status';
    const csv = [header, ...rows.map(r => `"${r.student_name}","${r.placed_company || ''}","${r.designation || ''}","${r.passout_year || ''}","${(r.student_message || '').replace(/"/g, '""')}","${r.status}"`)].join('\n');
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename="alumni_speak_${Date.now()}.csv"`);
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
      const [student_name, placed_company, designation, passout_year, student_message] = cols;
      if (!student_name) { errors.push(`Row ${i + 1}: name required`); continue; }
      await db.query('INSERT INTO alumni_speak (student_name, placed_company, designation, passout_year, student_message, status, created_by) VALUES (?, ?, ?, ?, ?, ?, ?)',
        [student_name, placed_company || '', designation || '', passout_year || '', student_message || '', 'pending', req.user.id]);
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
    const [rows] = await db.query("SELECT * FROM alumni_speak WHERE id = ?", [
      id,
    ]);
    if (!rows.length)
      return res.status(404).json({ message: "Alumni not found" });
    const current = rows[0];

    await db.query(
      "UPDATE alumni_speak SET status = 'approved', approved_by = ? WHERE id = ?",
      [userId, id]
    );
    const [newRows] = await db.query(
      "SELECT * FROM alumni_speak WHERE id = ?",
      [id]
    );
    await logChange(id, "approve", userId, current, newRows[0], req);
    res.json({ message: "Approved", alumni: newRows[0] });
  } catch (err) {
    console.error("Error approving alumni:", err);
    res.status(500).json({ message: "Server error" });
  }
};

exports.reject = async (req, res) => {
  const { id } = req.params;
  const userId = req.user.id;
  try {
    const [rows] = await db.query("SELECT * FROM alumni_speak WHERE id = ?", [
      id,
    ]);
    if (!rows.length)
      return res.status(404).json({ message: "Alumni not found" });
    const current = rows[0];

    await db.query(
      "UPDATE alumni_speak SET status = 'rejected', approved_by = ? WHERE id = ?",
      [userId, id]
    );
    const [newRows] = await db.query(
      "SELECT * FROM alumni_speak WHERE id = ?",
      [id]
    );
    await logChange(id, "reject", userId, current, newRows[0], req);
    res.json({ message: "Rejected", alumni: newRows[0] });
  } catch (err) {
    console.error("Error rejecting alumni:", err);
    res.status(500).json({ message: "Server error" });
  }
};
