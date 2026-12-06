const express = require('express');
const router = express.Router();
const { createReview, getReviews } = require('../controllers/reviewController');
const { verifyToken, optionalToken, authorizeRoles } = require('../middleware/auth');
const { tenantGuard } = require('../middleware/tenant');

router.post('/', optionalToken, createReview);
router.get('/', verifyToken, tenantGuard, authorizeRoles('owner', 'manager', 'super_admin'), getReviews);

module.exports = router;
