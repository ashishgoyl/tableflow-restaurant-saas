const { emitToKitchen, emitToWaiters, emitToTable, emitToRestaurant } = require('../sockets/socketHandler');

const createOrder = async (req, res, next) => {
  try {
    const {
      restaurantSlug,
      restaurantId: bodyRestId,
      tableNumber,
      tableId: bodyTableId,
      customerName,
      customerPhone,
      items,
      couponCode,
      orderNotes
    } = req.body;

    const {
      Restaurant,
      RestaurantSettings,
      Table,
      MenuItem,
      ItemAddon,
      ItemCustomization,
      Order,
      OrderItem,
      Coupon
    } = req.app.get('models');

    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ success: false, message: 'Cart is empty. Please add items to place order.' });
    }

    // Resolve restaurant
    let restaurant;
    if (restaurantSlug) {
      restaurant = await Restaurant.findOne({
        where: { slug: restaurantSlug.toLowerCase() },
        include: [{ model: RestaurantSettings, as: 'settings' }]
      });
    } else if (bodyRestId) {
      restaurant = await Restaurant.findByPk(bodyRestId, {
        include: [{ model: RestaurantSettings, as: 'settings' }]
      });
    }

    if (!restaurant) {
      return res.status(404).json({ success: false, message: 'Restaurant not found' });
    }

    if (restaurant.settings && !restaurant.settings.acceptingOrders) {
      return res.status(400).json({ success: false, message: 'Restaurant is currently not accepting new orders.' });
    }

    // Resolve table
    let table;
    if (tableNumber) {
      table = await Table.findOne({
        where: { restaurantId: restaurant.id, tableNumber, isActive: true }
      });
    } else if (bodyTableId) {
      table = await Table.findOne({
        where: { restaurantId: restaurant.id, id: bodyTableId, isActive: true }
      });
    }

    if (!table) {
      return res.status(404).json({ success: false, message: `Table ${tableNumber || bodyTableId} not found in this restaurant.` });
    }

    // Mark table occupied
    table.status = 'occupied';
    await table.save();

    // Secure price calculation from DB
    let subtotal = 0;
    const verifiedOrderItems = [];

    for (const cartItem of items) {
      const dbItem = await MenuItem.findOne({
        where: { id: cartItem.id || cartItem.menuItemId, restaurantId: restaurant.id }
      });

      if (!dbItem) {
        return res.status(400).json({ success: false, message: `Item ${cartItem.name || 'selected'} is no longer available.` });
      }

      let unitPrice = parseFloat(dbItem.price);
      let addonsTotal = 0;
      let notesParts = [];

      // Customization adjustments
      if (cartItem.selectedCustomizations && Array.isArray(cartItem.selectedCustomizations)) {
        for (const cust of cartItem.selectedCustomizations) {
          notesParts.push(`${cust.groupName || 'Choice'}: ${cust.optionName}`);
          if (cust.priceAdjustment) {
            unitPrice += parseFloat(cust.priceAdjustment);
          }
        }
      }

      // Addons
      if (cartItem.selectedAddons && Array.isArray(cartItem.selectedAddons)) {
        for (const add of cartItem.selectedAddons) {
          notesParts.push(`Addon: ${add.name}`);
          addonsTotal += parseFloat(add.price || 0);
        }
      }

      if (cartItem.specialInstructions) {
        notesParts.push(`Note: ${cartItem.specialInstructions}`);
      }

      const itemTotal = (unitPrice + addonsTotal) * parseInt(cartItem.quantity || 1);
      subtotal += itemTotal;

      verifiedOrderItems.push({
        id: 'oi_' + Math.random().toString(36).substr(2, 9),
        menuItemId: dbItem.id,
        kitchenStationId: dbItem.kitchenStationId,
        itemName: dbItem.name,
        quantity: parseInt(cartItem.quantity || 1),
        unitPrice,
        addonsTotal,
        customizationNotes: notesParts.join(' | ') || null,
        totalPrice: itemTotal,
        status: 'pending'
      });
    }

    // Handle coupon discount
    let discountAmount = 0;
    let appliedCouponCode = null;
    if (couponCode) {
      const coupon = await Coupon.findOne({
        where: { restaurantId: restaurant.id, code: couponCode.toUpperCase().trim(), isActive: true }
      });

      if (coupon && subtotal >= parseFloat(coupon.minOrderAmount || 0)) {
        const notExpired = !coupon.expiresAt || new Date(coupon.expiresAt) > new Date();
        const withinLimit = !coupon.usageLimit || (coupon.usedCount || 0) < coupon.usageLimit;
        if (notExpired && withinLimit) {
          if (coupon.discountType === 'percentage') {
            discountAmount = (subtotal * parseFloat(coupon.discountValue)) / 100;
            if (coupon.maxDiscountAmount && discountAmount > parseFloat(coupon.maxDiscountAmount)) {
              discountAmount = parseFloat(coupon.maxDiscountAmount);
            }
          } else {
            discountAmount = parseFloat(coupon.discountValue);
          }
          if (discountAmount > subtotal) discountAmount = subtotal;
          discountAmount = Math.round(discountAmount * 100) / 100;
          appliedCouponCode = coupon.code;
          coupon.usedCount = (coupon.usedCount || 0) + 1;
          await coupon.save();
        }
      }
    }

    // Taxes & Service Charge
    const taxableAmount = Math.max(0, subtotal - discountAmount);
    const taxRate = parseFloat(restaurant.taxRate || 5.00);
    const taxAmount = (taxableAmount * taxRate) / 100;

    const serviceChargeRate = parseFloat(restaurant.serviceChargeRate || 0.00);
    const serviceCharge = (taxableAmount * serviceChargeRate) / 100;

    const totalAmount = Math.round((taxableAmount + taxAmount + serviceCharge) * 100) / 100;

    // Generate readable order number
    const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    const randSuffix = Math.floor(100 + Math.random() * 900);
    const orderNumber = `ORD-${dateStr}-${randSuffix}`;

    const orderId = 'ord_' + Date.now();
    const order = await Order.create({
      id: orderId,
      orderNumber,
      restaurantId: restaurant.id,
      tableId: table.id,
      customerName: customerName || 'Guest Customer',
      customerPhone: customerPhone || null,
      status: restaurant.settings && restaurant.settings.autoAcceptOrders ? 'preparing' : 'pending',
      subtotal,
      taxAmount,
      serviceCharge,
      discountAmount,
      totalAmount,
      couponCode: appliedCouponCode,
      orderNotes: orderNotes || null
    });

    for (const item of verifiedOrderItems) {
      await OrderItem.create({
        ...item,
        orderId: order.id
      });
    }

    const createdOrder = await Order.findByPk(order.id, {
      include: [
        { model: OrderItem, as: 'items' },
        { model: Table, as: 'table', attributes: ['id', 'tableNumber', 'section'] }
      ]
    });

    // Real-time broadcasts!
    emitToKitchen(restaurant.id, 'order:new', createdOrder);
    emitToWaiters(restaurant.id, 'order:new', createdOrder);
    emitToRestaurant(restaurant.id, 'order:new', createdOrder);
    emitToTable(restaurant.id, table.tableNumber, 'order:status_update', {
      orderId: order.id,
      orderNumber: order.orderNumber,
      status: order.status
    });

    res.status(201).json({
      success: true,
      message: 'Order placed successfully!',
      order: createdOrder
    });
  } catch (err) {
    next(err);
  }
};

const getTableOrders = async (req, res, next) => {
  try {
    const { restaurantSlug, restaurantId: qRestId, tableNumber, tableId: qTableId } = req.query;
    const { Restaurant, Table, Order, OrderItem } = req.app.get('models');

    let restaurant = null;
    if (qRestId) {
      restaurant = await Restaurant.findByPk(qRestId);
    } else if (restaurantSlug) {
      restaurant = await Restaurant.findOne({ where: { slug: restaurantSlug.toLowerCase() } });
    }

    if (!restaurant) {
      return res.status(404).json({ success: false, message: 'Restaurant not found' });
    }

    let table = null;
    if (qTableId) {
      table = await Table.findOne({ where: { id: qTableId, restaurantId: restaurant.id } });
    } else if (tableNumber) {
      table = await Table.findOne({ where: { tableNumber, restaurantId: restaurant.id } });
    }

    if (!table) {
      return res.json({ success: true, restaurantName: restaurant.name, tableNumber: tableNumber || '', orders: [] });
    }

    const orders = await Order.findAll({
      where: { restaurantId: restaurant.id, tableId: table.id },
      order: [['createdAt', 'DESC']],
      limit: 30,
      include: [
        { model: OrderItem, as: 'items' },
        { model: Table, as: 'table', attributes: ['id', 'tableNumber', 'section'] }
      ]
    });

    res.json({
      success: true,
      restaurantName: restaurant.name,
      tableNumber: table.tableNumber,
      orders
    });
  } catch (err) {
    next(err);
  }
};

const getOrderById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { Order, OrderItem, Table, Restaurant, KitchenStation } = req.app.get('models');

    const order = await Order.findByPk(id, {
      include: [
        { 
          model: OrderItem, 
          as: 'items',
          include: [{ model: KitchenStation, as: 'kitchenStation', attributes: ['name', 'displayColor'] }]
        },
        { model: Table, as: 'table', attributes: ['id', 'tableNumber', 'section'] },
        { model: Restaurant, as: 'restaurant', attributes: ['id', 'name', 'slug', 'phone', 'currency', 'taxRate'] }
      ]
    });

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    res.json({ success: true, order });
  } catch (err) {
    next(err);
  }
};

const getOrders = async (req, res, next) => {
  try {
    const restaurantId = req.tenantId || req.user?.restaurantId || req.headers['x-tenant-id'] || req.query.restaurantId;
    const { status, tableId, date, scope } = req.query;
    const { Order, OrderItem, Table } = req.app.get('models');

    const whereClause = { restaurantId };
    if (status) {
      whereClause.status = status;
    } else if (scope === 'live') {
      whereClause.status = ['pending', 'accepted', 'preparing', 'ready', 'served'];
    } else if (scope === 'past') {
      whereClause.status = ['completed', 'cancelled'];
    }
    if (tableId) {
      whereClause.tableId = tableId;
    }

    const orders = await Order.findAll({
      where: whereClause,
      order: [['createdAt', 'DESC']],
      include: [
        { model: OrderItem, as: 'items' },
        { model: Table, as: 'table', attributes: ['id', 'tableNumber', 'section'] }
      ]
    });

    res.json({ success: true, orders });
  } catch (err) {
    next(err);
  }
};

const updateOrderStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status, cancellationReason } = req.body;
    const { Order, Table, OrderItem } = req.app.get('models');

    const order = await Order.findByPk(id, {
      include: [
        { model: Table, as: 'table' },
        { model: OrderItem, as: 'items' }
      ]
    });

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    const validStatuses = ['pending', 'accepted', 'preparing', 'ready', 'served', 'completed', 'cancelled'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid order status' });
    }

    order.status = status;
    if (status === 'cancelled' && cancellationReason) {
      order.cancellationReason = cancellationReason;
    }

    // If order items were pending, match items status
    if (status === 'preparing') {
      await OrderItem.update({ status: 'preparing' }, { where: { orderId: id, status: 'pending' } });
    } else if (status === 'ready') {
      await OrderItem.update({ status: 'ready' }, { where: { orderId: id } });
    } else if (status === 'served') {
      await OrderItem.update({ status: 'served' }, { where: { orderId: id } });
    } else if (status === 'completed') {
      await OrderItem.update({ status: 'served' }, { where: { orderId: id } });
      if (order.tableId) {
        const remainingActive = await Order.count({
          where: {
            tableId: order.tableId,
            status: ['pending', 'accepted', 'preparing', 'ready', 'served']
          }
        });
        if (remainingActive <= 1 && order.table) {
          order.table.status = 'available';
          await order.table.save();
        }
      }
    }

    await order.save();

    // Broadcast status change
    emitToTable(order.restaurantId, order.table ? order.table.tableNumber : null, 'order:status_update', {
      orderId: order.id,
      orderNumber: order.orderNumber,
      status: order.status
    });

    emitToKitchen(order.restaurantId, 'order:status_update', { orderId: order.id, status: order.status });
    emitToWaiters(order.restaurantId, 'order:status_update', { orderId: order.id, status: order.status });
    emitToRestaurant(order.restaurantId, 'order:status_update', { orderId: order.id, status: order.status });

    res.json({ success: true, message: `Order status updated to ${status}`, order });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  createOrder,
  getTableOrders,
  getOrderById,
  getOrders,
  updateOrderStatus
};
