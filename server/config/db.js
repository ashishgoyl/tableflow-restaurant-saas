const { Sequelize } = require('sequelize');
const path = require('path');
const fs = require('fs');
require('dotenv').config({ path: path.join(__dirname, '../.env') });

const isProduction = process.env.NODE_ENV === 'production';
let sequelize;

// We will attempt MySQL first. If it cannot connect (e.g. local daemon not started),
// fallback cleanly to SQLite file so the application remains 100% operational without manual setup!
const initDatabase = async () => {
  if (process.env.USE_SQLITE === 'true') {
    return initSqlite();
  }

  // Support cloud DATABASE_URL (Railway, Render, Fly.io, Heroku, AWS RDS, GCP Cloud SQL)
  const dbUrl = process.env.DATABASE_URL || process.env.MYSQL_URL;
  if (dbUrl) {
    try {
      const mysqlSequelize = new Sequelize(dbUrl, {
        dialect: 'mysql',
        dialectModule: require('mysql2'),
        logging: false,
        dialectOptions: process.env.DB_SSL === 'true' ? {
          ssl: {
            require: true,
            rejectUnauthorized: false
          }
        } : {},
        pool: {
          max: 10,
          min: 0,
          acquire: 30000,
          idle: 10000
        }
      });

      await mysqlSequelize.authenticate();
      console.log('✅ Connected to MySQL database via connection URL.');
      sequelize = mysqlSequelize;
      return sequelize;
    } catch (err) {
      console.warn('⚠️  DATABASE_URL connection failed (' + err.message + ').');
    }
  }

  try {
    const mysqlSequelize = new Sequelize(
      process.env.DB_NAME || 'restaurant_saas',
      process.env.DB_USER || 'root',
      process.env.DB_PASSWORD || '',
      {
        host: process.env.DB_HOST || '127.0.0.1',
        port: process.env.DB_PORT || 3306,
        dialect: 'mysql',
        dialectModule: require('mysql2'),
        logging: false,
        dialectOptions: process.env.DB_SSL === 'true' ? {
          ssl: {
            require: true,
            rejectUnauthorized: false
          }
        } : {},
        pool: {
          max: 10,
          min: 0,
          acquire: 5000,
          idle: 10000
        }
      }
    );

    await mysqlSequelize.authenticate();
    console.log('✅ Connected to MySQL database:', process.env.DB_NAME || 'restaurant_saas');
    sequelize = mysqlSequelize;
    return sequelize;
  } catch (err) {
    console.warn('⚠️  MySQL connection not available (' + err.message + ').');
    console.log('🔄 Falling back to built-in SQLite engine with identical schema & seed data...');
    return initSqlite();
  }
};

const initSqlite = async () => {
  const bundledDb = path.join(__dirname, '../data/restaurant.sqlite');
  let dbPath = bundledDb;

  if (process.env.VERCEL) {
    dbPath = '/tmp/restaurant.sqlite';
    if (!fs.existsSync(dbPath) && fs.existsSync(bundledDb)) {
      fs.copyFileSync(bundledDb, dbPath);
    }
  } else {
    const dataDir = path.join(__dirname, '../data');
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }
  }

  const sqliteSequelize = new Sequelize({
    dialect: 'sqlite',
    dialectModule: require('sqlite3'),
    storage: dbPath,
    logging: false
  });

  await sqliteSequelize.authenticate();
  console.log('✅ SQLite engine active at:', dbPath);
  sequelize = sqliteSequelize;
  return sequelize;
};

// Lazy proxy object so models can import sequelize directly
const dbProxy = new Proxy({}, {
  get: (target, prop) => {
    if (!sequelize) {
      throw new Error('Database not initialized. Call initDatabase() first.');
    }
    return sequelize[prop];
  }
});

module.exports = {
  initDatabase,
  getSequelize: () => sequelize,
  sequelize: dbProxy
};
