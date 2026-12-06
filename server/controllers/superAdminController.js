const getPlatformStats = async (req, res, next) => {
  try {
    const { Restaurant, User, SubscriptionPlan, Table, Order } = req.app.get('models');

    const totalRestaurants = await Restaurant.count();
    const activeRestaurants = await Restaurant.count({ where: { status: 'active' } });
    const suspendedRestaurants = await Restaurant.count({ where: { status: 'suspended' } });
    const verifiedRestaurants = await Restaurant.count({ where: { isVerified: true } });
    const pendingVerifications = await Restaurant.count({ where: { verificationStatus: 'pending' } });
    const activeSubscriptions = await Restaurant.count({ where: { subscriptionStatus: 'active' } });
    const totalUsers = await User.count();
    const totalTables = await Table.count();
    const totalOrders = await Order.count();
    const allOrders = await Order.findAll({ attributes: ['totalAmount'] });
    const totalPlatformGMV = allOrders.reduce((sum, o) => sum + parseFloat(o.totalAmount || 0), 0);

    // Calculate Partner MRR: verified restaurants * minimal platform fee (₹499/mo)
    const partnerMRR = (activeSubscriptions || verifiedRestaurants) * 499;

    res.json({
      success: true,
      stats: {
        totalRestaurants,
        activeRestaurants,
        suspendedRestaurants,
        verifiedRestaurants,
        pendingVerifications,
        activeSubscriptions,
        totalUsers,
        totalTables,
        totalOrders,
        totalPlatformGMV,
        mrr: partnerMRR,
        partnerFeeAmount: 499
      }
    });
  } catch (err) {
    next(err);
  }
};

const getRestaurants = async (req, res, next) => {
  try {
    const { Restaurant, RestaurantSubscription, SubscriptionPlan, Table, Order, MenuItem, User } = req.app.get('models');

    const restaurants = await Restaurant.findAll({
      include: [
        {
          model: RestaurantSubscription,
          as: 'subscription',
          include: [{ model: SubscriptionPlan, as: 'plan' }]
        },
        { model: Table, as: 'tables', attributes: ['id'] },
        { model: MenuItem, as: 'menuItems', attributes: ['id'] },
        { model: User, as: 'users', attributes: ['id', 'role'] },
        { model: Order, as: 'orders', attributes: ['id', 'totalAmount', 'createdAt'] }
      ],
      order: [['createdAt', 'DESC']]
    });

    const now = new Date();

    const formatted = restaurants.map(r => {
      const expiry = r.subscriptionExpiresAt ? new Date(r.subscriptionExpiresAt) : null;
      const daysRemaining = expiry ? Math.max(0, Math.ceil((expiry - now) / (1000 * 60 * 60 * 24))) : 0;
      const gmv = r.orders ? r.orders.reduce((sum, o) => sum + parseFloat(o.totalAmount || 0), 0) : 0;
      const billingCycle = r.subscription?.billingCycle || 'monthly';

      return {
        id: r.id,
        name: r.name,
        slug: r.slug,
        cuisineType: r.cuisineType,
        city: r.city,
        phone: r.phone,
        email: r.email,
        status: r.status,
        isVerified: Boolean(r.isVerified),
        verificationStatus: r.verificationStatus || 'pending',
        fssaiNumber: r.fssaiNumber,
        gstin: r.gstin,
        businessDocType: r.businessDocType || 'FSSAI License',
        businessDocUrl: r.businessDocUrl,
        verificationSubmittedAt: r.verificationSubmittedAt,
        verifiedAt: r.verifiedAt,
        rejectionReason: r.rejectionReason,
        subscriptionStatus: r.subscriptionStatus || 'trial',
        subscriptionAmount: parseFloat(r.subscriptionAmount || 499),
        subscriptionExpiresAt: r.subscriptionExpiresAt,
        daysRemaining,
        billingCycle: billingCycle.charAt(0).toUpperCase() + billingCycle.slice(1),
        plan: `Verified Partner (₹${parseFloat(r.subscriptionAmount || 499)}/${billingCycle === 'yearly' ? 'yr' : 'mo'})`,
        // Detailed live usage
        tablesCount: r.tables ? r.tables.length : 0,
        menuItemsCount: r.menuItems ? r.menuItems.length : 0,
        staffCount: r.users ? r.users.filter(u => u.role !== 'customer').length : 0,
        ordersCount: r.orders ? r.orders.length : 0,
        gmv,
        createdAt: r.createdAt
      };
    });

    res.json({ success: true, restaurants: formatted });
  } catch (err) {
    next(err);
  }
};

const toggleRestaurantStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    const { Restaurant } = req.app.get('models');

    const restaurant = await Restaurant.findByPk(id);
    if (!restaurant) {
      return res.status(404).json({ success: false, message: 'Restaurant not found' });
    }

    restaurant.status = status;
    await restaurant.save();

    res.json({ success: true, message: `Restaurant status updated to ${status}`, restaurant });
  } catch (err) {
    next(err);
  }
};

const verifyRestaurant = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { Restaurant } = req.app.get('models');

    const restaurant = await Restaurant.findByPk(id);
    if (!restaurant) {
      return res.status(404).json({ success: false, message: 'Restaurant not found' });
    }

    restaurant.isVerified = true;
    restaurant.verificationStatus = 'verified';
    restaurant.verifiedAt = new Date();
    restaurant.rejectionReason = null;
    await restaurant.save();

    res.json({
      success: true,
      message: `Restaurant "${restaurant.name}" verified successfully.`,
      restaurant
    });
  } catch (err) {
    next(err);
  }
};

const rejectRestaurant = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { reason } = req.body;
    const { Restaurant } = req.app.get('models');

    const restaurant = await Restaurant.findByPk(id);
    if (!restaurant) {
      return res.status(404).json({ success: false, message: 'Restaurant not found' });
    }

    restaurant.isVerified = false;
    restaurant.verificationStatus = 'rejected';
    restaurant.rejectionReason = reason || 'Documentation does not meet food safety / verification criteria.';
    await restaurant.save();

    res.json({
      success: true,
      message: `Restaurant "${restaurant.name}" verification rejected.`,
      restaurant
    });
  } catch (err) {
    next(err);
  }
};

const extendSubscription = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { days = 30 } = req.body;
    const { Restaurant } = req.app.get('models');

    const restaurant = await Restaurant.findByPk(id);
    if (!restaurant) {
      return res.status(404).json({ success: false, message: 'Restaurant not found' });
    }

    const currentExpiry = (restaurant.subscriptionExpiresAt && new Date(restaurant.subscriptionExpiresAt) > new Date())
      ? new Date(restaurant.subscriptionExpiresAt)
      : new Date();

    const newExpiry = new Date(currentExpiry.getTime() + days * 24 * 60 * 60 * 1000);

    restaurant.subscriptionStatus = 'active';
    restaurant.subscriptionAmount = 499.00;
    restaurant.subscriptionExpiresAt = newExpiry;
    await restaurant.save();

    res.json({
      success: true,
      message: `Subscription for "${restaurant.name}" extended by ${days} days until ${newExpiry.toLocaleDateString()}.`,
      restaurant
    });
  } catch (err) {
    next(err);
  }
};

const getSubscriptions = async (req, res, next) => {
  try {
    const { SubscriptionPlan, RestaurantSubscription, Restaurant } = req.app.get('models');
    const plans = await SubscriptionPlan.findAll();
    const subscriptions = await RestaurantSubscription.findAll({
      include: [
        { model: Restaurant, as: 'restaurant', attributes: ['id', 'name', 'slug'] },
        { model: SubscriptionPlan, as: 'plan' }
      ]
    });

    res.json({ success: true, plans, subscriptions });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getPlatformStats,
  getRestaurants,
  toggleRestaurantStatus,
  verifyRestaurant,
  rejectRestaurant,
  extendSubscription,
  getSubscriptions
};
