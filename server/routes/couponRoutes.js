const express = require('express');
const router = express.Router();
const { validateCoupon, getPublicCoupons, getCoupons, createCoupon, deleteCoupon } = require('../controllers/couponController');
const { verifyToken, optionalToken, authorizeRoles } = require('../middleware/auth');
const { tenantGuard } = require('../middleware/tenant');

router.get('/public', optionalToken, getPublicCoupons);
router.post('/validate', optionalToken, validateCoupon);
router.get('/', verifyToken, tenantGuard, authorizeRoles('owner', 'manager', 'super_admin'), getCoupons);
router.post('/', verifyToken, tenantGuard, authorizeRoles('owner', 'manager', 'super_admin'), createCoupon);
router.delete('/:id', verifyToken, tenantGuard, authorizeRoles('owner', 'manager', 'super_admin'), deleteCoupon);

module.exports = router;
