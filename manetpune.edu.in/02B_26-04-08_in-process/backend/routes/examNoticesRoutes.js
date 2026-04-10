const express = require('express');
const router = express.Router();
const controller = require('../controllers/examNoticesController');
const multer = require('multer');
const { requireAdminAuth, requireRole } = require('../middleware/adminAuth');

const storage = multer.memoryStorage();
const upload = multer({ storage, limits: { fileSize: 5 * 1024 * 1024 } }); // 5MB

// public
router.get('/public', controller.getPublic);

// admin (protected)
router.use(requireAdminAuth);

router.get('/', controller.list);
router.get('/:id', controller.getOne);
router.post('/', upload.single('file'), requireRole('superadmin','web_coordinator'), controller.create);
router.put('/:id', upload.single('file'), requireRole('superadmin','web_coordinator'), controller.update);
router.delete('/:id', requireRole('superadmin'), controller.delete);

router.post('/:id/submit', requireRole('superadmin','web_coordinator'), controller.submit);
router.post('/:id/approve', requireRole('superadmin'), controller.approve);
router.post('/:id/reject', requireRole('superadmin'), controller.reject);

router.get('/:id/logs', requireRole('superadmin','web_coordinator'), controller.getLogs);

module.exports = router;
