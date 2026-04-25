const express = require('express');
const router = express.Router();

const usersController = require('../controllers/usersController');
const { requireAdminAuth, requireRole } = require('../middleware/adminAuth');

// All routes here require Superadmin
router.use(requireAdminAuth, requireRole('superadmin'));

router.get('/', usersController.listUsers);
router.post('/', usersController.createUser);
router.put('/:id', usersController.updateUser);
router.patch('/:id/password', usersController.changePassword);

module.exports = router;



















