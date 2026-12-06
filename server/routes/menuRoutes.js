const express = require('express');
const router = express.Router();
const {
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
} = require('../controllers/menuController');
const { verifyToken, optionalToken, authorizeRoles } = require('../middleware/auth');
const { tenantGuard } = require('../middleware/tenant');
const { uploadDish } = require('../middleware/upload');

// Public / Semi-public
router.get('/', optionalToken, getMenu);
router.get('/allergens', getAllergens);
router.get('/items/:id', getItemDetails);

// Admin Upload Route
router.post('/upload-image', verifyToken, tenantGuard, authorizeRoles('owner', 'manager', 'super_admin'), uploadDish.single('image'), uploadDishImage);

// Admin Category Routes
router.post('/categories', verifyToken, tenantGuard, authorizeRoles('owner', 'manager', 'super_admin'), createCategory);
router.put('/categories/:id', verifyToken, tenantGuard, authorizeRoles('owner', 'manager', 'super_admin'), updateCategory);
router.delete('/categories/:id', verifyToken, tenantGuard, authorizeRoles('owner', 'manager', 'super_admin'), deleteCategory);

// Admin Menu Item Routes
router.post('/items', verifyToken, tenantGuard, authorizeRoles('owner', 'manager', 'super_admin'), createItem);
router.put('/items/:id', verifyToken, tenantGuard, authorizeRoles('owner', 'manager', 'super_admin'), updateItem);
router.patch('/items/:id/availability', verifyToken, tenantGuard, authorizeRoles('owner', 'manager', 'kitchen', 'super_admin'), toggleAvailability);
router.delete('/items/:id', verifyToken, tenantGuard, authorizeRoles('owner', 'manager', 'super_admin'), deleteItem);

module.exports = router;
