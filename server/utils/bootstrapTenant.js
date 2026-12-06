const bootstrapRestaurantDefaults = async (models, restaurantId) => {
  try {
    const { Table, MenuCategory, MenuItem, KitchenStation, Coupon } = models;

    // 1. Kitchen Station
    let station = await KitchenStation.findOne({ where: { restaurantId } });
    if (!station) {
      station = await KitchenStation.create({
        id: 'stn_' + restaurantId + '_main',
        restaurantId,
        name: 'Main Kitchen',
        slug: 'main-kitchen',
        description: 'Primary hot kitchen preparation',
        displayColor: '#10b981',
        isActive: true
      });
    }

    // 2. Tables
    const tableCount = await Table.count({ where: { restaurantId } });
    if (tableCount === 0) {
      await Table.bulkCreate([
        { id: 'tbl_' + restaurantId + '_1', restaurantId, tableNumber: 'T01', capacity: 2, section: 'indoor', shape: 'square', posX: 80, posY: 80, status: 'available', isActive: true },
        { id: 'tbl_' + restaurantId + '_2', restaurantId, tableNumber: 'T02', capacity: 4, section: 'indoor', shape: 'rectangle', posX: 260, posY: 80, status: 'available', isActive: true },
        { id: 'tbl_' + restaurantId + '_3', restaurantId, tableNumber: 'T03', capacity: 4, section: 'indoor', shape: 'rectangle', posX: 440, posY: 80, status: 'available', isActive: true },
        { id: 'tbl_' + restaurantId + '_4', restaurantId, tableNumber: 'T04', capacity: 6, section: 'indoor', shape: 'round', posX: 80, posY: 240, status: 'available', isActive: true },
        { id: 'tbl_' + restaurantId + '_5', restaurantId, tableNumber: 'T05', capacity: 4, section: 'indoor', shape: 'square', posX: 260, posY: 240, status: 'available', isActive: true },
        { id: 'tbl_' + restaurantId + '_6', restaurantId, tableNumber: 'T06', capacity: 8, section: 'outdoor', shape: 'rectangle', posX: 440, posY: 240, status: 'available', isActive: true }
      ]);
    }

    // 3. Categories
    const catCount = await MenuCategory.count({ where: { restaurantId } });
    let catStarters, catMain, catBreads, catDrinks, catDesserts;
    if (catCount === 0) {
      catStarters = await MenuCategory.create({ id: 'cat_' + restaurantId + '_1', restaurantId, name: 'Starters & Appetizers', slug: 'starters', description: 'Tandoori & crispy starters', icon: 'Flame', displayOrder: 1, defaultStationId: station.id, isActive: true });
      catMain = await MenuCategory.create({ id: 'cat_' + restaurantId + '_2', restaurantId, name: 'Main Course', slug: 'main-course', description: 'Curries, gravies and signatures', icon: 'Utensils', displayOrder: 2, defaultStationId: station.id, isActive: true });
      catBreads = await MenuCategory.create({ id: 'cat_' + restaurantId + '_3', restaurantId, name: 'Breads & Rotis', slug: 'breads', description: 'Fresh tandoori breads', icon: 'Disc', displayOrder: 3, defaultStationId: station.id, isActive: true });
      catDrinks = await MenuCategory.create({ id: 'cat_' + restaurantId + '_4', restaurantId, name: 'Beverages', slug: 'beverages', description: 'Coolers & sodas', icon: 'Coffee', displayOrder: 4, defaultStationId: station.id, isActive: true });
      catDesserts = await MenuCategory.create({ id: 'cat_' + restaurantId + '_5', restaurantId, name: 'Desserts', slug: 'desserts', description: 'Sweet delicacies', icon: 'IceCream', displayOrder: 5, defaultStationId: station.id, isActive: true });
    } else {
      catStarters = await MenuCategory.findOne({ where: { restaurantId, slug: 'starters' } });
      catMain = await MenuCategory.findOne({ where: { restaurantId, slug: 'main-course' } });
      catBreads = await MenuCategory.findOne({ where: { restaurantId, slug: 'breads' } });
      catDrinks = await MenuCategory.findOne({ where: { restaurantId, slug: 'beverages' } });
      catDesserts = await MenuCategory.findOne({ where: { restaurantId, slug: 'desserts' } });
    }

    // 4. Menu Items
    const itemCount = await MenuItem.count({ where: { restaurantId } });
    if (itemCount === 0 && catStarters) {
      const dishes = [
        { id: 'item_' + restaurantId + '_1', restaurantId, categoryId: catStarters.id, kitchenStationId: station.id, name: 'Paneer Tikka Angara', description: 'Cottage cheese marinated in royal spices & roasted in tandoor', price: 299, isVeg: true, spiceLevel: 'medium', prepTimeMinutes: 15, isBestseller: true, isRecommended: true, imageUrl: 'https://images.unsplash.com/photo-1599488615731-7e5c2823ff28?auto=format&fit=crop&w=600&q=80' },
        { id: 'item_' + restaurantId + '_2', restaurantId, categoryId: catStarters.id, kitchenStationId: station.id, name: 'Crispy Corn Salt & Pepper', description: 'Sweet corn tossed with scallions and crushed black pepper', price: 229, isVeg: true, spiceLevel: 'mild', prepTimeMinutes: 12, isBestseller: false, isRecommended: true, imageUrl: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=600&q=80' },
        { id: 'item_' + restaurantId + '_3', restaurantId, categoryId: catMain.id, kitchenStationId: station.id, name: 'Dal Makhani Special', description: 'Slow cooked black lentils with cream and white butter', price: 289, isVeg: true, spiceLevel: 'mild', prepTimeMinutes: 15, isBestseller: true, isRecommended: true, imageUrl: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=600&q=80' },
        { id: 'item_' + restaurantId + '_4', restaurantId, categoryId: catMain.id, kitchenStationId: station.id, name: 'Butter Chicken Masala', description: 'Charcoal grilled chicken in rich creamy tomato silk gravy', price: 399, isVeg: false, spiceLevel: 'mild', prepTimeMinutes: 20, isBestseller: true, isRecommended: true, imageUrl: 'https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?auto=format&fit=crop&w=600&q=80' },
        { id: 'item_' + restaurantId + '_5', restaurantId, categoryId: catBreads.id, kitchenStationId: station.id, name: 'Garlic Butter Naan', description: 'Refined flour flatbread brushed with garlic butter', price: 75, isVeg: true, spiceLevel: 'none', prepTimeMinutes: 8, isBestseller: true, isRecommended: true, imageUrl: 'https://images.unsplash.com/photo-1626074353765-517a681e40be?auto=format&fit=crop&w=600&q=80' },
        { id: 'item_' + restaurantId + '_6', restaurantId, categoryId: catDrinks.id, kitchenStationId: station.id, name: 'Fresh Mint Lime Soda', description: 'Sweet & salted sparkling soda with crushed mint', price: 99, isVeg: true, spiceLevel: 'none', prepTimeMinutes: 5, isBestseller: false, isRecommended: true, imageUrl: 'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=600&q=80' },
        { id: 'item_' + restaurantId + '_7', restaurantId, categoryId: catDesserts.id, kitchenStationId: station.id, name: 'Gulab Jamun with Rabri', description: 'Warm khoya dumplings soaked in saffron syrup with rabri', price: 139, isVeg: true, spiceLevel: 'none', prepTimeMinutes: 5, isBestseller: true, isRecommended: true, imageUrl: 'https://images.unsplash.com/photo-1541832676-9b763b0239ab?auto=format&fit=crop&w=600&q=80' }
      ];
      for (const d of dishes) {
        await MenuItem.create({ ...d, isAvailable: true });
      }
    }

    // 5. Coupons
    const couponCount = await Coupon.count({ where: { restaurantId } });
    if (couponCount === 0) {
      await Coupon.bulkCreate([
        { id: 'cpn_' + restaurantId + '_1', restaurantId, code: 'WELCOME20', discountType: 'percentage', discountValue: 20, minOrderAmount: 299, maxDiscountAmount: 150, isActive: true },
        { id: 'cpn_' + restaurantId + '_2', restaurantId, code: 'FLAT50', discountType: 'fixed', discountValue: 50, minOrderAmount: 250, isActive: true }
      ]);
    }
  } catch (err) {
    console.error('Error bootstrapping restaurant defaults:', err);
  }
};

module.exports = { bootstrapRestaurantDefaults };
