const { Op } = require('sequelize');

const getMenu = async (req, res, next) => {
  try {
    let restaurantId = req.tenantId || req.user?.restaurantId || req.headers['x-tenant-id'] || req.query.restaurantId;
    const { MenuCategory, MenuItem, Allergen, ItemAddon, ItemCustomization, ItemIngredient, KitchenStation, Restaurant } = req.app.get('models');

    if (!restaurantId && req.query.restaurantSlug) {
      const r = await Restaurant.findOne({ where: { slug: req.query.restaurantSlug.toLowerCase() } });
      if (r) restaurantId = r.id;
    }

    if (!restaurantId && req.user?.role === 'super_admin') {
      const r = await Restaurant.findOne();
      if (r) restaurantId = r.id;
    }

    if (!restaurantId) {
      return res.status(400).json({ success: false, message: 'Restaurant ID required' });
    }

    const categories = await MenuCategory.findAll({
      where: { restaurantId, isActive: true },
      order: [['displayOrder', 'ASC']],
      include: [
        {
          model: MenuItem,
          as: 'items',
          include: [
            { model: Allergen, as: 'allergens', through: { attributes: [] } },
            { model: ItemAddon, as: 'addons' },
            { model: ItemCustomization, as: 'customizations' },
            { model: ItemIngredient, as: 'ingredients' },
            { model: KitchenStation, as: 'kitchenStation', attributes: ['id', 'name', 'displayColor'] }
          ]
        }
      ]
    });

    res.json({ success: true, categories });
  } catch (err) {
    next(err);
  }
};

const getItemDetails = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { MenuItem, Allergen, ItemAddon, ItemCustomization, ItemIngredient, KitchenStation } = req.app.get('models');

    const item = await MenuItem.findByPk(id, {
      include: [
        { model: Allergen, as: 'allergens', through: { attributes: [] } },
        { model: ItemAddon, as: 'addons' },
        { model: ItemCustomization, as: 'customizations' },
        { model: ItemIngredient, as: 'ingredients' },
        { model: KitchenStation, as: 'kitchenStation' }
      ]
    });

    if (!item) {
      return res.status(404).json({ success: false, message: 'Menu item not found' });
    }

    res.json({ success: true, item });
  } catch (err) {
    next(err);
  }
};

const createItem = async (req, res, next) => {
  try {
    const {
      categoryId,
      kitchenStationId,
      name,
      description,
      price,
      imageUrl,
      isVeg,
      spiceLevel,
      prepTimeMinutes,
      calories,
      isBestseller,
      isRecommended,
      addons,
      customizations,
      ingredients,
      allergenIds
    } = req.body;

    const { MenuItem, ItemAddon, ItemCustomization, ItemIngredient, ItemAllergen } = req.app.get('models');

    if (!name || !price || !categoryId) {
      return res.status(400).json({ success: false, message: 'Name, price, and category are required.' });
    }

    const itemId = 'item_' + Date.now();
    const item = await MenuItem.create({
      id: itemId,
      restaurantId: req.tenantId,
      categoryId,
      kitchenStationId: kitchenStationId || null,
      name,
      description,
      price: parseFloat(price),
      imageUrl,
      isVeg: isVeg !== undefined ? isVeg : true,
      spiceLevel: spiceLevel || 'medium',
      prepTimeMinutes: prepTimeMinutes ? parseInt(prepTimeMinutes) : 15,
      calories: calories ? parseInt(calories) : null,
      isBestseller: !!isBestseller,
      isRecommended: !!isRecommended,
      isAvailable: true
    });

    if (addons && Array.isArray(addons)) {
      for (const addon of addons) {
        if (addon.name) {
          await ItemAddon.create({
            id: 'addon_' + Math.random().toString(36).substr(2, 9),
            menuItemId: itemId,
            name: addon.name,
            price: parseFloat(addon.price || 0),
            isAvailable: true
          });
        }
      }
    }

    if (customizations && Array.isArray(customizations)) {
      for (const cust of customizations) {
        if (cust.groupName && cust.optionName) {
          await ItemCustomization.create({
            id: 'cust_' + Math.random().toString(36).substr(2, 9),
            menuItemId: itemId,
            groupName: cust.groupName,
            optionName: cust.optionName,
            priceAdjustment: parseFloat(cust.priceAdjustment || 0),
            isDefault: !!cust.isDefault
          });
        }
      }
    }

    if (ingredients && Array.isArray(ingredients)) {
      for (const ing of ingredients) {
        if (typeof ing === 'string' && ing.trim()) {
          await ItemIngredient.create({
            id: 'ing_' + Math.random().toString(36).substr(2, 9),
            menuItemId: itemId,
            ingredientName: ing.trim()
          });
        }
      }
    }

    if (allergenIds && Array.isArray(allergenIds)) {
      for (const algId of allergenIds) {
        await ItemAllergen.create({
          id: 'ia_' + Math.random().toString(36).substr(2, 9),
          menuItemId: itemId,
          allergenId: algId
        });
      }
    }

    res.status(201).json({ success: true, message: 'Menu item created successfully', item });
  } catch (err) {
    next(err);
  }
};

const updateItem = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { MenuItem, ItemAddon, ItemCustomization, ItemIngredient, ItemAllergen } = req.app.get('models');

    const item = await MenuItem.findOne({ where: { id, restaurantId: req.tenantId } });
    if (!item) {
      return res.status(404).json({ success: false, message: 'Item not found in this restaurant.' });
    }

    const {
      categoryId,
      kitchenStationId,
      name,
      description,
      price,
      imageUrl,
      isVeg,
      spiceLevel,
      prepTimeMinutes,
      calories,
      isBestseller,
      isRecommended,
      isAvailable,
      addons,
      customizations,
      ingredients,
      allergenIds
    } = req.body;

    await item.update({
      categoryId: categoryId || item.categoryId,
      kitchenStationId: kitchenStationId !== undefined ? kitchenStationId : item.kitchenStationId,
      name: name ?? item.name,
      description: description ?? item.description,
      price: price !== undefined ? parseFloat(price) : item.price,
      imageUrl: imageUrl ?? item.imageUrl,
      isVeg: isVeg !== undefined ? isVeg : item.isVeg,
      spiceLevel: spiceLevel ?? item.spiceLevel,
      prepTimeMinutes: prepTimeMinutes !== undefined ? parseInt(prepTimeMinutes) : item.prepTimeMinutes,
      calories: calories !== undefined ? parseInt(calories) : item.calories,
      isBestseller: isBestseller !== undefined ? isBestseller : item.isBestseller,
      isRecommended: isRecommended !== undefined ? isRecommended : item.isRecommended,
      isAvailable: isAvailable !== undefined ? isAvailable : item.isAvailable
    });

    if (addons && Array.isArray(addons)) {
      await ItemAddon.destroy({ where: { menuItemId: id } });
      for (const addon of addons) {
        if (addon.name) {
          await ItemAddon.create({
            id: 'addon_' + Math.random().toString(36).substr(2, 9),
            menuItemId: id,
            name: addon.name,
            price: parseFloat(addon.price || 0),
            isAvailable: true
          });
        }
      }
    }

    if (customizations && Array.isArray(customizations)) {
      await ItemCustomization.destroy({ where: { menuItemId: id } });
      for (const cust of customizations) {
        if (cust.groupName && cust.optionName) {
          await ItemCustomization.create({
            id: 'cust_' + Math.random().toString(36).substr(2, 9),
            menuItemId: id,
            groupName: cust.groupName,
            optionName: cust.optionName,
            priceAdjustment: parseFloat(cust.priceAdjustment || 0),
            isDefault: !!cust.isDefault
          });
        }
      }
    }

    if (ingredients && Array.isArray(ingredients)) {
      await ItemIngredient.destroy({ where: { menuItemId: id } });
      for (const ing of ingredients) {
        if (typeof ing === 'string' && ing.trim()) {
          await ItemIngredient.create({
            id: 'ing_' + Math.random().toString(36).substr(2, 9),
            menuItemId: id,
            ingredientName: ing.trim()
          });
        }
      }
    }

    if (allergenIds && Array.isArray(allergenIds)) {
      await ItemAllergen.destroy({ where: { menuItemId: id } });
      for (const algId of allergenIds) {
        await ItemAllergen.create({
          id: 'ia_' + Math.random().toString(36).substr(2, 9),
          menuItemId: id,
          allergenId: algId
        });
      }
    }

    res.json({ success: true, message: 'Menu item updated successfully', item });
  } catch (err) {
    next(err);
  }
};

const toggleAvailability = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { MenuItem } = req.app.get('models');
    const item = await MenuItem.findOne({ where: { id, restaurantId: req.tenantId } });

    if (!item) {
      return res.status(404).json({ success: false, message: 'Menu item not found' });
    }

    item.isAvailable = !item.isAvailable;
    await item.save();

    res.json({ success: true, isAvailable: item.isAvailable, message: `Item is now ${item.isAvailable ? 'available' : 'unavailable'}` });
  } catch (err) {
    next(err);
  }
};

const deleteItem = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { MenuItem } = req.app.get('models');
    const deleted = await MenuItem.destroy({ where: { id, restaurantId: req.tenantId } });

    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Item not found' });
    }

    res.json({ success: true, message: 'Menu item deleted successfully' });
  } catch (err) {
    next(err);
  }
};

const createCategory = async (req, res, next) => {
  try {
    const { name, description, icon, displayOrder, defaultStationId } = req.body;
    const { MenuCategory } = req.app.get('models');

    if (!name) {
      return res.status(400).json({ success: false, message: 'Category name is required' });
    }

    const slug = name.toLowerCase().replace(/[^a-z0-9]/g, '-');
    const cat = await MenuCategory.create({
      id: 'cat_' + Date.now(),
      restaurantId: req.tenantId,
      name,
      slug,
      description,
      icon: icon || 'Utensils',
      displayOrder: displayOrder || 0,
      defaultStationId: defaultStationId || null,
      isActive: true
    });

    res.status(201).json({ success: true, message: 'Category created', category: cat });
  } catch (err) {
    next(err);
  }
};

const updateCategory = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { MenuCategory } = req.app.get('models');
    const cat = await MenuCategory.findOne({ where: { id, restaurantId: req.tenantId } });

    if (!cat) {
      return res.status(404).json({ success: false, message: 'Category not found' });
    }

    await cat.update(req.body);
    res.json({ success: true, message: 'Category updated', category: cat });
  } catch (err) {
    next(err);
  }
};

const deleteCategory = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { MenuCategory } = req.app.get('models');
    await MenuCategory.destroy({ where: { id, restaurantId: req.tenantId } });
    res.json({ success: true, message: 'Category deleted' });
  } catch (err) {
    next(err);
  }
};

const getAllergens = async (req, res, next) => {
  try {
    const { Allergen } = req.app.get('models');
    const allergens = await Allergen.findAll();
    res.json({ success: true, allergens });
  } catch (err) {
    next(err);
  }
};

const uploadDishImage = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'Please select an image file to upload.' });
    }

    const imageUrl = `/uploads/dishes/${req.file.filename}`;
    res.json({
      success: true,
      message: 'Dish image uploaded successfully!',
      imageUrl,
      filename: req.file.filename
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getMenu,
  getItemDetails,
  createItem,
  updateItem,
  toggleAvailability,
  deleteItem,
  createCategory,
  updateCategory,
  deleteCategory,
  getAllergens,
  uploadDishImage
};
