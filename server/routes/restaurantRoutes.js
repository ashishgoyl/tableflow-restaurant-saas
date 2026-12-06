const express = require('express');
const router = express.Router();
const {
  getRestaurantBySlug,
  updateRestaurant,
  updateSettings,
  getVerificationStatus,
  submitVerification,
  payPartnerFee
} = require('../controllers/restaurantController');
const { verifyToken, authorizeRoles } = require('../middleware/auth');
const { tenantGuard } = require('../middleware/tenant');

// Verification & Minimal Partner Subscription endpoints
router.get('/partner/verification-status', verifyToken, tenantGuard, getVerificationStatus);
router.post('/partner/submit-verification', verifyToken, tenantGuard, authorizeRoles('owner', 'manager', 'super_admin'), submitVerification);
router.post('/partner/pay-fee', verifyToken, tenantGuard, authorizeRoles('owner', 'manager', 'super_admin'), payPartnerFee);

// Public route for customer menu loading
router.get('/:slug', getRestaurantBySlug);

// Protected admin routes
router.put('/profile', verifyToken, tenantGuard, authorizeRoles('owner', 'manager', 'super_admin'), updateRestaurant);
router.put('/settings', verifyToken, tenantGuard, authorizeRoles('owner', 'manager', 'super_admin'), updateSettings);

module.exports = router;
