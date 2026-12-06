const express = require('express');
const router = express.Router();
const {
  createWaiterRequest,
  getWaiterRequests,
  updateRequestStatus,
  getWaiterOverview
} = require('../controllers/waiterController');
const { verifyToken, optionalToken, authorizeRoles } = require('../middleware/auth');
const { tenantGuard } = require('../middleware/tenant');

// Public endpoint for customer "Call Waiter"
router.post('/call', optionalToken, createWaiterRequest);

// Waiter dashboard endpoints
router.get('/requests', verifyToken, tenantGuard, authorizeRoles('owner', 'manager', 'waiter', 'super_admin'), getWaiterRequests);
router.patch('/requests/:id/status', verifyToken, tenantGuard, authorizeRoles('owner', 'manager', 'waiter', 'super_admin'), updateRequestStatus);
router.patch('/requests/:id', verifyToken, tenantGuard, authorizeRoles('owner', 'manager', 'waiter', 'super_admin'), updateRequestStatus);
router.put('/requests/:id/status', verifyToken, tenantGuard, authorizeRoles('owner', 'manager', 'waiter', 'super_admin'), updateRequestStatus);
router.put('/requests/:id', verifyToken, tenantGuard, authorizeRoles('owner', 'manager', 'waiter', 'super_admin'), updateRequestStatus);
router.get('/overview', verifyToken, tenantGuard, authorizeRoles('owner', 'manager', 'waiter', 'super_admin'), getWaiterOverview);

module.exports = router;
