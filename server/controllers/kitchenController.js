const { emitToWaiters, emitToTable, emitToKitchen } = require('../sockets/socketHandler');

const getKitchenOrders = async (req, res, next) => {
  try {
    const restaurantId = req.tenantId || req.query.restaurantId;
    const { stationId } = req.query;
    const { Order, OrderItem, Table, KitchenStation, MenuItem, Allergen } = req.app.get('models');

    const itemWhere = {};
    if (stationId && stationId !== 'all') {
      itemWhere.kitchenStationId = stationId;
    }

    const orders = await Order.findAll({
      where: {
        restaurantId,
        status: ['pending', 'accepted', 'preparing', 'ready']
      },
      order: [['createdAt', 'ASC']],
      include: [
        {
          model: OrderItem,
          as: 'items',
          where: Object.keys(itemWhere).length ? itemWhere : undefined,
          required: Object.keys(itemWhere).length > 0,
          include: [
            { model: KitchenStation, as: 'kitchenStation' },
            {
              model: MenuItem,
              as: 'menuItem',
              include: [{ model: Allergen, as: 'allergens', through: { attributes: [] } }]
            }
          ]
        },
        { model: Table, as: 'table', attributes: ['id', 'tableNumber', 'section'] }
      ]
    });

    res.json({ success: true, orders });
  } catch (err) {
    next(err);
  }
};

const updateItemStatus = async (req, res, next) => {
  try {
    const { itemId } = req.params;
    const { status } = req.body;
    const { OrderItem, Order, Table } = req.app.get('models');

    const item = await OrderItem.findByPk(itemId, {
      include: [{ model: Order, as: 'order', include: [{ model: Table, as: 'table' }] }]
    });

    if (!item) {
      return res.status(404).json({ success: false, message: 'Order item not found' });
    }

    item.status = status;
    await item.save();

    // Check if all items in this order are now ready
    const orderItems = await OrderItem.findAll({ where: { orderId: item.orderId } });
    const allReady = orderItems.every(i => i.status === 'ready' || i.status === 'served');

    if (allReady && item.order.status !== 'ready' && item.order.status !== 'served') {
      item.order.status = 'ready';
      await item.order.save();

      emitToWaiters(item.order.restaurantId, 'order:ready_to_serve', {
        orderId: item.order.id,
        orderNumber: item.order.orderNumber,
        tableNumber: item.order.table ? item.order.table.tableNumber : 'Table'
      });
      emitToTable(item.order.restaurantId, item.order.table ? item.order.table.tableNumber : null, 'order:status_update', {
        orderId: item.order.id,
        orderNumber: item.order.orderNumber,
        status: 'ready'
      });
    }

    emitToKitchen(item.order.restaurantId, 'kitchen:item_updated', {
      orderId: item.orderId,
      itemId: item.id,
      status: item.status
    });

    res.json({ success: true, message: 'Item status updated', item, allReady });
  } catch (err) {
    next(err);
  }
};

const getStations = async (req, res, next) => {
  try {
    const restaurantId = req.tenantId || req.user?.restaurantId || req.headers['x-tenant-id'] || req.query.restaurantId;
    const { KitchenStation } = req.app.get('models');

    const stations = await KitchenStation.findAll({
      where: { restaurantId, isActive: true },
      order: [['name', 'ASC']]
    });

    res.json({ success: true, stations });
  } catch (err) {
    next(err);
  }
};

const createStation = async (req, res, next) => {
  try {
    const { name, description, displayColor } = req.body;
    const { KitchenStation } = req.app.get('models');

    if (!name) {
      return res.status(400).json({ success: false, message: 'Station name is required' });
    }

    const slug = name.toLowerCase().replace(/[^a-z0-9]/g, '-');
    const station = await KitchenStation.create({
      id: 'ks_' + Date.now(),
      restaurantId: req.tenantId,
      name,
      slug,
      description,
      displayColor: displayColor || '#FF642D',
      isActive: true
    });

    res.status(201).json({ success: true, station });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getKitchenOrders,
  updateItemStatus,
  getStations,
  createStation
};
