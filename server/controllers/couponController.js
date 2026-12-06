const validateCoupon = async (req, res, next) => {
  try {
    const { code, restaurantSlug, orderAmount } = req.body;
    const { Restaurant, Coupon } = req.app.get('models');

    const restaurant = await Restaurant.findOne({ where: { slug: restaurantSlug.toLowerCase() } });
    if (!restaurant) {
      return res.status(404).json({ success: false, message: 'Restaurant not found' });
    }

    const coupon = await Coupon.findOne({
      where: {
        restaurantId: restaurant.id,
        code: code.toUpperCase().trim(),
        isActive: true
      }
    });

    if (!coupon) {
      return res.status(400).json({ success: false, message: 'Invalid or expired coupon code.' });
    }

    if (coupon.expiresAt && new Date(coupon.expiresAt) < new Date()) {
      return res.status(400).json({ success: false, message: 'This coupon has expired.' });
    }

    const amount = parseFloat(orderAmount || 0);
    if (amount < parseFloat(coupon.minOrderAmount || 0)) {
      return res.status(400).json({
        success: false,
        message: `Minimum order amount of ₹${coupon.minOrderAmount} required to apply this coupon.`
      });
    }

    let discount = 0;
    if (coupon.discountType === 'percentage') {
      discount = (amount * parseFloat(coupon.discountValue)) / 100;
      if (coupon.maxDiscountAmount && discount > parseFloat(coupon.maxDiscountAmount)) {
        discount = parseFloat(coupon.maxDiscountAmount);
      }
    } else {
      discount = parseFloat(coupon.discountValue);
    }

    res.json({
      success: true,
      message: `Coupon '${coupon.code}' applied successfully!`,
      coupon: {
        code: coupon.code,
        discountType: coupon.discountType,
        discountValue: coupon.discountValue,
        calculatedDiscount: discount
      }
    });
  } catch (err) {
    next(err);
  }
};

const getCoupons = async (req, res, next) => {
  try {
    const restaurantId = req.tenantId || req.query.restaurantId;
    const { Coupon } = req.app.get('models');

    const coupons = await Coupon.findAll({
      where: { restaurantId },
      order: [['createdAt', 'DESC']]
    });

    res.json({ success: true, coupons });
  } catch (err) {
    next(err);
  }
};

const createCoupon = async (req, res, next) => {
  try {
    const { code, discountType, discountValue, minOrderAmount, maxDiscountAmount, usageLimit, expiresAt } = req.body;
    const { Coupon } = req.app.get('models');

    if (!code || !discountValue) {
      return res.status(400).json({ success: false, message: 'Code and discount value are required' });
    }

    const coupon = await Coupon.create({
      id: 'cpn_' + Date.now(),
      restaurantId: req.tenantId,
      code: code.toUpperCase().trim(),
      discountType: discountType || 'percentage',
      discountValue: parseFloat(discountValue),
      minOrderAmount: minOrderAmount ? parseFloat(minOrderAmount) : 0,
      maxDiscountAmount: maxDiscountAmount ? parseFloat(maxDiscountAmount) : null,
      usageLimit: usageLimit ? parseInt(usageLimit) : 100,
      expiresAt: expiresAt ? new Date(expiresAt) : null,
      isActive: true
    });

    res.status(201).json({ success: true, message: 'Coupon created successfully', coupon });
  } catch (err) {
    next(err);
  }
};

const deleteCoupon = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { Coupon } = req.app.get('models');
    await Coupon.destroy({ where: { id, restaurantId: req.tenantId } });
    res.json({ success: true, message: 'Coupon deleted successfully' });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  validateCoupon,
  getCoupons,
  createCoupon,
  deleteCoupon
};
