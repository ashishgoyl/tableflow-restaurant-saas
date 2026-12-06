const QRCode = require('qrcode');

const getTables = async (req, res, next) => {
  try {
    const { Table, QrCode, Order, User, Restaurant } = req.app.get('models');
    let restaurantId = req.tenantId || req.user?.restaurantId || req.headers['x-tenant-id'] || req.query.restaurantId;

    if (!restaurantId && req.query.restaurantSlug) {
      const r = await Restaurant.findOne({ where: { slug: req.query.restaurantSlug.toLowerCase() } });
      if (r) restaurantId = r.id;
    }

    if (!restaurantId) {
      return res.status(400).json({ success: false, message: 'Restaurant identifier is required' });
    }

    const restaurant = await Restaurant.findByPk(restaurantId);
    const tables = await Table.findAll({
      where: { restaurantId, isActive: true },
      order: [['tableNumber', 'ASC']],
      include: [
        { model: QrCode, as: 'qrCode' },
        { 
          model: Order, 
          as: 'orders',
          where: { status: ['pending', 'accepted', 'preparing', 'ready', 'served'] },
          required: false,
          attributes: ['id', 'orderNumber', 'status', 'totalAmount', 'createdAt']
        },
        {
          model: User,
          as: 'assignedWaiter',
          attributes: ['id', 'name', 'phone']
        }
      ]
    });

    res.json({ success: true, restaurantSlug: restaurant ? restaurant.slug : 'zaika', tables });
  } catch (err) {
    next(err);
  }
};

const createTable = async (req, res, next) => {
  try {
    const { tableNumber, capacity, section, posX, posY } = req.body;
    const { Table, QrCode, Restaurant } = req.app.get('models');

    const restaurantId = req.tenantId || req.user?.restaurantId || req.body.restaurantId;
    if (!restaurantId) {
      return res.status(400).json({ success: false, message: 'Restaurant ID is required' });
    }

    if (!tableNumber) {
      return res.status(400).json({ success: false, message: 'Table number is required' });
    }

    const restaurant = await Restaurant.findByPk(restaurantId);
    const existing = await Table.findOne({
      where: { restaurantId, tableNumber, isActive: true }
    });
    if (existing) {
      return res.status(400).json({ success: false, message: `Table ${tableNumber} already exists in your restaurant.` });
    }

    const tableId = 'tbl_' + Date.now();
    const table = await Table.create({
      id: tableId,
      restaurantId,
      tableNumber,
      capacity: capacity ? parseInt(capacity) : 4,
      section: section || 'Main Dining',
      posX: posX !== undefined ? parseInt(posX) : 100,
      posY: posY !== undefined ? parseInt(posY) : 100,
      status: 'available',
      isActive: true
    });

    // Generate QR Code data
    const host = req.headers?.['x-forwarded-host'] || (req.get ? req.get('host') : null) || req.headers?.host || 'localhost:5001';
    const protocol = (req.headers?.['x-forwarded-proto'] || req.protocol || 'http').split(',')[0].trim();
    const envClientUrl = process.env.CLIENT_URL && !process.env.CLIENT_URL.includes('localhost') ? process.env.CLIENT_URL : null;
    const clientUrl = envClientUrl || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : `${protocol}://${host}`);
    const slug = restaurant ? restaurant.slug : 'honey-paji';
    const targetUrl = `/restaurant/${slug}/menu?table=${tableNumber}`;
    const fullTargetUrl = `${clientUrl}${targetUrl}`;
    const qrDataUrl = await QRCode.toDataURL(fullTargetUrl, {
      width: 400,
      margin: 2,
      color: { dark: '#090909', light: '#FFFFFF' }
    });

    const qr = await QrCode.create({
      id: 'qr_' + tableId,
      restaurantId,
      tableId,
      qrCodeData: qrDataUrl,
      targetUrl
    });

    res.status(201).json({
      success: true,
      message: 'Table created successfully',
      table: {
        ...table.toJSON(),
        qrCode: qr
      }
    });
  } catch (err) {
    next(err);
  }
};

const updateTable = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { Table } = req.app.get('models');
    const restaurantId = req.tenantId || req.user?.restaurantId;
    const table = await Table.findOne({ where: { id, restaurantId } });

    if (!table) {
      return res.status(404).json({ success: false, message: 'Table not found' });
    }

    await table.update(req.body);
    res.json({ success: true, message: 'Table updated successfully', table });
  } catch (err) {
    next(err);
  }
};

const updateTableStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    const { Table } = req.app.get('models');
    const restaurantId = req.tenantId || req.user?.restaurantId;
    const table = await Table.findOne({ where: { id, restaurantId } });

    if (!table) {
      return res.status(404).json({ success: false, message: 'Table not found' });
    }

    table.status = status;
    await table.save();

    res.json({ success: true, message: `Table status updated to ${status}`, table });
  } catch (err) {
    next(err);
  }
};

const updateFloorPosition = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { posX, posY } = req.body;
    const { Table } = req.app.get('models');
    const restaurantId = req.tenantId || req.user?.restaurantId;
    const table = await Table.findOne({ where: { id, restaurantId } });
    if (!table) {
      return res.status(404).json({ success: false, message: 'Table not found' });
    }

    table.posX = posX;
    table.posY = posY;
    await table.save();

    res.json({ success: true, table });
  } catch (err) {
    next(err);
  }
};

const deleteTable = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { Table } = req.app.get('models');
    const restaurantId = req.tenantId || req.user?.restaurantId;
    const table = await Table.findOne({ where: { id, restaurantId } });

    if (!table) {
      return res.status(404).json({ success: false, message: 'Table not found' });
    }

    table.isActive = false;
    await table.save();

    res.json({ success: true, message: 'Table deleted successfully' });
  } catch (err) {
    next(err);
  }
};

const getTableQr = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { Table, QrCode, Restaurant } = req.app.get('models');
    const table = await Table.findByPk(id, {
      include: [
        { model: QrCode, as: 'qrCode' },
        { model: Restaurant, as: 'restaurant' }
      ]
    });

    if (!table) {
      return res.status(404).json({ success: false, message: 'Table not found' });
    }

    const host = req.headers?.['x-forwarded-host'] || req.get('host');
    const protocol = (req.headers?.['x-forwarded-proto'] || req.protocol || 'http').split(',')[0].trim();
    const envClientUrl = process.env.CLIENT_URL && !process.env.CLIENT_URL.includes('localhost') ? process.env.CLIENT_URL : null;
    const clientUrl = envClientUrl || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : `${protocol}://${host}`);
    const fullTargetUrl = `${clientUrl}/restaurant/${table.restaurant.slug}/menu?table=${table.tableNumber}`;

    const qrDataUrl = await QRCode.toDataURL(fullTargetUrl, {
      width: 400,
      margin: 2,
      color: {
        dark: '#090909',
        light: '#FFFFFF'
      }
    });

    res.json({
      success: true,
      tableNumber: table.tableNumber,
      restaurantName: table.restaurant.name,
      targetUrl: fullTargetUrl,
      qrDataUrl
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getTables,
  createTable,
  updateTable,
  updateTableStatus,
  updateFloorPosition,
  deleteTable,
  getTableQr
};
