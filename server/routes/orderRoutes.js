const express = require('express');
const router = express.Router();
const {
  createOrder,
  getTableOrders,
  getOrderById,
  getOrders,
  updateOrderStatus
} = require('../controllers/orderController');
const { verifyToken, optionalToken, authorizeRoles } = require('../middleware/auth');
const { tenantGuard } = require('../middleware/tenant');

// Customers can create orders, view table order history, and track by ID without login (guest checkout)
router.post('/', optionalToken, createOrder);
router.get('/table', optionalToken, getTableOrders);
router.get('/:id', optionalToken, getOrderById);

// Admin & Staff order list & status update
router.get('/', verifyToken, tenantGuard, authorizeRoles('owner', 'manager', 'waiter', 'kitchen', 'cashier', 'super_admin'), getOrders);
router.patch('/:id/status', verifyToken, tenantGuard, authorizeRoles('owner', 'manager', 'waiter', 'kitchen', 'cashier', 'super_admin'), updateOrderStatus);

module.exports = router;
