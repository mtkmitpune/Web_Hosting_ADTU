const db = require("../config/db");
const fs = require("fs").promises;
const path = require("path");
const createCsvWriter = require("csv-writer").createObjectCsvWriter;

const isSuperAdmin = (user) => user && user.role === "superadmin";
const isWebCoordinator = (user) => user && user.role === "web_coordinator";
const getUser = (req) => req.user || req.admin;

const logAction = async (faqId, userId, action, message) => {
  try {
    await db.query(
      `INSERT INTO faq_activity_logs (faq_id, action, performed_by)
       VALUES (?, ?, ?)`,
      [faqId, action, userId],
    );
  } catch (err) {
    console.error("Failed to log FAQ action", err);
  }
};

// FAQ TYPES
exports.getFaqTypes = async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT 
         t.id,
         t.name,
         t.slug,
         COUNT(f.id) AS total_faqs,
         SUM(CASE WHEN f.status = 'live' AND f.is_deleted = 0 THEN 1 ELSE 0 END) AS live_faqs
       FROM faq_types t
       LEFT JOIN faqs f ON f.faq_type_id = t.id AND f.is_deleted = 0
       GROUP BY t.id, t.name, t.slug
       ORDER BY t.name ASC`,
    );
    res.json(rows || []);
  } catch (err) {
    console.error("Error fetching FAQ types", err);
    res.status(500).json({ message: "Failed to fetch FAQ types" });
  }
};

exports.createFaqType = async (req, res) => {
  try {
    const { name } = req.body;
    if (!name) {
      return res.status(400).json({ message: "FAQ type name is required" });
    }
    const slug = name.trim().toLowerCase().replace(/\s+/g, "-");

    const [existing] = await db.query(
      "SELECT id FROM faq_types WHERE slug = ?",
      [slug],
    );
    if (existing.length) {
      return res.status(400).json({ message: "FAQ type already exists" });
    }

    const [result] = await db.query(
      `INSERT INTO faq_types (name, slug, created_by, updated_by)
       VALUES (?, ?, ?, ?)`,
      [name.trim(), slug, getUser(req).id, getUser(req).id],
    );

    const [rows] = await db.query(
      "SELECT id, name, slug FROM faq_types WHERE id = ?",
      [result.insertId],
    );

    res.status(201).json(rows[0]);
  } catch (err) {
    console.error("Error creating FAQ type", err);
    res.status(500).json({ message: "Failed to create FAQ type" });
  }
};

// FAQS
exports.getFaqs = async (req, res) => {
  try {
    const { typeId, status } = req.query;
    const conditions = ["is_deleted = 0"];
    const params = [];

    if (typeId) {
      conditions.push("faq_type_id = ?");
      params.push(typeId);
    }

    if (status && status !== "all") {
      conditions.push("status = ?");
      params.push(status);
    }

    const where = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";
    const [rows] = await db.query(
      `SELECT * FROM faqs ${where} ORDER BY display_order ASC, created_at ASC`,
      params,
    );

    res.json(rows || []);
  } catch (err) {
    console.error("Error fetching FAQs", err);
    res.status(500).json({ message: "Failed to fetch FAQs" });
  }
};

exports.getFaq = async (req, res) => {
  try {
    const { id } = req.params;
    const [rows] = await db.query(
      "SELECT * FROM faqs WHERE id = ? AND is_deleted = 0",
      [id],
    );

    if (!rows.length) {
      return res.status(404).json({ message: "FAQ not found" });
    }

    res.json(rows[0]);
  } catch (err) {
    console.error("Error fetching FAQ", err);
    res.status(500).json({ message: "Failed to fetch FAQ" });
  }
};

exports.createFaq = async (req, res) => {
  try {
    const { faqTypeId, question, answer } = req.body;
    if (!faqTypeId || !question || !answer) {
      return res
        .status(400)
        .json({ message: "FAQ type, question and answer are required" });
    }

    const [maxRows] = await db.query(
      `SELECT COALESCE(MAX(display_order), 0) AS maxOrder
       FROM faqs
       WHERE faq_type_id = ? AND is_deleted = 0`,
      [faqTypeId],
    );
    const nextOrder = (maxRows[0]?.maxOrder || 0) + 1;

    const status = isSuperAdmin(req.user) ? "approved" : "draft";

    const [result] = await db.query(
      `INSERT INTO faqs 
       (faq_type_id, question, answer, status, display_order, created_by, updated_by)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        faqTypeId,
        question.trim(),
        answer.trim(),
        status,
        nextOrder,
        getUser(req).id,
        getUser(req).id,
      ],
    );

    const faqId = result.insertId;

    await logAction(
      faqId,
      req.user.id,
      "create",
      `FAQ created with status ${status}`,
    );

    const [rows] = await db.query("SELECT * FROM faqs WHERE id = ?", [faqId]);

    res.status(201).json(rows[0]);
  } catch (err) {
    console.error("Error creating FAQ", err);
    res.status(500).json({ message: "Failed to create FAQ" });
  }
};

exports.updateFaq = async (req, res) => {
  try {
    const { id } = req.params;
    const [rows] = await db.query("SELECT * FROM faqs WHERE id = ?", [id]);
    if (!rows.length || rows[0].is_deleted) {
      return res.status(404).json({ message: "FAQ not found" });
    }

    const faq = rows[0];
    const user = req.user;

    if (isWebCoordinator(user) && faq.status === "live") {
      return res
        .status(403)
        .json({ message: "Cannot edit a live FAQ as web coordinator" });
    }

    const { faqTypeId, question, answer } = req.body;

    const fields = [];
    const params = [];

    if (faqTypeId) {
      fields.push("faq_type_id = ?");
      params.push(faqTypeId);
    }
    if (question) {
      fields.push("question = ?");
      params.push(question.trim());
    }
    if (answer) {
      fields.push("answer = ?");
      params.push(answer.trim());
    }

    if (
      isWebCoordinator(user) &&
      ["pending", "approved", "rejected"].includes(faq.status)
    ) {
      fields.push("status = 'draft'");
      fields.push("submitted_at = NULL");
      fields.push("approved_at = NULL");
      fields.push("rejected_at = NULL");
      fields.push("rejection_reason = NULL");
    }

    fields.push("updated_by = ?");
    params.push(user.id);

    if (!fields.length) {
      return res.status(400).json({ message: "Nothing to update" });
    }

    params.push(id);

    await db.query(
      `UPDATE faqs
       SET ${fields.join(", ")}, updated_at = CURRENT_TIMESTAMP
       WHERE id = ?`,
      params,
    );

    const [updatedRows] = await db.query("SELECT * FROM faqs WHERE id = ?", [
      id,
    ]);

    await logAction(
      id,
      user.id,
      "update",
      `FAQ updated, status ${updatedRows[0].status}`,
    );

    res.json(updatedRows[0]);
  } catch (err) {
    console.error("Error updating FAQ", err);
    res.status(500).json({ message: "Failed to update FAQ" });
  }
};

exports.submitFaq = async (req, res) => {
  try {
    const { id } = req.params;
    const [rows] = await db.query("SELECT * FROM faqs WHERE id = ?", [id]);
    if (!rows.length || rows[0].is_deleted) {
      return res.status(404).json({ message: "FAQ not found" });
    }

    const user = req.user;
    if (!isWebCoordinator(user) && !isSuperAdmin(user)) {
      return res.status(403).json({ message: "Not allowed to submit FAQ" });
    }

    await db.query(
      `UPDATE faqs
       SET status = 'pending',
           submitted_at = CURRENT_TIMESTAMP,
           rejected_at = NULL,
           rejection_reason = NULL,
           updated_by = ?
       WHERE id = ?`,
      [user.id, id],
    );

    await logAction(id, user.id, "submit", "FAQ submitted for approval");

    const [updatedRows] = await db.query("SELECT * FROM faqs WHERE id = ?", [
      id,
    ]);

    res.json(updatedRows[0]);
  } catch (err) {
    console.error("Error submitting FAQ", err);
    res.status(500).json({ message: "Failed to submit FAQ" });
  }
};

exports.approveFaq = async (req, res) => {
  try {
    const user = getUser(req);
    console.log("Approve FAQ - User:", user);
    if (!isSuperAdmin(user)) {
      return res.status(403).json({ message: "Only superadmin can approve" });
    }

    const { id } = req.params;
    const [rows] = await db.query("SELECT * FROM faqs WHERE id = ?", [id]);
    if (!rows.length || rows[0].is_deleted) {
      return res.status(404).json({ message: "FAQ not found" });
    }

    console.log("Before update - FAQ status:", rows[0].status);

    await db.query(
      `UPDATE faqs
       SET status = 'live',
           approved_at = CURRENT_TIMESTAMP,
           rejected_at = NULL,
           rejection_reason = NULL,
           updated_by = ?
       WHERE id = ?`,
      [user.id, id],
    );

    await logAction(
      id,
      user.id,
      "approve",
      "FAQ approved and made live by superadmin",
    );

    const [updatedRows] = await db.query("SELECT * FROM faqs WHERE id = ?", [
      id,
    ]);

    console.log("After update - FAQ status:", updatedRows[0].status);
    res.json(updatedRows[0]);
  } catch (err) {
    console.error("Error approving FAQ", err);
    res.status(500).json({ message: "Failed to approve FAQ" });
  }
};

exports.rejectFaq = async (req, res) => {
  try {
    const user = req.user;
    if (!isSuperAdmin(user)) {
      return res.status(403).json({ message: "Only superadmin can reject" });
    }

    const { id } = req.params;
    const { reason } = req.body;

    const [rows] = await db.query("SELECT * FROM faqs WHERE id = ?", [id]);
    if (!rows.length || rows[0].is_deleted) {
      return res.status(404).json({ message: "FAQ not found" });
    }

    const rejectionReason = reason || "Rejected by superadmin";

    await db.query(
      `UPDATE faqs
       SET status = 'rejected',
           rejected_at = CURRENT_TIMESTAMP,
           rejection_reason = ?,
           updated_by = ?
       WHERE id = ?`,
      [rejectionReason, user.id, id],
    );

    await logAction(id, user.id, "reject", `FAQ rejected: ${rejectionReason}`);

    const [updatedRows] = await db.query("SELECT * FROM faqs WHERE id = ?", [
      id,
    ]);

    res.json(updatedRows[0]);
  } catch (err) {
    console.error("Error rejecting FAQ", err);
    res.status(500).json({ message: "Failed to reject FAQ" });
  }
};

exports.publishFaq = async (req, res) => {
  try {
    const user = req.user;
    if (!isSuperAdmin(user)) {
      return res.status(403).json({ message: "Only superadmin can publish" });
    }

    const { id } = req.params;
    const [rows] = await db.query("SELECT * FROM faqs WHERE id = ?", [id]);
    if (!rows.length || rows[0].is_deleted) {
      return res.status(404).json({ message: "FAQ not found" });
    }

    const faq = rows[0];
    if (!["approved", "live"].includes(faq.status)) {
      return res
        .status(400)
        .json({ message: "FAQ must be approved before going live" });
    }

    await db.query(
      `UPDATE faqs
       SET status = 'live',
           updated_by = ?,
           updated_at = CURRENT_TIMESTAMP
       WHERE id = ?`,
      [user.id, id],
    );

    await logAction(id, user.id, "publish", "FAQ marked as live");

    const [updatedRows] = await db.query("SELECT * FROM faqs WHERE id = ?", [
      id,
    ]);

    res.json(updatedRows[0]);
  } catch (err) {
    console.error("Error publishing FAQ", err);
    res.status(500).json({ message: "Failed to publish FAQ" });
  }
};

exports.deleteFaq = async (req, res) => {
  try {
    const { id } = req.params;
    const [rows] = await db.query("SELECT * FROM faqs WHERE id = ?", [id]);
    if (!rows.length || rows[0].is_deleted) {
      return res.status(404).json({ message: "FAQ not found" });
    }

    await db.query(
      `UPDATE faqs
       SET is_deleted = 1,
           updated_by = ?,
           updated_at = CURRENT_TIMESTAMP
       WHERE id = ?`,
      [req.user.id, id],
    );

    await logAction(id, req.user.id, "delete", "FAQ soft deleted");

    res.json({ message: "FAQ deleted" });
  } catch (err) {
    console.error("Error deleting FAQ", err);
    res.status(500).json({ message: "Failed to delete FAQ" });
  }
};

// Logs for a specific FAQ (admin)
exports.getFaqLogs = async (req, res) => {
  try {
    const { id } = req.params;

    const [rows] = await db.query(
      `SELECT 
         l.id,
         l.action,
         l.created_at,
         u.name AS performed_by_name
       FROM faq_activity_logs l
       LEFT JOIN users u ON l.performed_by = u.id
       WHERE l.faq_id = ?
       ORDER BY l.created_at DESC`,
      [id],
    );

    res.json(rows || []);
  } catch (err) {
    console.error("Error fetching FAQ logs", err);
    res.status(500).json({ message: "Failed to fetch FAQ logs" });
  }
};

// Public: get live FAQs grouped by type for website display
exports.getPublicFaqs = async (req, res) => {
  try {
    console.log("Fetching public FAQs...");
    const [rows] = await db.query(
      `SELECT 
         f.id,
         f.question,
         f.answer,
         f.status,
         f.faq_type_id,
         t.name AS faq_type_name,
         t.slug AS faq_type_slug
       FROM faqs f
       JOIN faq_types t ON f.faq_type_id = t.id
       WHERE f.status = 'live' AND f.is_deleted = 0
       ORDER BY t.name ASC, f.display_order ASC, f.created_at ASC`,
    );

    console.log(`Found ${rows.length} live FAQs`);

    const grouped = {};
    for (const row of rows) {
      const typeKey = row.faq_type_slug || row.faq_type_name || "other";
      if (!grouped[typeKey]) {
        grouped[typeKey] = {
          typeId: row.faq_type_id,
          typeName: row.faq_type_name,
          typeSlug: row.faq_type_slug,
          faqs: [],
        };
      }
      grouped[typeKey].faqs.push({
        id: row.id,
        question: row.question,
        answer: row.answer,
      });
    }

    console.log("Grouped FAQs:", Object.keys(grouped));
    res.json(grouped);
  } catch (err) {
    console.error("Error getting public FAQs", err);
    res.status(500).json({ message: "Failed to load FAQs" });
  }
};

// Export FAQs (CSV) per type
exports.exportFaqs = async (req, res) => {
  const { typeId } = req.query;

  if (!typeId) {
    return res.status(400).json({ message: "typeId is required for export" });
  }

  try {
    const [typeRows] = await db.query(
      "SELECT name FROM faq_types WHERE id = ?",
      [typeId],
    );
    if (!typeRows.length) {
      return res.status(404).json({ message: "FAQ type not found" });
    }
    const typeName = typeRows[0].name;

    const [rows] = await db.query(
      `SELECT 
         f.id,
         f.question,
         f.answer,
         f.status,
         f.created_at,
         f.updated_at
       FROM faqs f
       WHERE f.faq_type_id = ? AND f.is_deleted = 0
       ORDER BY f.display_order ASC, f.created_at ASC`,
      [typeId],
    );

    const exportDir = path.join(__dirname, "..", "temp");
    await fs.mkdir(exportDir, { recursive: true });

    const filename = `faqs_${typeName.replace(/\s+/g, "_")}_${Date.now()}.csv`;
    const filePath = path.join(exportDir, filename);

    const csvWriter = createCsvWriter({
      path: filePath,
      header: [
        { id: "id", title: "ID" },
        { id: "question", title: "Question" },
        { id: "answer", title: "Answer" },
        { id: "status", title: "Status" },
        { id: "created_at", title: "Created At" },
        { id: "updated_at", title: "Updated At" },
      ],
    });

    await csvWriter.writeRecords(rows);

    res.download(filePath, filename, (err) => {
      if (err) {
        console.error("Error sending FAQ export file:", err);
      }
      setTimeout(() => {
        fs.unlink(filePath).catch(() => {});
      }, 1000);
    });
  } catch (err) {
    console.error("Error exporting FAQs:", err);
    res.status(500).json({ message: "Failed to export FAQs" });
  }
};
