const express = require('express');
const router = express.Router();
const { getDashboardStats } = require('../controllers/analyticsController');
const { verifyToken, authorizeRoles } = require('../middleware/auth');
const { tenantGuard } = require('../middleware/tenant');

router.get('/dashboard', verifyToken, tenantGuard, authorizeRoles('owner', 'manager', 'super_admin'), getDashboardStats);

module.exports = router;
