const getRestaurantBySlug = async (req, res, next) => {
  try {
    const { slug } = req.params;
    const { Restaurant, RestaurantSettings, Table, MenuCategory, MenuItem, Allergen, Coupon } = req.app.get('models');

    const restaurant = await Restaurant.findOne({
      where: { slug: slug.toLowerCase() },
      include: [
        { model: RestaurantSettings, as: 'settings' },
        { 
          model: Table, 
          as: 'tables', 
          where: { isActive: true }, 
          required: false,
          attributes: ['id', 'tableNumber', 'capacity', 'section', 'status'] 
        },
        {
          model: MenuCategory,
          as: 'categories',
          where: { isActive: true },
          required: false,
          include: [
            {
              model: MenuItem,
              as: 'items',
              where: { isAvailable: true },
              required: false,
              include: [
                { model: Allergen, as: 'allergens', through: { attributes: [] } },
                { model: req.app.get('models').ItemAddon, as: 'addons' },
                { model: req.app.get('models').ItemCustomization, as: 'customizations' },
                { model: req.app.get('models').ItemIngredient, as: 'ingredients' }
              ]
            }
          ]
        },
        {
          model: Coupon,
          as: 'coupons',
          where: { isActive: true },
          required: false
        }
      ]
    });

    if (!restaurant) {
      return res.status(404).json({ success: false, message: 'Restaurant not found' });
    }

    res.json({
      success: true,
      restaurant
    });
  } catch (err) {
    next(err);
  }
};

const updateRestaurant = async (req, res, next) => {
  try {
    const { Restaurant } = req.app.get('models');
    const restaurant = await Restaurant.findByPk(req.tenantId);

    if (!restaurant) {
      return res.status(404).json({ success: false, message: 'Restaurant not found' });
    }

    const {
      name,
      tagline,
      logoUrl,
      bannerUrl,
      cuisineType,
      phone,
      email,
      address,
      city,
      state,
      country,
      currency,
      taxRate,
      serviceChargeRate
    } = req.body;

    await restaurant.update({
      name: name ?? restaurant.name,
      tagline: tagline ?? restaurant.tagline,
      logoUrl: logoUrl ?? restaurant.logoUrl,
      bannerUrl: bannerUrl ?? restaurant.bannerUrl,
      cuisineType: cuisineType ?? restaurant.cuisineType,
      phone: phone ?? restaurant.phone,
      email: email ?? restaurant.email,
      address: address ?? restaurant.address,
      city: city ?? restaurant.city,
      state: state ?? restaurant.state,
      country: country ?? restaurant.country,
      currency: currency ?? restaurant.currency,
      taxRate: taxRate !== undefined ? taxRate : restaurant.taxRate,
      serviceChargeRate: serviceChargeRate !== undefined ? serviceChargeRate : restaurant.serviceChargeRate
    });

    res.json({ success: true, message: 'Restaurant details updated', restaurant });
  } catch (err) {
    next(err);
  }
};

const updateSettings = async (req, res, next) => {
  try {
    const { RestaurantSettings } = req.app.get('models');
    let settings = await RestaurantSettings.findOne({ where: { restaurantId: req.tenantId } });

    if (!settings) {
      settings = await RestaurantSettings.create({
        id: 'set_' + Date.now(),
        restaurantId: req.tenantId
      });
    }

    await settings.update(req.body);
    res.json({ success: true, message: 'Settings saved successfully', settings });
  } catch (err) {
    next(err);
  }
};

const getVerificationStatus = async (req, res, next) => {
  try {
    const { Restaurant } = req.app.get('models');
    const restaurantId = req.tenantId || req.user?.restaurantId || 'rest_zaika_01';
    const restaurant = await Restaurant.findByPk(restaurantId);

    if (!restaurant) {
      return res.status(404).json({ success: false, message: 'Restaurant not found' });
    }

    const now = new Date();
    const expiry = restaurant.subscriptionExpiresAt ? new Date(restaurant.subscriptionExpiresAt) : null;
    const daysRemaining = expiry ? Math.max(0, Math.ceil((expiry - now) / (1000 * 60 * 60 * 24))) : 0;
    const isSubscriptionValid = expiry ? expiry > now : false;

    res.json({
      success: true,
      data: {
        id: restaurant.id,
        name: restaurant.name,
        slug: restaurant.slug,
        isVerified: Boolean(restaurant.isVerified),
        verificationStatus: restaurant.verificationStatus || 'pending',
        fssaiNumber: restaurant.fssaiNumber,
        gstin: restaurant.gstin,
        businessDocType: restaurant.businessDocType || 'FSSAI License',
        businessDocUrl: restaurant.businessDocUrl,
        verificationSubmittedAt: restaurant.verificationSubmittedAt,
        verifiedAt: restaurant.verifiedAt,
        rejectionReason: restaurant.rejectionReason,
        subscriptionStatus: isSubscriptionValid ? (restaurant.subscriptionStatus || 'active') : 'expired',
        subscriptionPlan: restaurant.subscriptionPlan || 'verified_partner',
        subscriptionAmount: parseFloat(restaurant.subscriptionAmount || 499),
        subscriptionExpiresAt: restaurant.subscriptionExpiresAt,
        daysRemaining,
        isSubscriptionValid
      }
    });
  } catch (err) {
    next(err);
  }
};

const submitVerification = async (req, res, next) => {
  try {
    const { Restaurant } = req.app.get('models');
    const restaurantId = req.tenantId || req.user?.restaurantId || 'rest_zaika_01';
    const restaurant = await Restaurant.findByPk(restaurantId);

    if (!restaurant) {
      return res.status(404).json({ success: false, message: 'Restaurant not found' });
    }

    const { fssaiNumber, gstin, businessDocType, businessDocUrl } = req.body;

    if (!fssaiNumber) {
      return res.status(400).json({ success: false, message: 'FSSAI License Number is required for restaurant verification.' });
    }

    await restaurant.update({
      fssaiNumber: fssaiNumber.trim(),
      gstin: gstin ? gstin.trim().toUpperCase() : restaurant.gstin,
      businessDocType: businessDocType || restaurant.businessDocType || 'FSSAI License',
      businessDocUrl: businessDocUrl || restaurant.businessDocUrl,
      verificationStatus: 'pending',
      verificationSubmittedAt: new Date(),
      rejectionReason: null
    });

    res.json({
      success: true,
      message: 'Verification documents submitted successfully. Our team will review and verify your establishment.',
      data: {
        isVerified: restaurant.isVerified,
        verificationStatus: restaurant.verificationStatus,
        fssaiNumber: restaurant.fssaiNumber,
        gstin: restaurant.gstin
      }
    });
  } catch (err) {
    next(err);
  }
};

const payPartnerFee = async (req, res, next) => {
  try {
    const { Restaurant } = req.app.get('models');
    const restaurantId = req.tenantId || req.user?.restaurantId || 'rest_zaika_01';
    const restaurant = await Restaurant.findByPk(restaurantId);

    if (!restaurant) {
      return res.status(404).json({ success: false, message: 'Restaurant not found' });
    }

    const { cycle = 'monthly', paymentMethod = 'razorpay' } = req.body;
    const isYearly = cycle === 'yearly';
    const amount = isYearly ? 4990.00 : 499.00;
    const daysToAdd = isYearly ? 365 : 30;

    const currentExpiry = (restaurant.subscriptionExpiresAt && new Date(restaurant.subscriptionExpiresAt) > new Date())
      ? new Date(restaurant.subscriptionExpiresAt)
      : new Date();

    const newExpiry = new Date(currentExpiry.getTime() + daysToAdd * 24 * 60 * 60 * 1000);

    await restaurant.update({
      subscriptionStatus: 'active',
      subscriptionAmount: 499.00,
      subscriptionPlan: 'verified_partner',
      subscriptionExpiresAt: newExpiry
    });

    const transactionId = 'tx_' + Date.now();

    res.json({
      success: true,
      message: `Partner fee of ₹${amount} processed successfully. Subscription active until ${newExpiry.toLocaleDateString()}.`,
      receipt: {
        transactionId,
        amount,
        cycle,
        paymentMethod,
        paidAt: new Date(),
        subscriptionExpiresAt: newExpiry,
        restaurantName: restaurant.name
      }
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getRestaurantBySlug,
  updateRestaurant,
  updateSettings,
  getVerificationStatus,
  submitVerification,
  payPartnerFee
};
