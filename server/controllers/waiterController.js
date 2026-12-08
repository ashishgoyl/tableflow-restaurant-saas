const { emitToWaiters, emitToRestaurant, emitToTable } = require('../sockets/socketHandler');

const createWaiterRequest = async (req, res, next) => {
  try {
    const { restaurantSlug, restaurantId: bodyRestId, tableNumber, tableId: bodyTableId, requestType, notes } = req.body;
    const { Restaurant, Table, WaiterRequest } = req.app.get('models');

    let restaurant;
    if (restaurantSlug) {
      restaurant = await Restaurant.findOne({ where: { slug: restaurantSlug.toLowerCase() } });
    } else if (bodyRestId) {
      restaurant = await Restaurant.findByPk(bodyRestId);
    }

    if (!restaurant) {
      return res.status(404).json({ success: false, message: 'Restaurant not found' });
    }

    let table;
    if (bodyTableId) {
      table = await Table.findByPk(bodyTableId);
    }
    if (!table && tableNumber) {
      const cleanNum = String(tableNumber).trim().toLowerCase();
      const allTables = await Table.findAll({ where: { restaurantId: restaurant.id, isActive: true } });
      table = allTables.find(t => String(t.tableNumber).trim().toLowerCase() === cleanNum) || allTables[0];
    }
    if (!table) {
      table = await Table.findOne({ where: { restaurantId: restaurant.id, isActive: true } });
    }

    if (!table) {
      return res.status(404).json({ success: false, message: 'No active tables found for this restaurant' });
    }

    const request = await WaiterRequest.create({
      id: 'wr_' + Date.now(),
      restaurantId: restaurant.id,
      tableId: table.id,
      requestType: requestType || 'assistance',
      notes: notes || null,
      status: 'pending'
    });

    const fullRequest = await WaiterRequest.findByPk(request.id, {
      include: [{ model: Table, as: 'table', attributes: ['id', 'tableNumber', 'section'] }]
    });

    // Real-time waiter dispatch with alert to both waiter floor terminals & restaurant admin
    emitToWaiters(restaurant.id, 'waiter:call_new', fullRequest);
    emitToWaiters(restaurant.id, 'waiter:new_request', fullRequest);
    emitToRestaurant(restaurant.id, 'waiter:call_new', fullRequest);
    emitToRestaurant(restaurant.id, 'waiter:new_request', fullRequest);

    res.status(201).json({
      success: true,
      message: 'Waiter has been notified and is on the way!',
      request: fullRequest
    });
  } catch (err) {
    next(err);
  }
};

const getWaiterRequests = async (req, res, next) => {
  try {
    const restaurantId = req.tenantId || req.user?.restaurantId || req.headers['x-tenant-id'] || req.query.restaurantId;
    const { WaiterRequest, Table, User } = req.app.get('models');

    const where = {};
    if (restaurantId) {
      where.restaurantId = restaurantId;
    }
    if (req.query.status) {
      where.status = req.query.status.split(',');
    } else {
      where.status = ['pending', 'accepted', 'completed'];
    }

    const requests = await WaiterRequest.findAll({
      where,
      order: [['createdAt', 'DESC']],
      include: [
        { model: Table, as: 'table', attributes: ['id', 'tableNumber', 'section'] },
        { model: User, as: 'assignedWaiter', attributes: ['id', 'name'] }
      ]
    });

    res.json({ success: true, requests });
  } catch (err) {
    next(err);
  }
};

const updateRequestStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    const { WaiterRequest, Table } = req.app.get('models');

    const request = await WaiterRequest.findByPk(id, {
      include: [{ model: Table, as: 'table' }]
    });

    if (!request) {
      return res.status(404).json({ success: false, message: 'Request not found' });
    }

    request.status = status;
    if (status === 'completed' || status === 'dismissed') {
      request.completedAt = new Date();
    }
    if (req.user && req.user.id) {
      request.assignedWaiterId = req.user.id;
    }
    await request.save();

    emitToWaiters(request.restaurantId, 'waiter:call_updated', request);
    emitToRestaurant(request.restaurantId, 'waiter:call_updated', request);
    emitToTable(request.restaurantId, request.table ? request.table.tableNumber : null, 'waiter:call_status', {
      requestId: request.id,
      status: request.status
    });

    res.json({ success: true, message: `Request marked as ${status}`, request });
  } catch (err) {
    next(err);
  }
};

const getWaiterOverview = async (req, res, next) => {
  try {
    const restaurantId = req.tenantId || req.query.restaurantId;
    const { Table, Order, WaiterRequest } = req.app.get('models');

    const tables = await Table.findAll({
      where: { restaurantId, isActive: true },
      order: [['tableNumber', 'ASC']],
      include: [
        {
          model: Order,
          as: 'orders',
          where: { status: ['pending', 'accepted', 'preparing', 'ready', 'served'] },
          required: false
        },
        {
          model: WaiterRequest,
          as: 'waiterRequests',
          where: { status: ['pending', 'accepted'] },
          required: false
        }
      ]
    });

    res.json({ success: true, tables });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  createWaiterRequest,
  getWaiterRequests,
  updateRequestStatus,
  getWaiterOverview
};
