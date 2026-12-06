const express = require('express');
const router = express.Router();
const {
  getTables,
  createTable,
  updateTable,
  updateTableStatus,
  updateFloorPosition,
  deleteTable,
  getTableQr
} = require('../controllers/tableController');
const { verifyToken, optionalToken, authorizeRoles } = require('../middleware/auth');
const { tenantGuard } = require('../middleware/tenant');

router.get('/', optionalToken, getTables);
router.get('/:id/qr', getTableQr);

router.post('/', verifyToken, tenantGuard, authorizeRoles('owner', 'manager', 'super_admin'), createTable);
router.put('/:id', verifyToken, tenantGuard, authorizeRoles('owner', 'manager', 'super_admin'), updateTable);
router.patch('/:id/status', verifyToken, tenantGuard, authorizeRoles('owner', 'manager', 'waiter', 'cashier', 'super_admin'), updateTableStatus);
router.patch('/:id/position', verifyToken, tenantGuard, authorizeRoles('owner', 'manager', 'super_admin'), updateFloorPosition);
router.delete('/:id', verifyToken, tenantGuard, authorizeRoles('owner', 'manager', 'super_admin'), deleteTable);

module.exports = router;
