const express = require("express");
const router = express.Router();
const controller = require("../controllers/latestNewsController");
const { requireAdminAuth, requireRole } = require("../middleware/adminAuth");
const multer = require("multer");

// Multer Upload Settings
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 500 * 1024 }, // 500 KB per file
  fileFilter(req, file, cb) {
    if (!file.mimetype.startsWith("image/")) {
      return cb(new Error("Only image files allowed"));
    }
    cb(null, true);
  }
});

// ===========================
// PUBLIC ROUTES
// ===========================
router.get("/public", controller.getPublic);

// ===========================
// ADMIN ROUTES
// ===========================
router.get(
  "/",
  requireAdminAuth,
  requireRole("superadmin", "web_coordinator"),
  controller.getLatestNews
);

router.post(
  "/",
  requireAdminAuth,
  requireRole("superadmin", "web_coordinator"),
  upload.array("news_photo", 10), 
  controller.createLatestNews
);

router.put(
  "/:id",
  requireAdminAuth,
  requireRole("superadmin", "web_coordinator"),
  upload.array("news_photo", 10),
  controller.updateLatestNews
);

router.delete(
  "/:id",
  requireAdminAuth,
  requireRole("superadmin", "web_coordinator"),
  controller.deleteLatestNews
);

// Approve/Reject
router.post(
  "/:id/approve",
  requireAdminAuth,
  requireRole("superadmin"),
  controller.approve
);

router.post(
  "/:id/reject",
  requireAdminAuth,
  requireRole("superadmin"),
  controller.reject
);

// Logs
router.get(
  "/:id/logs",
  requireAdminAuth,
  requireRole("superadmin", "web_coordinator"),
  controller.getLatestNewsLogs
);

module.exports = router;
