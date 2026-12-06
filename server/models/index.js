const { DataTypes } = require('sequelize');

const defineModels = (sequelize) => {
  // 1. Subscription Plans
  const SubscriptionPlan = sequelize.define('SubscriptionPlan', {
    id: { type: DataTypes.STRING(36), primaryKey: true },
    name: { type: DataTypes.STRING(100), allowNull: false },
    slug: { type: DataTypes.STRING(50), unique: true, allowNull: false },
    priceMonthly: { type: DataTypes.DECIMAL(10, 2), defaultValue: 0.00, field: 'price_monthly' },
    priceYearly: { type: DataTypes.DECIMAL(10, 2), defaultValue: 0.00, field: 'price_yearly' },
    maxTables: { type: DataTypes.INTEGER, defaultValue: 10, field: 'max_tables' },
    maxStaff: { type: DataTypes.INTEGER, defaultValue: 5, field: 'max_staff' },
    maxMenuItems: { type: DataTypes.INTEGER, defaultValue: 50, field: 'max_menu_items' },
    hasKds: { type: DataTypes.BOOLEAN, defaultValue: true, field: 'has_kds' },
    hasWaiterCall: { type: DataTypes.BOOLEAN, defaultValue: true, field: 'has_waiter_call' },
    hasSplitBilling: { type: DataTypes.BOOLEAN, defaultValue: true, field: 'has_split_billing' },
    hasGames: { type: DataTypes.BOOLEAN, defaultValue: false, field: 'has_games' },
    hasAdvancedAnalytics: { type: DataTypes.BOOLEAN, defaultValue: false, field: 'has_advanced_analytics' },
    isActive: { type: DataTypes.BOOLEAN, defaultValue: true, field: 'is_active' }
  }, { tableName: 'subscription_plans', timestamps: true, underscored: true });

  // 2. Restaurants
  const Restaurant = sequelize.define('Restaurant', {
    id: { type: DataTypes.STRING(36), primaryKey: true },
    name: { type: DataTypes.STRING(150), allowNull: false },
    slug: { type: DataTypes.STRING(100), unique: true, allowNull: false },
    tagline: { type: DataTypes.STRING(255) },
    logoUrl: { type: DataTypes.TEXT, field: 'logo_url' },
    bannerUrl: { type: DataTypes.TEXT, field: 'banner_url' },
    cuisineType: { type: DataTypes.STRING(100), defaultValue: 'Multi-Cuisine', field: 'cuisine_type' },
    phone: { type: DataTypes.STRING(30) },
    email: { type: DataTypes.STRING(100) },
    address: { type: DataTypes.TEXT },
    city: { type: DataTypes.STRING(100) },
    state: { type: DataTypes.STRING(100) },
    country: { type: DataTypes.STRING(100), defaultValue: 'India' },
    currency: { type: DataTypes.STRING(10), defaultValue: '₹' },
    taxRate: { type: DataTypes.DECIMAL(5, 2), defaultValue: 5.00, field: 'tax_rate' },
    serviceChargeRate: { type: DataTypes.DECIMAL(5, 2), defaultValue: 0.00, field: 'service_charge_rate' },
    status: { type: DataTypes.ENUM('active', 'inactive', 'suspended'), defaultValue: 'active' },
    // Verification & Minimal Subscription
    isVerified: { type: DataTypes.BOOLEAN, defaultValue: false, field: 'is_verified' },
    verificationStatus: { type: DataTypes.ENUM('pending', 'verified', 'rejected'), defaultValue: 'pending', field: 'verification_status' },
    fssaiNumber: { type: DataTypes.STRING(50), field: 'fssai_number' },
    gstin: { type: DataTypes.STRING(30), field: 'gstin' },
    businessDocType: { type: DataTypes.STRING(50), defaultValue: 'FSSAI License', field: 'business_doc_type' },
    businessDocUrl: { type: DataTypes.TEXT, field: 'business_doc_url' },
    verificationSubmittedAt: { type: DataTypes.DATE, field: 'verification_submitted_at' },
    verifiedAt: { type: DataTypes.DATE, field: 'verified_at' },
    rejectionReason: { type: DataTypes.TEXT, field: 'rejection_reason' },
    subscriptionStatus: { type: DataTypes.ENUM('trial', 'active', 'expired', 'past_due'), defaultValue: 'trial', field: 'subscription_status' },
    subscriptionPlan: { type: DataTypes.STRING(50), defaultValue: 'verified_partner', field: 'subscription_plan' },
    subscriptionAmount: { type: DataTypes.DECIMAL(10, 2), defaultValue: 499.00, field: 'subscription_amount' },
    subscriptionExpiresAt: { type: DataTypes.DATE, field: 'subscription_expires_at' }
  }, { tableName: 'restaurants', timestamps: true, underscored: true });

  // 3. Restaurant Subscriptions
  const RestaurantSubscription = sequelize.define('RestaurantSubscription', {
    id: { type: DataTypes.STRING(36), primaryKey: true },
    restaurantId: { type: DataTypes.STRING(36), allowNull: false, field: 'restaurant_id' },
    planId: { type: DataTypes.STRING(36), allowNull: false, field: 'plan_id' },
    billingCycle: { type: DataTypes.ENUM('monthly', 'yearly'), defaultValue: 'monthly', field: 'billing_cycle' },
    startDate: { type: DataTypes.DATE, allowNull: false, field: 'start_date' },
    endDate: { type: DataTypes.DATE, allowNull: false, field: 'end_date' },
    status: { type: DataTypes.ENUM('active', 'expired', 'cancelled', 'trial'), defaultValue: 'active' },
    autoRenew: { type: DataTypes.BOOLEAN, defaultValue: true, field: 'auto_renew' }
  }, { tableName: 'restaurant_subscriptions', timestamps: true, underscored: true });

  // 4. Restaurant Settings
  const RestaurantSettings = sequelize.define('RestaurantSettings', {
    id: { type: DataTypes.STRING(36), primaryKey: true },
    restaurantId: { type: DataTypes.STRING(36), allowNull: false, unique: true, field: 'restaurant_id' },
    openingTime: { type: DataTypes.STRING(10), defaultValue: '10:00 AM', field: 'opening_time' },
    closingTime: { type: DataTypes.STRING(10), defaultValue: '11:00 PM', field: 'closing_time' },
    acceptingOrders: { type: DataTypes.BOOLEAN, defaultValue: true, field: 'accepting_orders' },
    allowGuestOrdering: { type: DataTypes.BOOLEAN, defaultValue: true, field: 'allow_guest_ordering' },
    guestPinRequired: { type: DataTypes.BOOLEAN, defaultValue: false, field: 'guest_pin_required' },
    guestPin: { type: DataTypes.STRING(10), field: 'guest_pin' },
    autoAcceptOrders: { type: DataTypes.BOOLEAN, defaultValue: false, field: 'auto_accept_orders' },
    enableGames: { type: DataTypes.BOOLEAN, defaultValue: true, field: 'enable_games' },
    enableWaiterCall: { type: DataTypes.BOOLEAN, defaultValue: true, field: 'enable_waiter_call' },
    enableFeedbackPrompt: { type: DataTypes.BOOLEAN, defaultValue: true, field: 'enable_feedback_prompt' },
    primaryColor: { type: DataTypes.STRING(20), defaultValue: '#FF642D', field: 'primary_color' },
    secondaryColor: { type: DataTypes.STRING(20), defaultValue: '#151515', field: 'secondary_color' },
    razorpayKeyId: { type: DataTypes.STRING(100), field: 'razorpay_key_id' },
    razorpayKeySecret: { type: DataTypes.STRING(100), field: 'razorpay_key_secret' }
  }, { tableName: 'restaurant_settings', timestamps: true, underscored: true });

  // 5. Users
  const User = sequelize.define('User', {
    id: { type: DataTypes.STRING(36), primaryKey: true },
    restaurantId: { type: DataTypes.STRING(36), allowNull: true, field: 'restaurant_id' },
    name: { type: DataTypes.STRING(100), allowNull: false },
    email: { type: DataTypes.STRING(100), allowNull: false, unique: true },
    phone: { type: DataTypes.STRING(25) },
    passwordHash: { type: DataTypes.STRING(255), allowNull: false, field: 'password_hash' },
    role: { 
      type: DataTypes.ENUM('super_admin', 'owner', 'manager', 'waiter', 'kitchen', 'cashier', 'customer'), 
      allowNull: false 
    },
    avatarUrl: { type: DataTypes.TEXT, field: 'avatar_url' },
    isActive: { type: DataTypes.BOOLEAN, defaultValue: true, field: 'is_active' }
  }, { tableName: 'users', timestamps: true, underscored: true });

  // 6. Kitchen Stations
  const KitchenStation = sequelize.define('KitchenStation', {
    id: { type: DataTypes.STRING(36), primaryKey: true },
    restaurantId: { type: DataTypes.STRING(36), allowNull: false, field: 'restaurant_id' },
    name: { type: DataTypes.STRING(100), allowNull: false },
    slug: { type: DataTypes.STRING(50), allowNull: false },
    description: { type: DataTypes.STRING(255) },
    displayColor: { type: DataTypes.STRING(20), defaultValue: '#FF642D', field: 'display_color' },
    isActive: { type: DataTypes.BOOLEAN, defaultValue: true, field: 'is_active' }
  }, { tableName: 'kitchen_stations', timestamps: true, underscored: true });

  // 7. Staff Assignments
  const StaffAssignment = sequelize.define('StaffAssignment', {
    id: { type: DataTypes.STRING(36), primaryKey: true },
    restaurantId: { type: DataTypes.STRING(36), allowNull: false, field: 'restaurant_id' },
    userId: { type: DataTypes.STRING(36), allowNull: false, field: 'user_id' },
    kitchenStationId: { type: DataTypes.STRING(36), allowNull: true, field: 'kitchen_station_id' },
    assignedTables: { type: DataTypes.JSON, allowNull: true, field: 'assigned_tables' },
    shiftStart: { type: DataTypes.TIME, field: 'shift_start' },
    shiftEnd: { type: DataTypes.TIME, field: 'shift_end' },
    status: { type: DataTypes.ENUM('on_duty', 'off_duty', 'break'), defaultValue: 'on_duty' }
  }, { tableName: 'staff_assignments', timestamps: true, underscored: true });

  // 8. Tables
  const Table = sequelize.define('Table', {
    id: { type: DataTypes.STRING(36), primaryKey: true },
    restaurantId: { type: DataTypes.STRING(36), allowNull: false, field: 'restaurant_id' },
    tableNumber: { type: DataTypes.STRING(20), allowNull: false, field: 'table_number' },
    capacity: { type: DataTypes.INTEGER, defaultValue: 4, allowNull: false },
    section: { type: DataTypes.STRING(50), defaultValue: 'Main Dining' },
    posX: { type: DataTypes.INTEGER, defaultValue: 100, field: 'pos_x' },
    posY: { type: DataTypes.INTEGER, defaultValue: 100, field: 'pos_y' },
    status: { type: DataTypes.ENUM('available', 'occupied', 'reserved', 'cleaning'), defaultValue: 'available' },
    assignedWaiterId: { type: DataTypes.STRING(36), allowNull: true, field: 'assigned_waiter_id' },
    isActive: { type: DataTypes.BOOLEAN, defaultValue: true, field: 'is_active' }
  }, { tableName: 'tables', timestamps: true, underscored: true });

  // 9. QR Codes
  const QrCode = sequelize.define('QrCode', {
    id: { type: DataTypes.STRING(36), primaryKey: true },
    restaurantId: { type: DataTypes.STRING(36), allowNull: false, field: 'restaurant_id' },
    tableId: { type: DataTypes.STRING(36), allowNull: false, unique: true, field: 'table_id' },
    qrCodeData: { type: DataTypes.TEXT, allowNull: false, field: 'qr_code_data' },
    targetUrl: { type: DataTypes.TEXT, allowNull: false, field: 'target_url' },
    scanCount: { type: DataTypes.INTEGER, defaultValue: 0, field: 'scan_count' }
  }, { tableName: 'qr_codes', timestamps: true, underscored: true });

  // 10. Table Sessions
  const TableSession = sequelize.define('TableSession', {
    id: { type: DataTypes.STRING(36), primaryKey: true },
    restaurantId: { type: DataTypes.STRING(36), allowNull: false, field: 'restaurant_id' },
    tableId: { type: DataTypes.STRING(36), allowNull: false, field: 'table_id' },
    sessionToken: { type: DataTypes.STRING(64), unique: true, allowNull: false, field: 'session_token' },
    customerName: { type: DataTypes.STRING(100), defaultValue: 'Guest', field: 'customer_name' },
    customerPhone: { type: DataTypes.STRING(25), field: 'customer_phone' },
    guestCount: { type: DataTypes.INTEGER, defaultValue: 1, field: 'guest_count' },
    status: { type: DataTypes.ENUM('active', 'completed', 'cancelled'), defaultValue: 'active' },
    openedAt: { type: DataTypes.DATE, defaultValue: DataTypes.NOW, field: 'opened_at' },
    closedAt: { type: DataTypes.DATE, field: 'closed_at' }
  }, { tableName: 'table_sessions', timestamps: false, underscored: true });

  // 11. Menu Categories
  const MenuCategory = sequelize.define('MenuCategory', {
    id: { type: DataTypes.STRING(36), primaryKey: true },
    restaurantId: { type: DataTypes.STRING(36), allowNull: false, field: 'restaurant_id' },
    name: { type: DataTypes.STRING(100), allowNull: false },
    slug: { type: DataTypes.STRING(100), allowNull: false },
    description: { type: DataTypes.STRING(255) },
    icon: { type: DataTypes.STRING(50), defaultValue: 'Utensils' },
    displayOrder: { type: DataTypes.INTEGER, defaultValue: 0, field: 'display_order' },
    defaultStationId: { type: DataTypes.STRING(36), allowNull: true, field: 'default_station_id' },
    isActive: { type: DataTypes.BOOLEAN, defaultValue: true, field: 'is_active' }
  }, { tableName: 'menu_categories', timestamps: true, underscored: true });

  // 12. Menu Items
  const MenuItem = sequelize.define('MenuItem', {
    id: { type: DataTypes.STRING(36), primaryKey: true },
    restaurantId: { type: DataTypes.STRING(36), allowNull: false, field: 'restaurant_id' },
    categoryId: { type: DataTypes.STRING(36), allowNull: false, field: 'category_id' },
    kitchenStationId: { type: DataTypes.STRING(36), allowNull: true, field: 'kitchen_station_id' },
    name: { type: DataTypes.STRING(150), allowNull: false },
    description: { type: DataTypes.TEXT },
    price: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
    imageUrl: { type: DataTypes.TEXT, field: 'image_url' },
    isVeg: { type: DataTypes.BOOLEAN, defaultValue: true, field: 'is_veg' },
    spiceLevel: { type: DataTypes.ENUM('none', 'mild', 'medium', 'hot', 'extra_hot'), defaultValue: 'medium', field: 'spice_level' },
    prepTimeMinutes: { type: DataTypes.INTEGER, defaultValue: 15, field: 'prep_time_minutes' },
    calories: { type: DataTypes.INTEGER },
    isBestseller: { type: DataTypes.BOOLEAN, defaultValue: false, field: 'is_bestseller' },
    isRecommended: { type: DataTypes.BOOLEAN, defaultValue: false, field: 'is_recommended' },
    isAvailable: { type: DataTypes.BOOLEAN, defaultValue: true, field: 'is_available' }
  }, { tableName: 'menu_items', timestamps: true, underscored: true });

  // 13. Allergens
  const Allergen = sequelize.define('Allergen', {
    id: { type: DataTypes.STRING(36), primaryKey: true },
    name: { type: DataTypes.STRING(50), allowNull: false, unique: true },
    icon: { type: DataTypes.STRING(50), defaultValue: 'AlertCircle' },
    description: { type: DataTypes.STRING(255) }
  }, { tableName: 'allergens', timestamps: false, underscored: true });

  // 14. Item Allergens Mapping
  const ItemAllergen = sequelize.define('ItemAllergen', {
    id: { type: DataTypes.STRING(36), primaryKey: true },
    menuItemId: { type: DataTypes.STRING(36), allowNull: false, field: 'menu_item_id' },
    allergenId: { type: DataTypes.STRING(36), allowNull: false, field: 'allergen_id' }
  }, { tableName: 'item_allergens', timestamps: false, underscored: true });

  // 15. Item Addons
  const ItemAddon = sequelize.define('ItemAddon', {
    id: { type: DataTypes.STRING(36), primaryKey: true },
    menuItemId: { type: DataTypes.STRING(36), allowNull: false, field: 'menu_item_id' },
    name: { type: DataTypes.STRING(100), allowNull: false },
    price: { type: DataTypes.DECIMAL(10, 2), defaultValue: 0.00 },
    isAvailable: { type: DataTypes.BOOLEAN, defaultValue: true, field: 'is_available' }
  }, { tableName: 'item_addons', timestamps: false, underscored: true });

  // 16. Item Customizations
  const ItemCustomization = sequelize.define('ItemCustomization', {
    id: { type: DataTypes.STRING(36), primaryKey: true },
    menuItemId: { type: DataTypes.STRING(36), allowNull: false, field: 'menu_item_id' },
    groupName: { type: DataTypes.STRING(100), allowNull: false, field: 'group_name' },
    optionName: { type: DataTypes.STRING(100), allowNull: false, field: 'option_name' },
    priceAdjustment: { type: DataTypes.DECIMAL(10, 2), defaultValue: 0.00, field: 'price_adjustment' },
    isDefault: { type: DataTypes.BOOLEAN, defaultValue: false, field: 'is_default' }
  }, { tableName: 'item_customizations', timestamps: false, underscored: true });

  // 17. Item Ingredients
  const ItemIngredient = sequelize.define('ItemIngredient', {
    id: { type: DataTypes.STRING(36), primaryKey: true },
    menuItemId: { type: DataTypes.STRING(36), allowNull: false, field: 'menu_item_id' },
    ingredientName: { type: DataTypes.STRING(100), allowNull: false, field: 'ingredient_name' }
  }, { tableName: 'item_ingredients', timestamps: false, underscored: true });

  // 18. Carts
  const Cart = sequelize.define('Cart', {
    id: { type: DataTypes.STRING(36), primaryKey: true },
    restaurantId: { type: DataTypes.STRING(36), allowNull: false, field: 'restaurant_id' },
    tableId: { type: DataTypes.STRING(36), allowNull: false, field: 'table_id' },
    sessionToken: { type: DataTypes.STRING(64), allowNull: false, field: 'session_token' }
  }, { tableName: 'carts', timestamps: true, underscored: true });

  // 19. Cart Items
  const CartItem = sequelize.define('CartItem', {
    id: { type: DataTypes.STRING(36), primaryKey: true },
    cartId: { type: DataTypes.STRING(36), allowNull: false, field: 'cart_id' },
    menuItemId: { type: DataTypes.STRING(36), allowNull: false, field: 'menu_item_id' },
    quantity: { type: DataTypes.INTEGER, defaultValue: 1, allowNull: false },
    unitPrice: { type: DataTypes.DECIMAL(10, 2), allowNull: false, field: 'unit_price' },
    selectedCustomizations: { type: DataTypes.JSON, allowNull: true, field: 'selected_customizations' },
    selectedAddons: { type: DataTypes.JSON, allowNull: true, field: 'selected_addons' },
    specialInstructions: { type: DataTypes.STRING(255), field: 'special_instructions' },
    totalPrice: { type: DataTypes.DECIMAL(10, 2), allowNull: false, field: 'total_price' }
  }, { tableName: 'cart_items', timestamps: false, underscored: true });

  // 20. Orders
  const Order = sequelize.define('Order', {
    id: { type: DataTypes.STRING(36), primaryKey: true },
    orderNumber: { type: DataTypes.STRING(50), allowNull: false, field: 'order_number' },
    restaurantId: { type: DataTypes.STRING(36), allowNull: false, field: 'restaurant_id' },
    tableId: { type: DataTypes.STRING(36), allowNull: false, field: 'table_id' },
    sessionId: { type: DataTypes.STRING(36), field: 'session_id' },
    userId: { type: DataTypes.STRING(36), field: 'user_id' },
    customerName: { type: DataTypes.STRING(100), defaultValue: 'Guest Customer', field: 'customer_name' },
    customerPhone: { type: DataTypes.STRING(25), field: 'customer_phone' },
    status: { 
      type: DataTypes.ENUM('pending', 'accepted', 'preparing', 'ready', 'served', 'completed', 'cancelled'),
      defaultValue: 'pending',
      allowNull: false
    },
    cancellationReason: { type: DataTypes.STRING(255), field: 'cancellation_reason' },
    subtotal: { type: DataTypes.DECIMAL(10, 2), defaultValue: 0.00 },
    taxAmount: { type: DataTypes.DECIMAL(10, 2), defaultValue: 0.00, field: 'tax_amount' },
    serviceCharge: { type: DataTypes.DECIMAL(10, 2), defaultValue: 0.00, field: 'service_charge' },
    discountAmount: { type: DataTypes.DECIMAL(10, 2), defaultValue: 0.00, field: 'discount_amount' },
    totalAmount: { type: DataTypes.DECIMAL(10, 2), defaultValue: 0.00, field: 'total_amount' },
    couponCode: { type: DataTypes.STRING(50), field: 'coupon_code' },
    orderNotes: { type: DataTypes.TEXT, field: 'order_notes' }
  }, { tableName: 'orders', timestamps: true, underscored: true });

  // 21. Order Items
  const OrderItem = sequelize.define('OrderItem', {
    id: { type: DataTypes.STRING(36), primaryKey: true },
    orderId: { type: DataTypes.STRING(36), allowNull: false, field: 'order_id' },
    menuItemId: { type: DataTypes.STRING(36), allowNull: false, field: 'menu_item_id' },
    kitchenStationId: { type: DataTypes.STRING(36), allowNull: true, field: 'kitchen_station_id' },
    itemName: { type: DataTypes.STRING(150), allowNull: false, field: 'item_name' },
    quantity: { type: DataTypes.INTEGER, defaultValue: 1, allowNull: false },
    unitPrice: { type: DataTypes.DECIMAL(10, 2), allowNull: false, field: 'unit_price' },
    customizationNotes: { type: DataTypes.STRING(255), field: 'customization_notes' },
    addonsTotal: { type: DataTypes.DECIMAL(10, 2), defaultValue: 0.00, field: 'addons_total' },
    totalPrice: { type: DataTypes.DECIMAL(10, 2), allowNull: false, field: 'total_price' },
    status: { type: DataTypes.ENUM('pending', 'preparing', 'ready', 'served'), defaultValue: 'pending' }
  }, { tableName: 'order_items', timestamps: true, underscored: true });

  // 22. Waiter Requests
  const WaiterRequest = sequelize.define('WaiterRequest', {
    id: { type: DataTypes.STRING(36), primaryKey: true },
    restaurantId: { type: DataTypes.STRING(36), allowNull: false, field: 'restaurant_id' },
    tableId: { type: DataTypes.STRING(36), allowNull: false, field: 'table_id' },
    requestType: { 
      type: DataTypes.ENUM('assistance', 'water', 'plates', 'cutlery', 'bill', 'cleaning', 'custom'),
      allowNull: false,
      field: 'request_type'
    },
    notes: { type: DataTypes.STRING(255) },
    status: { type: DataTypes.ENUM('pending', 'accepted', 'completed', 'dismissed'), defaultValue: 'pending' },
    assignedWaiterId: { type: DataTypes.STRING(36), allowNull: true, field: 'assigned_waiter_id' },
    completedAt: { type: DataTypes.DATE, field: 'completed_at' }
  }, { tableName: 'waiter_requests', timestamps: true, underscored: true });

  // 23. Bills
  const Bill = sequelize.define('Bill', {
    id: { type: DataTypes.STRING(36), primaryKey: true },
    billNumber: { type: DataTypes.STRING(50), allowNull: false, unique: true, field: 'bill_number' },
    restaurantId: { type: DataTypes.STRING(36), allowNull: false, field: 'restaurant_id' },
    tableId: { type: DataTypes.STRING(36), allowNull: false, field: 'table_id' },
    sessionId: { type: DataTypes.STRING(36), field: 'session_id' },
    subtotal: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
    taxAmount: { type: DataTypes.DECIMAL(10, 2), allowNull: false, field: 'tax_amount' },
    serviceCharge: { type: DataTypes.DECIMAL(10, 2), defaultValue: 0.00, field: 'service_charge' },
    discountAmount: { type: DataTypes.DECIMAL(10, 2), defaultValue: 0.00, field: 'discount_amount' },
    tipAmount: { type: DataTypes.DECIMAL(10, 2), defaultValue: 0.00, field: 'tip_amount' },
    grandTotal: { type: DataTypes.DECIMAL(10, 2), allowNull: false, field: 'grand_total' },
    status: { type: DataTypes.ENUM('unpaid', 'partially_paid', 'paid', 'void'), defaultValue: 'unpaid' },
    isSplit: { type: DataTypes.BOOLEAN, defaultValue: false, field: 'is_split' },
    splitType: { type: DataTypes.ENUM('none', 'equal', 'by_item', 'custom'), defaultValue: 'none', field: 'split_type' },
    paidAt: { type: DataTypes.DATE, field: 'paid_at' }
  }, { tableName: 'bills', timestamps: true, underscored: true });

  // 24. Bill Splits
  const BillSplit = sequelize.define('BillSplit', {
    id: { type: DataTypes.STRING(36), primaryKey: true },
    billId: { type: DataTypes.STRING(36), allowNull: false, field: 'bill_id' },
    participantName: { type: DataTypes.STRING(100), allowNull: false, field: 'participant_name' },
    assignedAmount: { type: DataTypes.DECIMAL(10, 2), allowNull: false, field: 'assigned_amount' },
    tipShare: { type: DataTypes.DECIMAL(10, 2), defaultValue: 0.00, field: 'tip_share' },
    totalPayable: { type: DataTypes.DECIMAL(10, 2), allowNull: false, field: 'total_payable' },
    paymentStatus: { type: DataTypes.ENUM('pending', 'paid'), defaultValue: 'pending', field: 'payment_status' },
    paymentMethod: { type: DataTypes.STRING(50), field: 'payment_method' },
    paidAt: { type: DataTypes.DATE, field: 'paid_at' }
  }, { tableName: 'bill_splits', timestamps: false, underscored: true });

  // 25. Payments
  const Payment = sequelize.define('Payment', {
    id: { type: DataTypes.STRING(36), primaryKey: true },
    restaurantId: { type: DataTypes.STRING(36), allowNull: false, field: 'restaurant_id' },
    billId: { type: DataTypes.STRING(36), allowNull: false, field: 'bill_id' },
    billSplitId: { type: DataTypes.STRING(36), field: 'bill_split_id' },
    orderId: { type: DataTypes.STRING(36), field: 'order_id' },
    paymentMethod: { 
      type: DataTypes.ENUM('razorpay', 'upi', 'credit_card', 'debit_card', 'net_banking', 'cash'),
      allowNull: false,
      field: 'payment_method'
    },
    amount: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
    currency: { type: DataTypes.STRING(10), defaultValue: 'INR' },
    razorpayOrderId: { type: DataTypes.STRING(100), field: 'razorpay_order_id' },
    razorpayPaymentId: { type: DataTypes.STRING(100), field: 'razorpay_payment_id' },
    razorpaySignature: { type: DataTypes.STRING(255), field: 'razorpay_signature' },
    status: { type: DataTypes.ENUM('pending', 'successful', 'failed', 'refunded'), defaultValue: 'pending' },
    receiptUrl: { type: DataTypes.TEXT, field: 'receipt_url' },
    receiptEmail: { type: DataTypes.STRING(100), field: 'receipt_email' }
  }, { tableName: 'payments', timestamps: true, underscored: true });

  // 26. Coupons
  const Coupon = sequelize.define('Coupon', {
    id: { type: DataTypes.STRING(36), primaryKey: true },
    restaurantId: { type: DataTypes.STRING(36), allowNull: false, field: 'restaurant_id' },
    code: { type: DataTypes.STRING(50), allowNull: false },
    discountType: { type: DataTypes.ENUM('percentage', 'flat'), defaultValue: 'percentage', field: 'discount_type' },
    discountValue: { type: DataTypes.DECIMAL(10, 2), allowNull: false, field: 'discount_value' },
    minOrderAmount: { type: DataTypes.DECIMAL(10, 2), defaultValue: 0.00, field: 'min_order_amount' },
    maxDiscountAmount: { type: DataTypes.DECIMAL(10, 2), field: 'max_discount_amount' },
    usageLimit: { type: DataTypes.INTEGER, defaultValue: 100, field: 'usage_limit' },
    usedCount: { type: DataTypes.INTEGER, defaultValue: 0, field: 'used_count' },
    expiresAt: { type: DataTypes.DATE, field: 'expires_at' },
    isActive: { type: DataTypes.BOOLEAN, defaultValue: true, field: 'is_active' }
  }, { tableName: 'coupons', timestamps: true, underscored: true });

  // 27. Reviews & Ratings
  const Review = sequelize.define('Review', {
    id: { type: DataTypes.STRING(36), primaryKey: true },
    restaurantId: { type: DataTypes.STRING(36), allowNull: false, field: 'restaurant_id' },
    orderId: { type: DataTypes.STRING(36), field: 'order_id' },
    tableId: { type: DataTypes.STRING(36), field: 'table_id' },
    customerName: { type: DataTypes.STRING(100), defaultValue: 'Guest', field: 'customer_name' },
    isAnonymous: { type: DataTypes.BOOLEAN, defaultValue: false, field: 'is_anonymous' },
    overallRating: { type: DataTypes.INTEGER, allowNull: false, field: 'overall_rating' },
    foodRating: { type: DataTypes.INTEGER, field: 'food_rating' },
    serviceRating: { type: DataTypes.INTEGER, field: 'service_rating' },
    ambienceRating: { type: DataTypes.INTEGER, field: 'ambience_rating' },
    comments: { type: DataTypes.TEXT }
  }, { tableName: 'reviews', timestamps: true, underscored: true });

  // 28. Quiz Questions
  const QuizQuestion = sequelize.define('QuizQuestion', {
    id: { type: DataTypes.STRING(36), primaryKey: true },
    restaurantId: { type: DataTypes.STRING(36), field: 'restaurant_id' },
    category: { type: DataTypes.STRING(50), defaultValue: 'Spice Quiz' },
    question: { type: DataTypes.TEXT, allowNull: false },
    optionA: { type: DataTypes.STRING(255), allowNull: false, field: 'option_a' },
    optionB: { type: DataTypes.STRING(255), allowNull: false, field: 'option_b' },
    optionC: { type: DataTypes.STRING(255), allowNull: false, field: 'option_c' },
    optionD: { type: DataTypes.STRING(255), allowNull: false, field: 'option_d' },
    correctOption: { type: DataTypes.ENUM('a', 'b', 'c', 'd'), allowNull: false, field: 'correct_option' },
    explanation: { type: DataTypes.TEXT },
    isActive: { type: DataTypes.BOOLEAN, defaultValue: true, field: 'is_active' }
  }, { tableName: 'quiz_questions', timestamps: false, underscored: true });

  // 29. Notifications
  const Notification = sequelize.define('Notification', {
    id: { type: DataTypes.STRING(36), primaryKey: true },
    restaurantId: { type: DataTypes.STRING(36), field: 'restaurant_id' },
    recipientRole: { 
      type: DataTypes.ENUM('all', 'super_admin', 'owner', 'manager', 'waiter', 'kitchen', 'cashier'),
      allowNull: false,
      field: 'recipient_role'
    },
    recipientUserId: { type: DataTypes.STRING(36), field: 'recipient_user_id' },
    title: { type: DataTypes.STRING(150), allowNull: false },
    message: { type: DataTypes.TEXT, allowNull: false },
    type: { type: DataTypes.STRING(50), defaultValue: 'info' },
    referenceId: { type: DataTypes.STRING(36), field: 'reference_id' },
    isRead: { type: DataTypes.BOOLEAN, defaultValue: false, field: 'is_read' }
  }, { tableName: 'notifications', timestamps: true, underscored: true });

  // ================= ASSOCIATIONS ================= //
  // Restaurant associations
  Restaurant.hasOne(RestaurantSettings, { foreignKey: 'restaurantId', as: 'settings', onDelete: 'CASCADE' });
  RestaurantSettings.belongsTo(Restaurant, { foreignKey: 'restaurantId', as: 'restaurant' });

  Restaurant.hasMany(User, { foreignKey: 'restaurantId', as: 'users' });
  User.belongsTo(Restaurant, { foreignKey: 'restaurantId', as: 'restaurant' });

  Restaurant.hasMany(Table, { foreignKey: 'restaurantId', as: 'tables' });
  Table.belongsTo(Restaurant, { foreignKey: 'restaurantId', as: 'restaurant' });

  Restaurant.hasMany(KitchenStation, { foreignKey: 'restaurantId', as: 'kitchenStations' });
  KitchenStation.belongsTo(Restaurant, { foreignKey: 'restaurantId', as: 'restaurant' });

  Restaurant.hasMany(MenuCategory, { foreignKey: 'restaurantId', as: 'categories' });
  MenuCategory.belongsTo(Restaurant, { foreignKey: 'restaurantId', as: 'restaurant' });

  Restaurant.hasMany(MenuItem, { foreignKey: 'restaurantId', as: 'menuItems' });
  MenuItem.belongsTo(Restaurant, { foreignKey: 'restaurantId', as: 'restaurant' });

  Restaurant.hasMany(Order, { foreignKey: 'restaurantId', as: 'orders' });
  Order.belongsTo(Restaurant, { foreignKey: 'restaurantId', as: 'restaurant' });

  Restaurant.hasMany(WaiterRequest, { foreignKey: 'restaurantId', as: 'waiterRequests' });
  WaiterRequest.belongsTo(Restaurant, { foreignKey: 'restaurantId', as: 'restaurant' });

  Restaurant.hasMany(Bill, { foreignKey: 'restaurantId', as: 'bills' });
  Bill.belongsTo(Restaurant, { foreignKey: 'restaurantId', as: 'restaurant' });

  Table.hasMany(Bill, { foreignKey: 'tableId', as: 'bills' });
  Bill.belongsTo(Table, { foreignKey: 'tableId', as: 'table' });

  Restaurant.hasMany(Coupon, { foreignKey: 'restaurantId', as: 'coupons' });
  Coupon.belongsTo(Restaurant, { foreignKey: 'restaurantId', as: 'restaurant' });

  Restaurant.hasMany(Review, { foreignKey: 'restaurantId', as: 'reviews' });
  Review.belongsTo(Restaurant, { foreignKey: 'restaurantId', as: 'restaurant' });

  // Table associations
  Table.hasOne(QrCode, { foreignKey: 'tableId', as: 'qrCode', onDelete: 'CASCADE' });
  QrCode.belongsTo(Table, { foreignKey: 'tableId', as: 'table' });

  Table.hasMany(Order, { foreignKey: 'tableId', as: 'orders' });
  Order.belongsTo(Table, { foreignKey: 'tableId', as: 'table' });

  Table.hasMany(WaiterRequest, { foreignKey: 'tableId', as: 'waiterRequests' });
  WaiterRequest.belongsTo(Table, { foreignKey: 'tableId', as: 'table' });
  WaiterRequest.belongsTo(User, { foreignKey: 'assignedWaiterId', as: 'assignedWaiter' });

  Table.belongsTo(User, { foreignKey: 'assignedWaiterId', as: 'assignedWaiter' });

  // Menu Category & Item associations
  MenuCategory.hasMany(MenuItem, { foreignKey: 'categoryId', as: 'items' });
  MenuItem.belongsTo(MenuCategory, { foreignKey: 'categoryId', as: 'category' });

  MenuItem.belongsTo(KitchenStation, { foreignKey: 'kitchenStationId', as: 'kitchenStation' });

  MenuItem.hasMany(ItemAddon, { foreignKey: 'menuItemId', as: 'addons', onDelete: 'CASCADE' });
  ItemAddon.belongsTo(MenuItem, { foreignKey: 'menuItemId', as: 'menuItem' });

  MenuItem.hasMany(ItemCustomization, { foreignKey: 'menuItemId', as: 'customizations', onDelete: 'CASCADE' });
  ItemCustomization.belongsTo(MenuItem, { foreignKey: 'menuItemId', as: 'menuItem' });

  MenuItem.hasMany(ItemIngredient, { foreignKey: 'menuItemId', as: 'ingredients', onDelete: 'CASCADE' });
  ItemIngredient.belongsTo(MenuItem, { foreignKey: 'menuItemId', as: 'menuItem' });

  MenuItem.belongsToMany(Allergen, { through: ItemAllergen, foreignKey: 'menuItemId', otherKey: 'allergenId', as: 'allergens' });
  Allergen.belongsToMany(MenuItem, { through: ItemAllergen, foreignKey: 'allergenId', otherKey: 'menuItemId', as: 'menuItems' });

  // Order associations
  Order.hasMany(OrderItem, { foreignKey: 'orderId', as: 'items', onDelete: 'CASCADE' });
  OrderItem.belongsTo(Order, { foreignKey: 'orderId', as: 'order' });
  OrderItem.belongsTo(MenuItem, { foreignKey: 'menuItemId', as: 'menuItem' });
  OrderItem.belongsTo(KitchenStation, { foreignKey: 'kitchenStationId', as: 'kitchenStation' });

  // Bill & Payments
  Bill.hasMany(BillSplit, { foreignKey: 'billId', as: 'splits', onDelete: 'CASCADE' });
  BillSplit.belongsTo(Bill, { foreignKey: 'billId', as: 'bill' });

  Bill.hasMany(Payment, { foreignKey: 'billId', as: 'payments' });
  Payment.belongsTo(Bill, { foreignKey: 'billId', as: 'bill' });

  // Subscriptions
  Restaurant.hasOne(RestaurantSubscription, { foreignKey: 'restaurantId', as: 'subscription' });
  RestaurantSubscription.belongsTo(Restaurant, { foreignKey: 'restaurantId', as: 'restaurant' });
  RestaurantSubscription.belongsTo(SubscriptionPlan, { foreignKey: 'planId', as: 'plan' });

  return {
    SubscriptionPlan,
    Restaurant,
    RestaurantSubscription,
    RestaurantSettings,
    User,
    KitchenStation,
    StaffAssignment,
    Table,
    QrCode,
    TableSession,
    MenuCategory,
    MenuItem,
    Allergen,
    ItemAllergen,
    ItemAddon,
    ItemCustomization,
    ItemIngredient,
    Cart,
    CartItem,
    Order,
    OrderItem,
    WaiterRequest,
    Bill,
    BillSplit,
    Payment,
    Coupon,
    Review,
    QuizQuestion,
    Notification
  };
};

module.exports = defineModels;
