const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { bootstrapRestaurantDefaults } = require('../utils/bootstrapTenant');

const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const { User, Restaurant } = req.app.get('models');

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Please provide email and password' });
    }

    const user = await User.findOne({
      where: { email: email.toLowerCase().trim() },
      include: [{ model: Restaurant, as: 'restaurant' }]
    });

    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid credentials. User not found.' });
    }

    if (!user.isActive) {
      return res.status(403).json({ success: false, message: 'Account is deactivated. Please contact support.' });
    }

    const isMatch = bcrypt.compareSync(password, user.passwordHash);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid password. Please check your credentials.' });
    }

    const token = jwt.sign(
      {
        id: user.id,
        restaurantId: user.restaurantId,
        role: user.role,
        name: user.name,
        email: user.email
      },
      process.env.JWT_SECRET || 'super_secret_jwt_token_zaika_restaurant_saas_2026_key',
      { expiresIn: '7d' }
    );

    res.json({
      success: true,
      message: 'Login successful',
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        avatarUrl: user.avatarUrl,
        restaurantId: user.restaurantId,
        restaurant: user.restaurant ? {
          id: user.restaurant.id,
          name: user.restaurant.name,
          slug: user.restaurant.slug,
          logoUrl: user.restaurant.logoUrl,
          currency: user.restaurant.currency,
          isVerified: user.restaurant.isVerified,
          verificationStatus: user.restaurant.verificationStatus,
          fssaiNumber: user.restaurant.fssaiNumber,
          subscriptionStatus: user.restaurant.subscriptionStatus,
          subscriptionExpiresAt: user.restaurant.subscriptionExpiresAt
        } : null
      }
    });
  } catch (err) {
    next(err);
  }
};

const registerRestaurant = async (req, res, next) => {
  try {
    const {
      restaurantName,
      slug,
      cuisineType,
      phone,
      address,
      ownerName,
      email,
      password,
      fssaiNumber,
      gstin
    } = req.body;

    const { Restaurant, RestaurantSettings, RestaurantSubscription, User } = req.app.get('models');

    if (!restaurantName || !slug || !email || !password || !ownerName) {
      return res.status(400).json({ success: false, message: 'Please fill in all required registration fields.' });
    }

    const cleanSlug = slug.toLowerCase().trim().replace(/[^a-z0-9-]/g, '-');
    const existingSlug = await Restaurant.findOne({ where: { slug: cleanSlug } });
    if (existingSlug) {
      return res.status(400).json({ success: false, message: 'Restaurant URL slug is already taken. Please choose another.' });
    }

    const existingUser = await User.findOne({ where: { email: email.toLowerCase().trim() } });
    if (existingUser) {
      return res.status(400).json({ success: false, message: 'An account with this email already exists.' });
    }

    const restId = 'rest_' + Date.now();
    const trialDays = 14;
    const trialExpiry = new Date(Date.now() + trialDays * 24 * 3600 * 1000);

    const newRestaurant = await Restaurant.create({
      id: restId,
      name: restaurantName,
      slug: cleanSlug,
      cuisineType: cuisineType || 'Multi-Cuisine',
      phone,
      email,
      address,
      currency: '₹',
      taxRate: 5.00,
      serviceChargeRate: 0.00,
      status: 'active',
      isVerified: false,
      verificationStatus: 'pending',
      fssaiNumber: fssaiNumber || null,
      gstin: gstin || null,
      verificationSubmittedAt: fssaiNumber ? new Date() : null,
      subscriptionStatus: 'trial',
      subscriptionPlan: 'verified_partner',
      subscriptionAmount: 499.00,
      subscriptionExpiresAt: trialExpiry
    });

    await RestaurantSettings.create({
      id: 'set_' + Date.now(),
      restaurantId: restId,
      openingTime: '10:00 AM',
      closingTime: '11:00 PM',
      acceptingOrders: true,
      allowGuestOrdering: true,
      primaryColor: '#FF642D',
      secondaryColor: '#151515'
    });

    const now = new Date();
    const nextYear = new Date(now.getFullYear() + 1, now.getMonth(), now.getDate());
    await RestaurantSubscription.create({
      id: 'sub_' + Date.now(),
      restaurantId: restId,
      planId: 'plan_basic',
      billingCycle: 'monthly',
      startDate: now,
      endDate: nextYear,
      status: 'active'
    });

    const passwordHash = bcrypt.hashSync(password, 10);
    const ownerUser = await User.create({
      id: 'usr_' + Date.now(),
      restaurantId: restId,
      name: ownerName,
      email: email.toLowerCase().trim(),
      phone,
      passwordHash,
      role: 'owner',
      isActive: true
    });

    // Automatically bootstrap starter floor tables, kitchen stations, categories, and dishes
    await bootstrapRestaurantDefaults(req.app.get('models'), restId);

    const token = jwt.sign(
      {
        id: ownerUser.id,
        restaurantId: restId,
        role: 'owner',
        name: ownerUser.name,
        email: ownerUser.email
      },
      process.env.JWT_SECRET || 'super_secret_jwt_token_zaika_restaurant_saas_2026_key',
      { expiresIn: '7d' }
    );

    res.status(201).json({
      success: true,
      message: 'Restaurant registered successfully!',
      token,
      restaurant: newRestaurant,
      user: {
        id: ownerUser.id,
        name: ownerUser.name,
        email: ownerUser.email,
        role: ownerUser.role,
        restaurantId: restId
      }
    });
  } catch (err) {
    next(err);
  }
};

const getMe = async (req, res, next) => {
  try {
    const { User, Restaurant, RestaurantSettings } = req.app.get('models');
    const user = await User.findByPk(req.user.id, {
      attributes: { exclude: ['passwordHash'] },
      include: [
        {
          model: Restaurant,
          as: 'restaurant',
          include: [{ model: RestaurantSettings, as: 'settings' }]
        }
      ]
    });

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    res.json({ success: true, user });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  login,
  registerRestaurant,
  getMe
};
