const bcrypt = require('bcryptjs');

const seedDatabaseIfEmpty = async (models) => {
  const {
    SubscriptionPlan,
    Restaurant,
    RestaurantSettings,
    RestaurantSubscription,
    User,
    KitchenStation,
    Table,
    QrCode,
    Allergen,
    MenuCategory,
    MenuItem,
    ItemAllergen,
    ItemAddon,
    ItemCustomization,
    ItemIngredient,
    Coupon,
    Order,
    OrderItem,
    WaiterRequest,
    QuizQuestion,
    Review
  } = models;

  try {
    const restaurantCount = await Restaurant.count();
    if (restaurantCount > 0) {
      console.log('ℹ️  Database already contains seed data (' + restaurantCount + ' restaurants). Skipping auto-seed.');
      return;
    }

    console.log('🌱 Seeding fresh database with rich realistic data...');

    // 1. Subscription Plans
    await SubscriptionPlan.bulkCreate([
      { id: 'plan_free', name: 'Starter Free', slug: 'free', priceMonthly: 0, priceYearly: 0, maxTables: 5, maxStaff: 2, maxMenuItems: 20, hasKds: false, hasWaiterCall: true, hasSplitBilling: false, hasGames: false, hasAdvancedAnalytics: false },
      { id: 'plan_basic', name: 'Pro Growth', slug: 'basic', priceMonthly: 1499, priceYearly: 14990, maxTables: 15, maxStaff: 6, maxMenuItems: 75, hasKds: true, hasWaiterCall: true, hasSplitBilling: true, hasGames: false, hasAdvancedAnalytics: false },
      { id: 'plan_premium', name: 'Elite Dining', slug: 'premium', priceMonthly: 2999, priceYearly: 29990, maxTables: 40, maxStaff: 20, maxMenuItems: 200, hasKds: true, hasWaiterCall: true, hasSplitBilling: true, hasGames: true, hasAdvancedAnalytics: true },
      { id: 'plan_enterprise', name: 'Chain Enterprise', slug: 'enterprise', priceMonthly: 5999, priceYearly: 59990, maxTables: 100, maxStaff: 50, maxMenuItems: 1000, hasKds: true, hasWaiterCall: true, hasSplitBilling: true, hasGames: true, hasAdvancedAnalytics: true }
    ]);

    // 2. Restaurants
    await Restaurant.bulkCreate([
      {
        id: 'rest_zaika_01',
        name: 'Zaika Royal Dining',
        slug: 'zaika',
        tagline: 'Authentic Royal Indian Gastronomy & Charcoal Tandoor',
        logoUrl: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=300&q=80',
        bannerUrl: 'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=1200&q=80',
        cuisineType: 'North Indian, Mughlai & Tandoor',
        phone: '+91 98765 43210',
        email: 'zaika@tableflow.com',
        address: 'Plot 42, Connaught Place, Block B',
        city: 'New Delhi',
        state: 'Delhi',
        country: 'India',
        currency: '₹',
        taxRate: 5.00,
        serviceChargeRate: 2.50,
        status: 'active',
        isVerified: true,
        verificationStatus: 'verified',
        fssaiNumber: '10020011000456',
        gstin: '07AAAAA0000A1Z5',
        businessDocType: 'FSSAI License & GSTIN',
        businessDocUrl: 'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?auto=format&fit=crop&w=600&q=80',
        verificationSubmittedAt: new Date('2026-01-01'),
        verifiedAt: new Date('2026-01-02'),
        subscriptionStatus: 'active',
        subscriptionPlan: 'verified_partner',
        subscriptionAmount: 499.00,
        subscriptionExpiresAt: new Date(Date.now() + 180 * 24 * 3600 * 1000)
      },
      {
        id: 'rest_bellaroma_02',
        name: 'Bella Roma Trattoria',
        slug: 'bella-roma',
        tagline: 'Artisanal Woodfired Pizza & Handcrafted Pasta',
        logoUrl: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=300&q=80',
        bannerUrl: 'https://images.unsplash.com/photo-1514933651103-005eec06c04b?auto=format&fit=crop&w=1200&q=80',
        cuisineType: 'Italian & European',
        phone: '+91 98111 22334',
        email: 'info@bellaroma.com',
        address: 'Shop 12, Indiranagar 100ft Road',
        city: 'Bengaluru',
        state: 'Karnataka',
        country: 'India',
        currency: '₹',
        taxRate: 5.00,
        serviceChargeRate: 5.00,
        status: 'active',
        isVerified: true,
        verificationStatus: 'verified',
        fssaiNumber: '11221002000892',
        gstin: '29BBBBB1111B1Z2',
        businessDocType: 'FSSAI License & GSTIN',
        businessDocUrl: 'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?auto=format&fit=crop&w=600&q=80',
        verificationSubmittedAt: new Date('2026-02-10'),
        verifiedAt: new Date('2026-02-11'),
        subscriptionStatus: 'active',
        subscriptionPlan: 'verified_partner',
        subscriptionAmount: 499.00,
        subscriptionExpiresAt: new Date(Date.now() + 90 * 24 * 3600 * 1000)
      }
    ]);

    // 3. Settings
    await RestaurantSettings.bulkCreate([
      {
        id: 'set_zaika_01',
        restaurantId: 'rest_zaika_01',
        openingTime: '11:30 AM',
        closingTime: '11:45 PM',
        acceptingOrders: true,
        allowGuestOrdering: true,
        guestPinRequired: false,
        autoAcceptOrders: false,
        enableGames: true,
        enableWaiterCall: true,
        enableFeedbackPrompt: true,
        primaryColor: '#FF642D',
        secondaryColor: '#151515'
      },
      {
        id: 'set_bellaroma_02',
        restaurantId: 'rest_bellaroma_02',
        openingTime: '12:00 PM',
        closingTime: '11:00 PM',
        acceptingOrders: true,
        allowGuestOrdering: true,
        guestPinRequired: false,
        autoAcceptOrders: false,
        enableGames: true,
        enableWaiterCall: true,
        enableFeedbackPrompt: true,
        primaryColor: '#E11D48',
        secondaryColor: '#111827'
      }
    ]);

    // 4. Subscriptions
    const now = new Date();
    const nextYear = new Date(now.getFullYear() + 1, now.getMonth(), now.getDate());
    await RestaurantSubscription.bulkCreate([
      { id: 'sub_zaika_01', restaurantId: 'rest_zaika_01', planId: 'plan_premium', billingCycle: 'yearly', startDate: now, endDate: nextYear, status: 'active', autoRenew: true },
      { id: 'sub_bellaroma_02', restaurantId: 'rest_bellaroma_02', planId: 'plan_basic', billingCycle: 'monthly', startDate: now, endDate: nextYear, status: 'active', autoRenew: true }
    ]);

    // 5. Users
    const passwordHash = bcrypt.hashSync('password123', 10);
    await User.bulkCreate([
      { id: 'user_sa_01', restaurantId: null, name: 'Vikram Malhotra', email: 'superadmin@tableflow.com', phone: '+91 99999 88888', passwordHash, role: 'super_admin', avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80' },
      { id: 'user_owner_01', restaurantId: 'rest_zaika_01', name: 'Rajesh Sharma', email: 'owner@zaika.com', phone: '+91 98765 00001', passwordHash, role: 'owner', avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80' },
      { id: 'user_mgr_01', restaurantId: 'rest_zaika_01', name: 'Amit Verma', email: 'manager@zaika.com', phone: '+91 98765 00002', passwordHash, role: 'manager', avatarUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80' },
      { id: 'user_waiter_01', restaurantId: 'rest_zaika_01', name: 'Rohan Singh', email: 'waiter@zaika.com', phone: '+91 98765 00003', passwordHash, role: 'waiter', avatarUrl: 'https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?auto=format&fit=crop&w=200&q=80' },
      { id: 'user_chef_01', restaurantId: 'rest_zaika_01', name: 'Chef Sanjeev Negi', email: 'chef@zaika.com', phone: '+91 98765 00004', passwordHash, role: 'kitchen', avatarUrl: 'https://images.unsplash.com/photo-1577219491135-ce391730fb2c?auto=format&fit=crop&w=200&q=80' },
      { id: 'user_cashier_01', restaurantId: 'rest_zaika_01', name: 'Pooja Nair', email: 'cashier@zaika.com', phone: '+91 98765 00005', passwordHash, role: 'cashier', avatarUrl: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=200&q=80' },
      { id: 'user_cust_01', restaurantId: 'rest_zaika_01', name: 'Aarav Gupta', email: 'customer@gmail.com', phone: '+91 98765 11111', passwordHash, role: 'customer', avatarUrl: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=200&q=80' },
      { id: 'user_owner_02', restaurantId: 'rest_bellaroma_02', name: 'Marco Rossi', email: 'owner@bellaroma.com', phone: '+91 98111 00001', passwordHash, role: 'owner', avatarUrl: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=200&q=80' }
    ]);

    // 6. Kitchen Stations
    await KitchenStation.bulkCreate([
      { id: 'ks_zaika_main', restaurantId: 'rest_zaika_01', name: 'Main Kitchen', slug: 'main-kitchen', description: 'Curries, Gravies, and Rice Handis', displayColor: '#FF642D' },
      { id: 'ks_zaika_tandoor', restaurantId: 'rest_zaika_01', name: 'Tandoor & Grill', slug: 'tandoor', description: 'Charcoal Naans, Rotis, and Kebabs', displayColor: '#E11D48' },
      { id: 'ks_zaika_beverage', restaurantId: 'rest_zaika_01', name: 'Beverage Bar', slug: 'beverage-bar', description: 'Mocktails, Lassis, and Sodas', displayColor: '#06B6D4' },
      { id: 'ks_zaika_dessert', restaurantId: 'rest_zaika_01', name: 'Dessert Station', slug: 'dessert-station', description: 'Gulab Jamun, Rabri, and Kulfi', displayColor: '#EC4899' }
    ]);

    // 7. Tables & QR codes
    const tableConfigs = [
      { id: 'tbl_zaika_01', tableNumber: 'T01', capacity: 2, section: 'Window Bay', posX: 80, posY: 80, status: 'occupied' },
      { id: 'tbl_zaika_02', tableNumber: 'T02', capacity: 4, section: 'Window Bay', posX: 220, posY: 80, status: 'occupied' },
      { id: 'tbl_zaika_03', tableNumber: 'T03', capacity: 4, section: 'Main Hall', posX: 80, posY: 220, status: 'available' },
      { id: 'tbl_zaika_04', tableNumber: 'T04', capacity: 6, section: 'Main Hall', posX: 220, posY: 220, status: 'available' },
      { id: 'tbl_zaika_05', tableNumber: 'T05', capacity: 4, section: 'Center Lounge', posX: 360, posY: 150, status: 'occupied' },
      { id: 'tbl_zaika_06', tableNumber: 'T06', capacity: 2, section: 'Patio Terrace', posX: 500, posY: 80, status: 'available' },
      { id: 'tbl_zaika_07', tableNumber: 'T07', capacity: 4, section: 'Patio Terrace', posX: 500, posY: 220, status: 'cleaning' },
      { id: 'tbl_zaika_08', tableNumber: 'T08', capacity: 8, section: 'Royal Private Dining', posX: 640, posY: 100, status: 'reserved' },
      { id: 'tbl_zaika_09', tableNumber: 'T09', capacity: 6, section: 'Royal Private Dining', posX: 640, posY: 240, status: 'available' },
      { id: 'tbl_zaika_10', tableNumber: 'T10', capacity: 4, section: 'Bar Corner', posX: 360, posY: 300, status: 'available' }
    ];

    for (const t of tableConfigs) {
      await Table.create({
        id: t.id,
        restaurantId: 'rest_zaika_01',
        tableNumber: t.tableNumber,
        capacity: t.capacity,
        section: t.section,
        posX: t.posX,
        posY: t.posY,
        status: t.status,
        assignedWaiterId: 'user_waiter_01'
      });

      await QrCode.create({
        id: 'qr_' + t.id,
        restaurantId: 'rest_zaika_01',
        tableId: t.id,
        qrCodeData: `QR-ZAIKA-${t.tableNumber}`,
        targetUrl: `/restaurant/zaika/menu?table=${t.tableNumber}`
      });
    }

    // 8. Allergens
    await Allergen.bulkCreate([
      { id: 'alg_dairy', name: 'Dairy', icon: 'Milk', description: 'Milk, cream, butter, paneer, or cheese' },
      { id: 'alg_nuts', name: 'Nuts & Cashews', icon: 'Nut', description: 'Cashews, almonds, pistachios, tree nuts' },
      { id: 'alg_gluten', name: 'Gluten', icon: 'Wheat', description: 'Wheat flour, maida, rotis, or breads' },
      { id: 'alg_soy', name: 'Soy', icon: 'Bean', description: 'Soya chunks or soy extracts' },
      { id: 'alg_eggs', name: 'Eggs', icon: 'Egg', description: 'Whole eggs or mayonnaise' },
      { id: 'alg_mustard', name: 'Mustard', icon: 'Flame', description: 'Mustard oil or crushed mustard seeds' }
    ]);

    // 9. Categories
    await MenuCategory.bulkCreate([
      { id: 'cat_starters', restaurantId: 'rest_zaika_01', name: 'Starters & Kebabs', slug: 'starters', description: 'Charcoal-grilled clay oven appetizers and crispy bites', icon: 'Flame', displayOrder: 1, defaultStationId: 'ks_zaika_tandoor' },
      { id: 'cat_main', restaurantId: 'rest_zaika_01', name: 'Royal Curries & Gravies', slug: 'main-course', description: 'Simmered slow in copper handis with rich spices', icon: 'Utensils', displayOrder: 2, defaultStationId: 'ks_zaika_main' },
      { id: 'cat_breads', restaurantId: 'rest_zaika_01', name: 'Artisanal Tandoori Breads', slug: 'indian-breads', description: 'Freshly baked naans, rotis, and layered parathas', icon: 'Disc', displayOrder: 3, defaultStationId: 'ks_zaika_tandoor' },
      { id: 'cat_rice', restaurantId: 'rest_zaika_01', name: 'Dum Biryani & Rice', slug: 'rice-biryani', description: 'Fragrant aged basmati dum cooked with saffron', icon: 'Bowl', displayOrder: 4, defaultStationId: 'ks_zaika_main' },
      { id: 'cat_beverages', restaurantId: 'rest_zaika_01', name: 'Mocktails & Beverages', slug: 'beverages', description: 'Chilled royal lassis, spiced sodas, and teas', icon: 'Coffee', displayOrder: 5, defaultStationId: 'ks_zaika_beverage' },
      { id: 'cat_desserts', restaurantId: 'rest_zaika_01', name: 'Royal Desserts & Mithai', slug: 'desserts', description: 'Warm syrupy delicacies and rich saffron rabri', icon: 'IceCream', displayOrder: 6, defaultStationId: 'ks_zaika_dessert' }
    ]);

    // 10. Menu Items
    const items = [
      { id: 'item_01', categoryId: 'cat_starters', kitchenStationId: 'ks_zaika_tandoor', name: 'Angara Paneer Tikka', description: 'Tender cottage cheese cubes marinated in hung curd, Kashmiri deghi mirch, and roasted mustard oil, char-grilled in our tandoor.', price: 345, imageUrl: 'https://images.unsplash.com/photo-1599488615731-7e5c2823ff28?auto=format&fit=crop&w=600&q=80', isVeg: true, spiceLevel: 'medium', prepTimeMinutes: 18, calories: 380, isBestseller: true, isRecommended: true },
      { id: 'item_02', categoryId: 'cat_starters', kitchenStationId: 'ks_zaika_tandoor', name: 'Murgh Malai Tikka', description: 'Boneless chicken breast pieces marinated in rich cream, cashew paste, cardamom, and green chilies, smoked to perfection.', price: 425, imageUrl: 'https://images.unsplash.com/photo-1599488615731-7e5c2823ff28?auto=format&fit=crop&w=600&q=80', isVeg: false, spiceLevel: 'mild', prepTimeMinutes: 20, calories: 440, isBestseller: true, isRecommended: false },
      { id: 'item_03', categoryId: 'cat_starters', kitchenStationId: 'ks_zaika_main', name: 'Crispy Golden Corn Chaat', description: 'Sweet corn kernels tossed with crunchy bell peppers, tangy chaat masala, lemon juice, and fresh coriander.', price: 240, imageUrl: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=600&q=80', isVeg: true, spiceLevel: 'mild', prepTimeMinutes: 12, calories: 220, isBestseller: false, isRecommended: true },
      { id: 'item_04', categoryId: 'cat_main', kitchenStationId: 'ks_zaika_main', name: 'Paneer Butter Masala', description: 'Fresh cottage cheese batons in a rich, velvety tomato butter gravy infused with kasuri methi and green cardamom.', price: 395, imageUrl: 'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?auto=format&fit=crop&w=600&q=80', isVeg: true, spiceLevel: 'mild', prepTimeMinutes: 20, calories: 520, isBestseller: true, isRecommended: true },
      { id: 'item_05', categoryId: 'cat_main', kitchenStationId: 'ks_zaika_main', name: 'Royal Murgh Makhani (Butter Chicken)', description: 'Smoked tandoori chicken chunks simmered in a luscious slow-cooked butter and tomato reduction with cream and fenugreek.', price: 485, imageUrl: 'https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?auto=format&fit=crop&w=600&q=80', isVeg: false, spiceLevel: 'mild', prepTimeMinutes: 22, calories: 610, isBestseller: true, isRecommended: true },
      { id: 'item_06', categoryId: 'cat_main', kitchenStationId: 'ks_zaika_main', name: 'Dal Makhani Bukhara', description: 'Whole black lentils and kidney beans slow-cooked for 18 hours overnight with fresh dairy butter and cream.', price: 320, imageUrl: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=600&q=80', isVeg: true, spiceLevel: 'mild', prepTimeMinutes: 15, calories: 410, isBestseller: true, isRecommended: true },
      { id: 'item_07', categoryId: 'cat_main', kitchenStationId: 'ks_zaika_main', name: 'Kadai Paneer Kadhai Masala', description: 'Cottage cheese wok-tossed with freshly crushed coriander seeds, dried red chilies, bell peppers, and onion petals.', price: 385, imageUrl: 'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?auto=format&fit=crop&w=600&q=80', isVeg: true, spiceLevel: 'hot', prepTimeMinutes: 18, calories: 460, isBestseller: false, isRecommended: false },
      { id: 'item_08', categoryId: 'cat_main', kitchenStationId: 'ks_zaika_main', name: 'Rogan Josh Kashmiri Lamb', description: 'Slow-braised tender lamb shanks cooked with browned onions, Kashmiri saffron, and ratan jot root in traditional copper deg.', price: 595, imageUrl: 'https://images.unsplash.com/photo-1545247181-516773cae754?auto=format&fit=crop&w=600&q=80', isVeg: false, spiceLevel: 'hot', prepTimeMinutes: 25, calories: 680, isBestseller: false, isRecommended: true },
      { id: 'item_09', categoryId: 'cat_breads', kitchenStationId: 'ks_zaika_tandoor', name: 'Garlic Butter Naan', description: 'Refined flour leavened flatbread topped with minced roasted garlic, fresh cilantro, and brushed generously with Amul butter.', price: 95, imageUrl: 'https://images.unsplash.com/photo-1626074353765-517a681e40be?auto=format&fit=crop&w=600&q=80', isVeg: true, spiceLevel: 'none', prepTimeMinutes: 10, calories: 240, isBestseller: true, isRecommended: true },
      { id: 'item_10', categoryId: 'cat_breads', kitchenStationId: 'ks_zaika_tandoor', name: 'Cheese Burst Chili Naan', description: 'Artisan naan stuffed with shredded mozzarella and green chili paste, baked crisp on tandoor walls.', price: 145, imageUrl: 'https://images.unsplash.com/photo-1626074353765-517a681e40be?auto=format&fit=crop&w=600&q=80', isVeg: true, spiceLevel: 'medium', prepTimeMinutes: 12, calories: 320, isBestseller: false, isRecommended: true },
      { id: 'item_11', categoryId: 'cat_breads', kitchenStationId: 'ks_zaika_tandoor', name: 'Tandoori Roti (Wheat)', description: 'Whole wheat stone-ground flatbread baked in the clay oven. Wholesome and light.', price: 55, imageUrl: 'https://images.unsplash.com/photo-1626074353765-517a681e40be?auto=format&fit=crop&w=600&q=80', isVeg: true, spiceLevel: 'none', prepTimeMinutes: 8, calories: 140, isBestseller: false, isRecommended: false },
      { id: 'item_12', categoryId: 'cat_rice', kitchenStationId: 'ks_zaika_main', name: 'Hyderabadi Dum Chicken Biryani', description: 'Layered aged basmati rice and marinated chicken cooked on slow steam with mint, saffron milk, and fried onions.', price: 495, imageUrl: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=600&q=80', isVeg: false, spiceLevel: 'hot', prepTimeMinutes: 25, calories: 750, isBestseller: true, isRecommended: true },
      { id: 'item_13', categoryId: 'cat_rice', kitchenStationId: 'ks_zaika_main', name: 'Awadhi Subz Dum Biryani', description: 'Seasonal garden vegetables, fresh paneer, and scented basmati cooked in sealed pot with rose water and whole spices.', price: 395, imageUrl: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=600&q=80', isVeg: true, spiceLevel: 'medium', prepTimeMinutes: 20, calories: 520, isBestseller: false, isRecommended: true },
      { id: 'item_14', categoryId: 'cat_beverages', kitchenStationId: 'ks_zaika_beverage', name: 'Kesari Mango Lassi', description: 'Chilled thick sweet yogurt whipped with Alphonso mango pulp, saffron strands, and crushed pistachios.', price: 165, imageUrl: 'https://images.unsplash.com/photo-1553530666-ba11a7da3888?auto=format&fit=crop&w=600&q=80', isVeg: true, spiceLevel: 'none', prepTimeMinutes: 5, calories: 260, isBestseller: true, isRecommended: true },
      { id: 'item_15', categoryId: 'cat_beverages', kitchenStationId: 'ks_zaika_beverage', name: 'Shahi Masala Chaas', description: 'Refreshing churned buttermilk infused with roasted cumin, rock salt, ginger, and fresh mint sprigs.', price: 110, imageUrl: 'https://images.unsplash.com/photo-1553530666-ba11a7da3888?auto=format&fit=crop&w=600&q=80', isVeg: true, spiceLevel: 'mild', prepTimeMinutes: 5, calories: 80, isBestseller: false, isRecommended: false },
      { id: 'item_16', categoryId: 'cat_desserts', kitchenStationId: 'ks_zaika_dessert', name: 'Shahi Gulab Jamun with Rabri', description: 'Warm khoya dumplings golden fried and soaked in cardamom syrup, served resting on a bed of chilled saffron rabri.', price: 185, imageUrl: 'https://images.unsplash.com/photo-1541832676-9b763b0239ab?auto=format&fit=crop&w=600&q=80', isVeg: true, spiceLevel: 'none', prepTimeMinutes: 8, calories: 380, isBestseller: true, isRecommended: true },
      { id: 'item_17', categoryId: 'cat_desserts', kitchenStationId: 'ks_zaika_dessert', name: 'Kesar Pista Rasmalai', description: 'Soft poached cottage cheese discs steeped in saffron and cardamom clotted milk, garnished with slivered almonds.', price: 195, imageUrl: 'https://images.unsplash.com/photo-1541832676-9b763b0239ab?auto=format&fit=crop&w=600&q=80', isVeg: true, spiceLevel: 'none', prepTimeMinutes: 8, calories: 290, isBestseller: false, isRecommended: true }
    ];

    for (const item of items) {
      await MenuItem.create({
        ...item,
        restaurantId: 'rest_zaika_01',
        isAvailable: true
      });
    }

    // 11. Addons & Customizations
    await ItemAddon.bulkCreate([
      { id: 'addon_01', menuItemId: 'item_04', name: 'Extra Amul Cheese Grating', price: 30, isAvailable: true },
      { id: 'addon_02', menuItemId: 'item_04', name: 'Extra Makhani Gravy Bowl', price: 40, isAvailable: true },
      { id: 'addon_03', menuItemId: 'item_04', name: 'Add White Cultured Butter', price: 20, isAvailable: true },
      { id: 'addon_04', menuItemId: 'item_05', name: 'Extra Tandoori Chicken Piece', price: 70, isAvailable: true },
      { id: 'addon_05', menuItemId: 'item_05', name: 'Extra Butter Chicken Gravy', price: 50, isAvailable: true },
      { id: 'addon_06', menuItemId: 'item_06', name: 'Dollop of Garlic Butter', price: 25, isAvailable: true },
      { id: 'addon_07', menuItemId: 'item_12', name: 'Double Chicken Portion', price: 120, isAvailable: true },
      { id: 'addon_08', menuItemId: 'item_09', name: 'Add Roasted Garlic & Chili Flakes', price: 20, isAvailable: true }
    ]);

    await ItemCustomization.bulkCreate([
      { id: 'cust_01', menuItemId: 'item_04', groupName: 'Spice Level', optionName: 'Mild & Sweet Touch', priceAdjustment: 0, isDefault: true },
      { id: 'cust_02', menuItemId: 'item_04', groupName: 'Spice Level', optionName: 'Medium Desi Heat', priceAdjustment: 0, isDefault: false },
      { id: 'cust_03', menuItemId: 'item_04', groupName: 'Spice Level', optionName: 'Extra Fiery Kolhapuri', priceAdjustment: 0, isDefault: false },
      { id: 'cust_04', menuItemId: 'item_05', groupName: 'Spice Level', optionName: 'Mild Silk Cream', priceAdjustment: 0, isDefault: true },
      { id: 'cust_05', menuItemId: 'item_05', groupName: 'Spice Level', optionName: 'Spicy Delhi Style', priceAdjustment: 0, isDefault: false },
      { id: 'cust_06', menuItemId: 'item_12', groupName: 'Portion Size', optionName: 'Regular (1 Person)', priceAdjustment: 0, isDefault: true },
      { id: 'cust_07', menuItemId: 'item_12', groupName: 'Portion Size', optionName: 'Handi Feast (2-3 Persons)', priceAdjustment: 390, isDefault: false }
    ]);

    await ItemIngredient.bulkCreate([
      { id: 'ing_01', menuItemId: 'item_04', ingredientName: 'Cow Milk Cottage Cheese' },
      { id: 'ing_02', menuItemId: 'item_04', ingredientName: 'Sun-Ripened Vine Tomatoes' },
      { id: 'ing_03', menuItemId: 'item_04', ingredientName: 'Pure Dairy Butter & Cashew Paste' },
      { id: 'ing_04', menuItemId: 'item_04', ingredientName: 'Kasuri Methi & Green Cardamom' },
      { id: 'ing_05', menuItemId: 'item_05', ingredientName: 'Smoked Bone-in Chicken' },
      { id: 'ing_06', menuItemId: 'item_06', ingredientName: 'Whole Urad Dal (Black Lentils)' },
      { id: 'ing_07', menuItemId: 'item_12', ingredientName: 'Aged Basmati Rice 2-Year Old' }
    ]);

    // 12. Item Allergens Mapping
    await ItemAllergen.bulkCreate([
      { id: 'ia_01', menuItemId: 'item_01', allergenId: 'alg_dairy' },
      { id: 'ia_02', menuItemId: 'item_01', allergenId: 'alg_mustard' },
      { id: 'ia_03', menuItemId: 'item_02', allergenId: 'alg_dairy' },
      { id: 'ia_04', menuItemId: 'item_02', allergenId: 'alg_nuts' },
      { id: 'ia_05', menuItemId: 'item_04', allergenId: 'alg_dairy' },
      { id: 'ia_06', menuItemId: 'item_04', allergenId: 'alg_nuts' },
      { id: 'ia_07', menuItemId: 'item_05', allergenId: 'alg_dairy' },
      { id: 'ia_08', menuItemId: 'item_05', allergenId: 'alg_nuts' },
      { id: 'ia_09', menuItemId: 'item_06', allergenId: 'alg_dairy' },
      { id: 'ia_10', menuItemId: 'item_09', allergenId: 'alg_gluten' },
      { id: 'ia_11', menuItemId: 'item_09', allergenId: 'alg_dairy' },
      { id: 'ia_12', menuItemId: 'item_12', allergenId: 'alg_dairy' },
      { id: 'ia_13', menuItemId: 'item_14', allergenId: 'alg_dairy' },
      { id: 'ia_14', menuItemId: 'item_14', allergenId: 'alg_nuts' },
      { id: 'ia_15', menuItemId: 'item_16', allergenId: 'alg_dairy' },
      { id: 'ia_16', menuItemId: 'item_16', allergenId: 'alg_gluten' },
      { id: 'ia_17', menuItemId: 'item_16', allergenId: 'alg_nuts' }
    ]);

    // 13. Coupons
    await Coupon.bulkCreate([
      { id: 'cpn_01', restaurantId: 'rest_zaika_01', code: 'WELCOME20', discountType: 'percentage', discountValue: 20, minOrderAmount: 500, maxDiscountAmount: 200, usageLimit: 500, usedCount: 14, isActive: true },
      { id: 'cpn_02', restaurantId: 'rest_zaika_01', code: 'TASTY50', discountType: 'flat', discountValue: 50, minOrderAmount: 300, maxDiscountAmount: 50, usageLimit: 200, usedCount: 38, isActive: true },
      { id: 'cpn_03', restaurantId: 'rest_zaika_01', code: 'ROYAL100', discountType: 'flat', discountValue: 100, minOrderAmount: 1000, maxDiscountAmount: 100, usageLimit: 100, usedCount: 8, isActive: true }
    ]);

    // 14. Quiz Questions
    await QuizQuestion.bulkCreate([
      { id: 'qz_01', restaurantId: 'rest_zaika_01', category: 'Spice Quiz', question: 'Which spice is traditionally known as the "King of Spices" in ancient Indian trade?', optionA: 'Black Pepper', optionB: 'Cardamom', optionC: 'Clove', optionD: 'Cumin', correctOption: 'a', explanation: 'Black Pepper (Kali Mirch) was prized as black gold in ancient Malabar trade routes.' },
      { id: 'qz_02', restaurantId: 'rest_zaika_01', category: 'Spice Quiz', question: 'What gives Butter Chicken and Dal Bukhara its iconic deep red hue without high burning pungency?', optionA: 'Kashmiri Deghi Mirch', optionB: 'Bhut Jolokia', optionC: 'Guntur Chili', optionD: 'Paprika Powder', correctOption: 'a', explanation: 'Kashmiri red chilies provide vibrant ruby red color and mild sweetness rather than blistering heat.' },
      { id: 'qz_03', restaurantId: 'rest_zaika_01', category: 'Spice Quiz', question: 'From which flower is royal Saffron (Kesar) harvested?', optionA: 'Crocus Sativus', optionB: 'Marigold', optionC: 'Lotus', optionD: 'Jasmine', correctOption: 'a', explanation: 'Saffron threads are the delicate dried stigmas of the purple Crocus sativus blossom, handpicked in Kashmir.' },
      { id: 'qz_04', restaurantId: 'rest_zaika_01', category: 'Spice Quiz', question: 'What chemical compound is responsible for the burning sensation in hot chilies?', optionA: 'Capsaicin', optionB: 'Piperine', optionC: 'Curcumin', optionD: 'Allicin', correctOption: 'a', explanation: 'Capsaicin triggers thermal heat receptors on human taste buds, releasing endorphins!' },
      { id: 'qz_05', restaurantId: 'rest_zaika_01', category: 'Spice Quiz', question: 'In classic tandoor clay ovens, what temperature can charcoal heating reach?', optionA: '450°C to 480°C', optionB: '120°C', optionC: '200°C', optionD: '300°C', correctOption: 'a', explanation: 'Traditional clay tandoors reach upwards of 450°C to 480°C, searing meats instantly and locking in juices.' }
    ]);

    // 15. Active Orders
    await Order.bulkCreate([
      {
        id: 'ord_001',
        orderNumber: 'ORD-20261119-001',
        restaurantId: 'rest_zaika_01',
        tableId: 'tbl_zaika_05',
        customerName: 'Karan Johar',
        customerPhone: '+91 98765 22222',
        status: 'preparing',
        subtotal: 1235.00,
        taxAmount: 61.75,
        serviceCharge: 30.88,
        discountAmount: 0.00,
        totalAmount: 1327.63,
        orderNotes: 'Make paneer medium spicy, butter chicken extra buttery.'
      },
      {
        id: 'ord_002',
        orderNumber: 'ORD-20261119-002',
        restaurantId: 'rest_zaika_01',
        tableId: 'tbl_zaika_01',
        customerName: 'Priya Roy',
        customerPhone: '+91 98765 33333',
        status: 'ready',
        subtotal: 885.00,
        taxAmount: 44.25,
        serviceCharge: 22.13,
        discountAmount: 50.00,
        totalAmount: 901.38,
        couponCode: 'TASTY50',
        orderNotes: 'Less ice in mango lassi please.'
      },
      {
        id: 'ord_003',
        orderNumber: 'ORD-20261119-003',
        restaurantId: 'rest_zaika_01',
        tableId: 'tbl_zaika_02',
        customerName: 'Rohit Mehra',
        customerPhone: '+91 98765 44444',
        status: 'served',
        subtotal: 1475.00,
        taxAmount: 73.75,
        serviceCharge: 36.88,
        discountAmount: 200.00,
        totalAmount: 1385.63,
        couponCode: 'WELCOME20',
        orderNotes: 'Cut naan into 4 pieces.'
      },
      {
        id: 'ord_004',
        orderNumber: 'ORD-20261119-004',
        restaurantId: 'rest_zaika_01',
        tableId: 'tbl_zaika_04',
        customerName: 'Simran Kaur',
        customerPhone: '+91 98765 55555',
        status: 'completed',
        subtotal: 2150.00,
        taxAmount: 107.50,
        serviceCharge: 53.75,
        discountAmount: 100.00,
        totalAmount: 2211.25,
        couponCode: 'ROYAL100',
        orderNotes: 'Anniversary celebration table.'
      }
    ]);

    // Order items
    await OrderItem.bulkCreate([
      { id: 'oi_01', orderId: 'ord_001', menuItemId: 'item_04', kitchenStationId: 'ks_zaika_main', itemName: 'Paneer Butter Masala', quantity: 1, unitPrice: 395, customizationNotes: 'Spice: Medium Desi Heat | Addon: Extra Makhani Gravy Bowl', addonsTotal: 40, totalPrice: 435, status: 'preparing' },
      { id: 'oi_02', orderId: 'ord_001', menuItemId: 'item_05', kitchenStationId: 'ks_zaika_main', itemName: 'Royal Murgh Makhani (Butter Chicken)', quantity: 1, unitPrice: 485, customizationNotes: 'Spice: Mild Silk Cream', addonsTotal: 0, totalPrice: 485, status: 'preparing' },
      { id: 'oi_03', orderId: 'ord_001', menuItemId: 'item_09', kitchenStationId: 'ks_zaika_tandoor', itemName: 'Garlic Butter Naan', quantity: 2, unitPrice: 95, customizationNotes: 'Crisp from oven', addonsTotal: 0, totalPrice: 190, status: 'ready' },
      { id: 'oi_04', orderId: 'ord_001', menuItemId: 'item_14', kitchenStationId: 'ks_zaika_beverage', itemName: 'Kesari Mango Lassi', quantity: 1, unitPrice: 165, customizationNotes: 'Chilled', addonsTotal: 0, totalPrice: 165, status: 'ready' },
      { id: 'oi_05', orderId: 'ord_002', menuItemId: 'item_01', kitchenStationId: 'ks_zaika_tandoor', itemName: 'Angara Paneer Tikka', quantity: 1, unitPrice: 345, customizationNotes: 'Extra mint chutney', addonsTotal: 0, totalPrice: 345, status: 'ready' },
      { id: 'oi_06', orderId: 'ord_002', menuItemId: 'item_12', kitchenStationId: 'ks_zaika_main', itemName: 'Hyderabadi Dum Chicken Biryani', quantity: 1, unitPrice: 495, customizationNotes: 'With burani raita', addonsTotal: 0, totalPrice: 495, status: 'ready' }
    ]);

    // 16. Waiter Requests
    await WaiterRequest.bulkCreate([
      { id: 'wr_01', restaurantId: 'rest_zaika_01', tableId: 'tbl_zaika_05', requestType: 'water', notes: 'Chilled mineral water bottle requested', status: 'pending', assignedWaiterId: 'user_waiter_01' },
      { id: 'wr_02', restaurantId: 'rest_zaika_01', tableId: 'tbl_zaika_01', requestType: 'cutlery', notes: 'Extra soup spoons and quarter plates', status: 'accepted', assignedWaiterId: 'user_waiter_01' },
      { id: 'wr_03', restaurantId: 'rest_zaika_01', tableId: 'tbl_zaika_02', requestType: 'bill', notes: 'Requesting printed tax invoice', status: 'pending', assignedWaiterId: 'user_waiter_01' }
    ]);

    // 17. Reviews
    await Review.bulkCreate([
      { id: 'rev_01', restaurantId: 'rest_zaika_01', orderId: 'ord_004', tableId: 'tbl_zaika_04', customerName: 'Simran Kaur', isAnonymous: false, overallRating: 5, foodRating: 5, serviceRating: 5, ambienceRating: 5, comments: 'The Butter Chicken and Cheese Garlic Naan were mind blowing! QR ordering was super fast and convenient.' },
      { id: 'rev_02', restaurantId: 'rest_zaika_01', orderId: 'ord_003', tableId: 'tbl_zaika_02', customerName: 'Rohit Mehra', isAnonymous: false, overallRating: 4, foodRating: 5, serviceRating: 4, ambienceRating: 4, comments: 'Excellent Dal Makhani and smooth mocktails. Loved playing the Spice Quiz at our table while waiting.' },
      { id: 'rev_03', restaurantId: 'rest_zaika_01', orderId: null, tableId: 'tbl_zaika_06', customerName: 'Ananya Deshmukh', isAnonymous: true, overallRating: 5, foodRating: 5, serviceRating: 5, ambienceRating: 5, comments: 'Best dining experience in Connaught Place. Waiter call feature was attended to within 2 minutes!' }
    ]);

    console.log('✅ Fresh database successfully seeded with all realistic data!');
  } catch (err) {
    console.error('❌ Error during database seeding:', err);
  }
};

module.exports = { seedDatabaseIfEmpty };
