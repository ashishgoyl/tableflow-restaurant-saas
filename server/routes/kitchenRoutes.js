const express = require('express');
const router = express.Router();
const {
  getKitchenOrders,
  updateItemStatus,
  getStations,
  createStation
} = require('../controllers/kitchenController');
const { verifyToken, authorizeRoles } = require('../middleware/auth');
const { tenantGuard } = require('../middleware/tenant');

router.get('/orders', verifyToken, tenantGuard, authorizeRoles('owner', 'manager', 'kitchen', 'super_admin'), getKitchenOrders);
router.patch('/items/:itemId/status', verifyToken, tenantGuard, authorizeRoles('owner', 'manager', 'kitchen', 'super_admin'), updateItemStatus);
router.get('/stations', verifyToken, tenantGuard, authorizeRoles('owner', 'manager', 'kitchen', 'super_admin'), getStations);
router.post('/stations', verifyToken, tenantGuard, authorizeRoles('owner', 'manager', 'super_admin'), createStation);

module.exports = router;
