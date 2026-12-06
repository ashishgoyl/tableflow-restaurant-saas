// Multi-tenant isolation guard middleware
const tenantGuard = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ success: false, message: 'Authentication required' });
  }

  // Super Admin can access any tenant, or can specify target tenant in query/headers
  if (req.user.role === 'super_admin') {
    req.tenantId = req.headers['x-tenant-id'] || req.query.restaurantId || req.params.restaurantId || req.body.restaurantId || req.user.restaurantId;
    return next();
  }

  // Regular tenant users (Owner, Manager, Waiter, Kitchen, Cashier, Customer)
  if (!req.user.restaurantId) {
    return res.status(403).json({ success: false, message: 'User is not assigned to any restaurant organization.' });
  }

  // If a param or body specified another restaurant ID, prevent cross-tenant breach!
  const targetId = req.params.restaurantId || req.body.restaurantId;
  if (targetId && targetId !== req.user.restaurantId) {
    return res.status(403).json({ 
      success: false, 
      message: 'Access denied: You cannot access or modify records of another restaurant.' 
    });
  }

  req.tenantId = req.user.restaurantId;
  next();
};

module.exports = { tenantGuard };
