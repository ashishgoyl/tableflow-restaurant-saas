const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
require('dotenv').config({ path: path.join(__dirname, '../.env') });

const { initDatabase } = require('../config/db');
const defineModels = require('../models');
const { seedDatabaseIfEmpty } = require('../utils/seedData');
const { setupSocketIO } = require('../sockets/socketHandler');
const { errorHandler } = require('../middleware/errorHandler');

// Route imports
const authRoutes = require('../routes/authRoutes');
const restaurantRoutes = require('../routes/restaurantRoutes');
const menuRoutes = require('../routes/menuRoutes');
const tableRoutes = require('../routes/tableRoutes');
const orderRoutes = require('../routes/orderRoutes');
const kitchenRoutes = require('../routes/kitchenRoutes');
const waiterRoutes = require('../routes/waiterRoutes');
const paymentRoutes = require('../routes/paymentRoutes');
const reviewRoutes = require('../routes/reviewRoutes');
const couponRoutes = require('../routes/couponRoutes');
const gameRoutes = require('../routes/gameRoutes');
const analyticsRoutes = require('../routes/analyticsRoutes');
const staffRoutes = require('../routes/staffRoutes');
const superAdminRoutes = require('../routes/superAdminRoutes');

const app = express();
const server = http.createServer(app);

// Socket.IO configuration with CORS (active in non-serverless environments)
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE']
  }
});
setupSocketIO(io);

// Middleware
app.use(cors({ origin: '*' }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    uptime: process.uptime(),
    timestamp: new Date(),
    service: 'Smart Restaurant Management & QR SaaS API',
    environment: process.env.VERCEL ? 'vercel-serverless' : 'node'
  });
});

let initPromise = null;

const ensureInitialized = () => {
  if (!initPromise) {
    initPromise = (async () => {
      // 1. Initialize Database (MySQL with auto SQLite fallback)
      const sequelize = await initDatabase();
      const models = defineModels(sequelize);
      app.set('models', models);
      app.set('sequelize', sequelize);

      // Sync database schema & relations
      await sequelize.sync();
      console.log('✅ Database synchronized successfully.');

      // Ensure verification & subscription columns exist on SQLite
      if (sequelize.getDialect() === 'sqlite') {
        try {
          const [cols] = await sequelize.query('PRAGMA table_info(restaurants);');
          const colNames = cols.map(c => c.name);
          const toAdd = [
            { name: 'is_verified', def: 'INTEGER DEFAULT 0' },
            { name: 'verification_status', def: 'VARCHAR(20) DEFAULT "pending"' },
            { name: 'fssai_number', def: 'VARCHAR(50)' },
            { name: 'gstin', def: 'VARCHAR(30)' },
            { name: 'business_doc_type', def: 'VARCHAR(50) DEFAULT "FSSAI License"' },
            { name: 'business_doc_url', def: 'TEXT' },
            { name: 'verification_submitted_at', def: 'DATETIME' },
            { name: 'verified_at', def: 'DATETIME' },
            { name: 'rejection_reason', def: 'TEXT' },
            { name: 'subscription_status', def: 'VARCHAR(20) DEFAULT "trial"' },
            { name: 'subscription_plan', def: 'VARCHAR(50) DEFAULT "verified_partner"' },
            { name: 'subscription_amount', def: 'DECIMAL(10,2) DEFAULT 499.00' },
            { name: 'subscription_expires_at', def: 'DATETIME' }
          ];
          for (const col of toAdd) {
            if (!colNames.includes(col.name)) {
              await sequelize.query(`ALTER TABLE restaurants ADD COLUMN ${col.name} ${col.def};`);
            }
          }
        } catch (e) {
          // Safe ignore
        }
      }

      // Seed realistic data if database is fresh
      await seedDatabaseIfEmpty(models);
    })().catch((err) => {
      initPromise = null;
      throw err;
    });
  }
  return initPromise;
};

// Ensure DB & models are ready before handling any API request (critical for Vercel cold starts)
app.use('/api', async (req, res, next) => {
  try {
    await ensureInitialized();
    next();
  } catch (err) {
    next(err);
  }
});

// 2. Mount API Routes
app.use('/api/auth', authRoutes);
app.use('/api/restaurants', restaurantRoutes);
app.use('/api/menu', menuRoutes);
app.use('/api/tables', tableRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/kitchen', kitchenRoutes);
app.use('/api/waiter', waiterRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/coupons', couponRoutes);
app.use('/api/games', gameRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/staff', staffRoutes);
app.use('/api/super-admin', superAdminRoutes);

// Static uploads directory (Dish photos, logos, documents)
const uploadsPath = process.env.VERCEL
  ? '/tmp/uploads'
  : path.join(__dirname, '../uploads');
if (!fs.existsSync(uploadsPath)) {
  fs.mkdirSync(uploadsPath, { recursive: true });
}
app.use('/uploads', express.static(uploadsPath));

// 3. Serve Built React Client if available (Single-server non-Vercel production mode)
if (!process.env.VERCEL) {
  const clientDistPath = path.join(__dirname, '../../client/dist');
  if (fs.existsSync(clientDistPath)) {
    app.use(express.static(clientDistPath));
    app.get('*', (req, res, next) => {
      if (req.path.startsWith('/api')) {
        return next();
      }
      res.sendFile(path.join(clientDistPath, 'index.html'));
    });
    console.log('📦 Serving production frontend bundle from:', clientDistPath);
  }
}

// Global Error Handler
app.use(errorHandler);

const startServer = async () => {
  try {
    await ensureInitialized();
    const PORT = process.env.PORT || 5001;
    const HOST = process.env.HOST || '0.0.0.0';
    server.listen(PORT, HOST, () => {
      console.log(`🚀 Restaurant SaaS Backend running on port ${PORT} (host: ${HOST})`);
      console.log(`📡 Real-time Socket.IO initialized.`);
      console.log(`🌐 Web App available at http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error('❌ Failed to start server:', err);
    process.exit(1);
  }
};

// Only start listening when executed directly (not when imported by Vercel serverless)
if (!process.env.VERCEL && require.main === module) {
  startServer();
}

module.exports = { app, server, ensureInitialized };
