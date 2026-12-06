const express = require('express');
const router = express.Router();
const {
  getPlatformStats,
  getRestaurants,
  toggleRestaurantStatus,
  verifyRestaurant,
  rejectRestaurant,
  extendSubscription,
  getSubscriptions
} = require('../controllers/superAdminController');
const { verifyToken, authorizeRoles } = require('../middleware/auth');

router.get('/stats', verifyToken, authorizeRoles('super_admin'), getPlatformStats);
router.get('/restaurants', verifyToken, authorizeRoles('super_admin'), getRestaurants);
router.patch('/restaurants/:id/status', verifyToken, authorizeRoles('super_admin'), toggleRestaurantStatus);
router.post('/restaurants/:id/verify', verifyToken, authorizeRoles('super_admin'), verifyRestaurant);
router.post('/restaurants/:id/reject', verifyToken, authorizeRoles('super_admin'), rejectRestaurant);
router.post('/restaurants/:id/subscription', verifyToken, authorizeRoles('super_admin'), extendSubscription);
router.get('/subscriptions', verifyToken, authorizeRoles('super_admin'), getSubscriptions);

module.exports = router;
