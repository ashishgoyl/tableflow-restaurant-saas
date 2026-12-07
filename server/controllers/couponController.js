const validateCoupon = async (req, res, next) => {
  try {
    const { code, restaurantSlug, orderAmount } = req.body;
    const { Restaurant, Coupon } = req.app.get('models');

    if (!code || !restaurantSlug) {
      return res.status(400).json({ success: false, message: 'Coupon code and restaurant are required.' });
    }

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

    if (coupon.usageLimit && coupon.usedCount >= coupon.usageLimit) {
      return res.status(400).json({ success: false, message: 'This coupon has reached its usage limit.' });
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
    if (discount > amount) discount = amount;
    discount = Math.round(discount * 100) / 100;

    res.json({
      success: true,
      message: `Coupon '${coupon.code}' applied successfully!`,
      coupon: {
        code: coupon.code,
        discountType: coupon.discountType,
        discountValue: parseFloat(coupon.discountValue),
        minOrderAmount: parseFloat(coupon.minOrderAmount || 0),
        maxDiscountAmount: coupon.maxDiscountAmount ? parseFloat(coupon.maxDiscountAmount) : null,
        calculatedDiscount: discount
      }
    });
  } catch (err) {
    next(err);
  }
};

const getPublicCoupons = async (req, res, next) => {
  try {
    const { restaurantSlug } = req.query;
    const { Restaurant, Coupon } = req.app.get('models');

    if (!restaurantSlug) {
      return res.json({ success: true, coupons: [] });
    }

    const restaurant = await Restaurant.findOne({ where: { slug: restaurantSlug.toLowerCase() } });
    if (!restaurant) {
      return res.json({ success: true, coupons: [] });
    }

    const allCoupons = await Coupon.findAll({
      where: { restaurantId: restaurant.id, isActive: true },
      order: [['createdAt', 'DESC']]
    });

    const now = new Date();
    const coupons = allCoupons
      .filter(c => (!c.expiresAt || new Date(c.expiresAt) > now) && (!c.usageLimit || (c.usedCount || 0) < c.usageLimit))
      .map(c => ({
        id: c.id,
        code: c.code,
        discountType: c.discountType,
        discountValue: parseFloat(c.discountValue),
        minOrderAmount: parseFloat(c.minOrderAmount || 0),
        maxDiscountAmount: c.maxDiscountAmount ? parseFloat(c.maxDiscountAmount) : null
      }));

    res.json({ success: true, coupons });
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
  getPublicCoupons,
  getCoupons,
  createCoupon,
  deleteCoupon
};
