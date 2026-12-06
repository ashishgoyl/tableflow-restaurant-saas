const express = require('express');
const router = express.Router();
const {
  getTableBill,
  createRazorpayOrder,
  verifyAndRecordPayment,
  getReceipt
} = require('../controllers/paymentController');
const { optionalToken } = require('../middleware/auth');

router.get('/bill', optionalToken, getTableBill);
router.post('/create-order', optionalToken, createRazorpayOrder);
router.post('/verify', optionalToken, verifyAndRecordPayment);
router.get('/receipt/:receiptId', optionalToken, getReceipt);

module.exports = router;
