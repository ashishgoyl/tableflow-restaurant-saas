const jwt = require('jsonwebtoken');

const verifyToken = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ success: false, message: 'Authentication required. No token provided.' });
  }

  const token = authHeader.split(' ')[1];
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'super_secret_jwt_token_zaika_restaurant_saas_2026_key');
    req.user = decoded;
    if (decoded.restaurantId) {
      req.tenantId = decoded.restaurantId;
    }
    if (!req.tenantId && req.headers['x-tenant-id']) {
      req.tenantId = req.headers['x-tenant-id'];
    }
    next();
  } catch (err) {
    return res.status(401).json({ success: false, message: 'Invalid or expired authentication token.' });
  }
};

// Optional token verification (e.g. for guest checkout where customer might be logged in or anonymous)
const optionalToken = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.split(' ')[1];
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'super_secret_jwt_token_zaika_restaurant_saas_2026_key');
      req.user = decoded;
      if (decoded.restaurantId) {
        req.tenantId = decoded.restaurantId;
      }
    } catch (e) {
      // Ignore token failure for optional routes
    }
  }
  if (!req.tenantId && req.headers['x-tenant-id']) {
    req.tenantId = req.headers['x-tenant-id'];
  }
  next();
};

const authorizeRoles = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ success: false, message: 'Unauthorized. Please login.' });
    }
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ 
        success: false, 
        message: `Forbidden: role '${req.user.role}' does not have permission for this resource.` 
      });
    }
    next();
  };
};

module.exports = {
  verifyToken,
  optionalToken,
  authorizeRoles
};
