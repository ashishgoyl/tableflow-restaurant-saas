const bcrypt = require('bcryptjs');

const getStaff = async (req, res, next) => {
  try {
    const restaurantId = req.tenantId || req.query.restaurantId;
    const { User, KitchenStation } = req.app.get('models');

    const staff = await User.findAll({
      where: {
        restaurantId,
        role: ['owner', 'manager', 'waiter', 'kitchen', 'cashier']
      },
      attributes: { exclude: ['passwordHash'] },
      order: [['role', 'ASC'], ['name', 'ASC']]
    });

    res.json({ success: true, staff });
  } catch (err) {
    next(err);
  }
};

const createStaff = async (req, res, next) => {
  try {
    const { name, email, phone, role, password } = req.body;
    const { User } = req.app.get('models');

    if (!name || !email || !role || !password) {
      return res.status(400).json({ success: false, message: 'Name, email, role, and password are required' });
    }

    const existing = await User.findOne({ where: { email: email.toLowerCase().trim() } });
    if (existing) {
      return res.status(400).json({ success: false, message: 'A user with this email already exists' });
    }

    const passwordHash = bcrypt.hashSync(password, 10);
    const user = await User.create({
      id: 'usr_' + Date.now(),
      restaurantId: req.tenantId,
      name,
      email: email.toLowerCase().trim(),
      phone: phone || null,
      passwordHash,
      role,
      isActive: true
    });

    res.status(201).json({
      success: true,
      message: 'Staff member added successfully',
      staff: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        isActive: user.isActive
      }
    });
  } catch (err) {
    next(err);
  }
};

const updateStaff = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { name, phone, role, isActive, password } = req.body;
    const { User } = req.app.get('models');

    const user = await User.findOne({ where: { id, restaurantId: req.tenantId } });
    if (!user) {
      return res.status(404).json({ success: false, message: 'Staff member not found' });
    }

    if (password) {
      user.passwordHash = bcrypt.hashSync(password, 10);
    }
    if (name) user.name = name;
    if (phone !== undefined) user.phone = phone;
    if (role) user.role = role;
    if (isActive !== undefined) user.isActive = isActive;

    await user.save();
    res.json({ success: true, message: 'Staff updated successfully', user });
  } catch (err) {
    next(err);
  }
};

const deleteStaff = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { User } = req.app.get('models');
    await User.destroy({ where: { id, restaurantId: req.tenantId } });
    res.json({ success: true, message: 'Staff member deleted' });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getStaff,
  createStaff,
  updateStaff,
  deleteStaff
};
