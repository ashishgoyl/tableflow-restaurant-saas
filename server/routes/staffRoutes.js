const express = require('express');
const router = express.Router();
const { getStaff, createStaff, updateStaff, deleteStaff } = require('../controllers/staffController');
const { verifyToken, authorizeRoles } = require('../middleware/auth');
const { tenantGuard } = require('../middleware/tenant');

router.get('/', verifyToken, tenantGuard, authorizeRoles('owner', 'manager', 'super_admin'), getStaff);
router.post('/', verifyToken, tenantGuard, authorizeRoles('owner', 'manager', 'super_admin'), createStaff);
router.put('/:id', verifyToken, tenantGuard, authorizeRoles('owner', 'manager', 'super_admin'), updateStaff);
router.delete('/:id', verifyToken, tenantGuard, authorizeRoles('owner', 'manager', 'super_admin'), deleteStaff);

module.exports = router;
