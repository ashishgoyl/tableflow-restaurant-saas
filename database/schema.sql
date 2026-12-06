-- Smart Restaurant Management & QR-Based Ordering SaaS Platform
-- Complete MySQL Relational Database Schema (v1.0.0)

CREATE DATABASE IF NOT EXISTS `restaurant_saas` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE `restaurant_saas`;

-- 1. Subscription Plans
CREATE TABLE IF NOT EXISTS `subscription_plans` (
  `id` VARCHAR(36) PRIMARY KEY,
  `name` VARCHAR(100) NOT NULL,
  `slug` VARCHAR(50) UNIQUE NOT NULL,
  `price_monthly` DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
  `price_yearly` DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
  `max_tables` INT NOT NULL DEFAULT 10,
  `max_staff` INT NOT NULL DEFAULT 5,
  `max_menu_items` INT NOT NULL DEFAULT 50,
  `has_kds` BOOLEAN NOT NULL DEFAULT TRUE,
  `has_waiter_call` BOOLEAN NOT NULL DEFAULT TRUE,
  `has_split_billing` BOOLEAN NOT NULL DEFAULT TRUE,
  `has_games` BOOLEAN NOT NULL DEFAULT FALSE,
  `has_advanced_analytics` BOOLEAN NOT NULL DEFAULT FALSE,
  `is_active` BOOLEAN NOT NULL DEFAULT TRUE,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. Restaurants (Multi-tenant Root)
CREATE TABLE IF NOT EXISTS `restaurants` (
  `id` VARCHAR(36) PRIMARY KEY,
  `name` VARCHAR(150) NOT NULL,
  `slug` VARCHAR(100) UNIQUE NOT NULL,
  `tagline` VARCHAR(255) NULL,
  `logo_url` TEXT NULL,
  `banner_url` TEXT NULL,
  `cuisine_type` VARCHAR(100) DEFAULT 'Multi-Cuisine',
  `phone` VARCHAR(30) NULL,
  `email` VARCHAR(100) NULL,
  `address` TEXT NULL,
  `city` VARCHAR(100) NULL,
  `state` VARCHAR(100) NULL,
  `country` VARCHAR(100) DEFAULT 'India',
  `currency` VARCHAR(10) DEFAULT '₹',
  `tax_rate` DECIMAL(5, 2) DEFAULT 5.00, -- CGST + SGST (e.g. 5%)
  `service_charge_rate` DECIMAL(5, 2) DEFAULT 0.00,
  `status` ENUM('active', 'inactive', 'suspended') DEFAULT 'active',
  `is_verified` BOOLEAN DEFAULT FALSE,
  `verification_status` ENUM('pending', 'verified', 'rejected') DEFAULT 'pending',
  `fssai_number` VARCHAR(50) NULL,
  `gstin` VARCHAR(30) NULL,
  `business_doc_type` VARCHAR(50) DEFAULT 'FSSAI License',
  `business_doc_url` TEXT NULL,
  `verification_submitted_at` DATETIME NULL,
  `verified_at` DATETIME NULL,
  `rejection_reason` TEXT NULL,
  `subscription_status` ENUM('trial', 'active', 'expired', 'past_due') DEFAULT 'trial',
  `subscription_plan` VARCHAR(50) DEFAULT 'verified_partner',
  `subscription_amount` DECIMAL(10, 2) DEFAULT 499.00,
  `subscription_expires_at` DATETIME NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX `idx_restaurants_slug` (`slug`),
  INDEX `idx_restaurants_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. Restaurant Subscriptions
CREATE TABLE IF NOT EXISTS `restaurant_subscriptions` (
  `id` VARCHAR(36) PRIMARY KEY,
  `restaurant_id` VARCHAR(36) NOT NULL,
  `plan_id` VARCHAR(36) NOT NULL,
  `billing_cycle` ENUM('monthly', 'yearly') DEFAULT 'monthly',
  `start_date` DATETIME NOT NULL,
  `end_date` DATETIME NOT NULL,
  `status` ENUM('active', 'expired', 'cancelled', 'trial') DEFAULT 'active',
  `auto_renew` BOOLEAN DEFAULT TRUE,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (`restaurant_id`) REFERENCES `restaurants`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`plan_id`) REFERENCES `subscription_plans`(`id`),
  INDEX `idx_subscriptions_restaurant` (`restaurant_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 4. Restaurant Settings
CREATE TABLE IF NOT EXISTS `restaurant_settings` (
  `id` VARCHAR(36) PRIMARY KEY,
  `restaurant_id` VARCHAR(36) UNIQUE NOT NULL,
  `opening_time` VARCHAR(10) DEFAULT '10:00 AM',
  `closing_time` VARCHAR(10) DEFAULT '11:00 PM',
  `accepting_orders` BOOLEAN DEFAULT TRUE,
  `allow_guest_ordering` BOOLEAN DEFAULT TRUE,
  `guest_pin_required` BOOLEAN DEFAULT FALSE,
  `guest_pin` VARCHAR(10) NULL,
  `auto_accept_orders` BOOLEAN DEFAULT FALSE,
  `enable_games` BOOLEAN DEFAULT TRUE,
  `enable_waiter_call` BOOLEAN DEFAULT TRUE,
  `enable_feedback_prompt` BOOLEAN DEFAULT TRUE,
  `primary_color` VARCHAR(20) DEFAULT '#FF642D',
  `secondary_color` VARCHAR(20) DEFAULT '#151515',
  `razorpay_key_id` VARCHAR(100) NULL,
  `razorpay_key_secret` VARCHAR(100) NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (`restaurant_id`) REFERENCES `restaurants`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 5. Users (Super Admins, Owners, Managers, Waiters, Kitchen Staff, Cashiers, Customers)
CREATE TABLE IF NOT EXISTS `users` (
  `id` VARCHAR(36) PRIMARY KEY,
  `restaurant_id` VARCHAR(36) NULL, -- NULL for Super Admin
  `name` VARCHAR(100) NOT NULL,
  `email` VARCHAR(100) NOT NULL,
  `phone` VARCHAR(25) NULL,
  `password_hash` VARCHAR(255) NOT NULL,
  `role` ENUM('super_admin', 'owner', 'manager', 'waiter', 'kitchen', 'cashier', 'customer') NOT NULL,
  `avatar_url` TEXT NULL,
  `is_active` BOOLEAN DEFAULT TRUE,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (`restaurant_id`) REFERENCES `restaurants`(`id`) ON DELETE SET NULL,
  UNIQUE KEY `uniq_user_email` (`email`),
  INDEX `idx_users_role` (`role`),
  INDEX `idx_users_restaurant` (`restaurant_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 6. Kitchen Stations
CREATE TABLE IF NOT EXISTS `kitchen_stations` (
  `id` VARCHAR(36) PRIMARY KEY,
  `restaurant_id` VARCHAR(36) NOT NULL,
  `name` VARCHAR(100) NOT NULL, -- e.g. 'Main Kitchen', 'Tandoor Counter', 'Beverage Bar', 'Dessert Station'
  `slug` VARCHAR(50) NOT NULL,
  `description` VARCHAR(255) NULL,
  `display_color` VARCHAR(20) DEFAULT '#FF642D',
  `is_active` BOOLEAN DEFAULT TRUE,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (`restaurant_id`) REFERENCES `restaurants`(`id`) ON DELETE CASCADE,
  INDEX `idx_kitchen_stations_restaurant` (`restaurant_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 7. Staff Assignments
CREATE TABLE IF NOT EXISTS `staff_assignments` (
  `id` VARCHAR(36) PRIMARY KEY,
  `restaurant_id` VARCHAR(36) NOT NULL,
  `user_id` VARCHAR(36) NOT NULL,
  `kitchen_station_id` VARCHAR(36) NULL,
  `assigned_tables` JSON NULL, -- Array of table numbers or IDs
  `shift_start` TIME NULL,
  `shift_end` TIME NULL,
  `status` ENUM('on_duty', 'off_duty', 'break') DEFAULT 'on_duty',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (`restaurant_id`) REFERENCES `restaurants`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`kitchen_station_id`) REFERENCES `kitchen_stations`(`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 8. Tables
CREATE TABLE IF NOT EXISTS `tables` (
  `id` VARCHAR(36) PRIMARY KEY,
  `restaurant_id` VARCHAR(36) NOT NULL,
  `table_number` VARCHAR(20) NOT NULL, -- e.g. 'T01', 'T02'
  `capacity` INT NOT NULL DEFAULT 4,
  `section` VARCHAR(50) DEFAULT 'Main Dining', -- e.g. Indoor, Patio, Rooftop
  `pos_x` INT DEFAULT 100, -- For Interactive Floor Map (drag & drop)
  `pos_y` INT DEFAULT 100,
  `status` ENUM('available', 'occupied', 'reserved', 'cleaning') DEFAULT 'available',
  `assigned_waiter_id` VARCHAR(36) NULL,
  `is_active` BOOLEAN DEFAULT TRUE,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (`restaurant_id`) REFERENCES `restaurants`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`assigned_waiter_id`) REFERENCES `users`(`id`) ON DELETE SET NULL,
  UNIQUE KEY `uniq_restaurant_table_num` (`restaurant_id`, `table_number`),
  INDEX `idx_tables_restaurant_status` (`restaurant_id`, `status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 9. QR Codes
CREATE TABLE IF NOT EXISTS `qr_codes` (
  `id` VARCHAR(36) PRIMARY KEY,
  `restaurant_id` VARCHAR(36) NOT NULL,
  `table_id` VARCHAR(36) UNIQUE NOT NULL,
  `qr_code_data` TEXT NOT NULL,
  `target_url` TEXT NOT NULL,
  `scan_count` INT DEFAULT 0,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (`restaurant_id`) REFERENCES `restaurants`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`table_id`) REFERENCES `tables`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 10. Table Sessions
CREATE TABLE IF NOT EXISTS `table_sessions` (
  `id` VARCHAR(36) PRIMARY KEY,
  `restaurant_id` VARCHAR(36) NOT NULL,
  `table_id` VARCHAR(36) NOT NULL,
  `session_token` VARCHAR(64) UNIQUE NOT NULL,
  `customer_name` VARCHAR(100) DEFAULT 'Guest',
  `customer_phone` VARCHAR(25) NULL,
  `guest_count` INT DEFAULT 1,
  `status` ENUM('active', 'completed', 'cancelled') DEFAULT 'active',
  `opened_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `closed_at` DATETIME NULL,
  FOREIGN KEY (`restaurant_id`) REFERENCES `restaurants`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`table_id`) REFERENCES `tables`(`id`) ON DELETE CASCADE,
  INDEX `idx_sessions_token` (`session_token`),
  INDEX `idx_sessions_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 11. Menu Categories
CREATE TABLE IF NOT EXISTS `menu_categories` (
  `id` VARCHAR(36) PRIMARY KEY,
  `restaurant_id` VARCHAR(36) NOT NULL,
  `name` VARCHAR(100) NOT NULL,
  `slug` VARCHAR(100) NOT NULL,
  `description` VARCHAR(255) NULL,
  `icon` VARCHAR(50) DEFAULT 'Utensils',
  `display_order` INT DEFAULT 0,
  `default_station_id` VARCHAR(36) NULL,
  `is_active` BOOLEAN DEFAULT TRUE,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (`restaurant_id`) REFERENCES `restaurants`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`default_station_id`) REFERENCES `kitchen_stations`(`id`) ON DELETE SET NULL,
  INDEX `idx_categories_restaurant` (`restaurant_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 12. Menu Items
CREATE TABLE IF NOT EXISTS `menu_items` (
  `id` VARCHAR(36) PRIMARY KEY,
  `restaurant_id` VARCHAR(36) NOT NULL,
  `category_id` VARCHAR(36) NOT NULL,
  `kitchen_station_id` VARCHAR(36) NULL,
  `name` VARCHAR(150) NOT NULL,
  `description` TEXT NULL,
  `price` DECIMAL(10, 2) NOT NULL,
  `image_url` TEXT NULL,
  `is_veg` BOOLEAN NOT NULL DEFAULT TRUE,
  `spice_level` ENUM('none', 'mild', 'medium', 'hot', 'extra_hot') DEFAULT 'medium',
  `prep_time_minutes` INT DEFAULT 15,
  `calories` INT NULL,
  `is_bestseller` BOOLEAN DEFAULT FALSE,
  `is_recommended` BOOLEAN DEFAULT FALSE,
  `is_available` BOOLEAN DEFAULT TRUE,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (`restaurant_id`) REFERENCES `restaurants`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`category_id`) REFERENCES `menu_categories`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`kitchen_station_id`) REFERENCES `kitchen_stations`(`id`) ON DELETE SET NULL,
  INDEX `idx_items_restaurant_cat` (`restaurant_id`, `category_id`),
  INDEX `idx_items_avail` (`is_available`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 13. Allergens Dictionary
CREATE TABLE IF NOT EXISTS `allergens` (
  `id` VARCHAR(36) PRIMARY KEY,
  `name` VARCHAR(50) NOT NULL UNIQUE,
  `icon` VARCHAR(50) DEFAULT 'AlertCircle',
  `description` VARCHAR(255) NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 14. Item Allergens Mapping
CREATE TABLE IF NOT EXISTS `item_allergens` (
  `id` VARCHAR(36) PRIMARY KEY,
  `menu_item_id` VARCHAR(36) NOT NULL,
  `allergen_id` VARCHAR(36) NOT NULL,
  FOREIGN KEY (`menu_item_id`) REFERENCES `menu_items`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`allergen_id`) REFERENCES `allergens`(`id`) ON DELETE CASCADE,
  UNIQUE KEY `uniq_item_allergen` (`menu_item_id`, `allergen_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 15. Item Add-ons (e.g. Extra Cheese +₹30, Extra Gravy +₹20)
CREATE TABLE IF NOT EXISTS `item_addons` (
  `id` VARCHAR(36) PRIMARY KEY,
  `menu_item_id` VARCHAR(36) NOT NULL,
  `name` VARCHAR(100) NOT NULL,
  `price` DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
  `is_available` BOOLEAN DEFAULT TRUE,
  FOREIGN KEY (`menu_item_id`) REFERENCES `menu_items`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 16. Item Customizations (e.g. Spice Level choices, Crust/Base options)
CREATE TABLE IF NOT EXISTS `item_customizations` (
  `id` VARCHAR(36) PRIMARY KEY,
  `menu_item_id` VARCHAR(36) NOT NULL,
  `group_name` VARCHAR(100) NOT NULL, -- e.g. 'Spice Level', 'Portion Size'
  `option_name` VARCHAR(100) NOT NULL, -- e.g. 'Mild', 'Medium', 'Half', 'Full'
  `price_adjustment` DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
  `is_default` BOOLEAN DEFAULT FALSE,
  FOREIGN KEY (`menu_item_id`) REFERENCES `menu_items`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 17. Item Ingredients
CREATE TABLE IF NOT EXISTS `item_ingredients` (
  `id` VARCHAR(36) PRIMARY KEY,
  `menu_item_id` VARCHAR(36) NOT NULL,
  `ingredient_name` VARCHAR(100) NOT NULL,
  FOREIGN KEY (`menu_item_id`) REFERENCES `menu_items`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 18. Carts
CREATE TABLE IF NOT EXISTS `carts` (
  `id` VARCHAR(36) PRIMARY KEY,
  `restaurant_id` VARCHAR(36) NOT NULL,
  `table_id` VARCHAR(36) NOT NULL,
  `session_token` VARCHAR(64) NOT NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (`restaurant_id`) REFERENCES `restaurants`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`table_id`) REFERENCES `tables`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 19. Cart Items
CREATE TABLE IF NOT EXISTS `cart_items` (
  `id` VARCHAR(36) PRIMARY KEY,
  `cart_id` VARCHAR(36) NOT NULL,
  `menu_item_id` VARCHAR(36) NOT NULL,
  `quantity` INT NOT NULL DEFAULT 1,
  `unit_price` DECIMAL(10, 2) NOT NULL,
  `selected_customizations` JSON NULL, -- [{group, option, price}]
  `selected_addons` JSON NULL, -- [{id, name, price}]
  `special_instructions` VARCHAR(255) NULL,
  `total_price` DECIMAL(10, 2) NOT NULL,
  FOREIGN KEY (`cart_id`) REFERENCES `carts`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`menu_item_id`) REFERENCES `menu_items`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 20. Orders
CREATE TABLE IF NOT EXISTS `orders` (
  `id` VARCHAR(36) PRIMARY KEY,
  `order_number` VARCHAR(50) NOT NULL, -- e.g. ORD-20261119-001
  `restaurant_id` VARCHAR(36) NOT NULL,
  `table_id` VARCHAR(36) NOT NULL,
  `session_id` VARCHAR(36) NULL,
  `user_id` VARCHAR(36) NULL, -- Customer if logged in, NULL for guest
  `customer_name` VARCHAR(100) DEFAULT 'Guest Customer',
  `customer_phone` VARCHAR(25) NULL,
  `status` ENUM('pending', 'accepted', 'preparing', 'ready', 'served', 'completed', 'cancelled') NOT NULL DEFAULT 'pending',
  `cancellation_reason` VARCHAR(255) NULL,
  `subtotal` DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
  `tax_amount` DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
  `service_charge` DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
  `discount_amount` DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
  `total_amount` DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
  `coupon_code` VARCHAR(50) NULL,
  `order_notes` TEXT NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (`restaurant_id`) REFERENCES `restaurants`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`table_id`) REFERENCES `tables`(`id`) ON DELETE CASCADE,
  INDEX `idx_orders_restaurant_status` (`restaurant_id`, `status`),
  INDEX `idx_orders_table` (`table_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 21. Order Items
CREATE TABLE IF NOT EXISTS `order_items` (
  `id` VARCHAR(36) PRIMARY KEY,
  `order_id` VARCHAR(36) NOT NULL,
  `menu_item_id` VARCHAR(36) NOT NULL,
  `kitchen_station_id` VARCHAR(36) NULL,
  `item_name` VARCHAR(150) NOT NULL,
  `quantity` INT NOT NULL DEFAULT 1,
  `unit_price` DECIMAL(10, 2) NOT NULL,
  `customization_notes` VARCHAR(255) NULL,
  `addons_total` DECIMAL(10, 2) DEFAULT 0.00,
  `total_price` DECIMAL(10, 2) NOT NULL,
  `status` ENUM('pending', 'preparing', 'ready', 'served') DEFAULT 'pending',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (`order_id`) REFERENCES `orders`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`menu_item_id`) REFERENCES `menu_items`(`id`),
  FOREIGN KEY (`kitchen_station_id`) REFERENCES `kitchen_stations`(`id`) ON DELETE SET NULL,
  INDEX `idx_order_items_station` (`kitchen_station_id`, `status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 22. Order Item Customizations Record
CREATE TABLE IF NOT EXISTS `order_item_customizations` (
  `id` VARCHAR(36) PRIMARY KEY,
  `order_item_id` VARCHAR(36) NOT NULL,
  `type` ENUM('addon', 'customization') NOT NULL,
  `name` VARCHAR(100) NOT NULL,
  `price` DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
  FOREIGN KEY (`order_item_id`) REFERENCES `order_items`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 23. Kitchen Order Items Tracking
CREATE TABLE IF NOT EXISTS `kitchen_order_items` (
  `id` VARCHAR(36) PRIMARY KEY,
  `restaurant_id` VARCHAR(36) NOT NULL,
  `kitchen_station_id` VARCHAR(36) NOT NULL,
  `order_id` VARCHAR(36) NOT NULL,
  `order_item_id` VARCHAR(36) NOT NULL,
  `prep_started_at` DATETIME NULL,
  `prep_completed_at` DATETIME NULL,
  `status` ENUM('queued', 'preparing', 'ready') DEFAULT 'queued',
  `prepared_by_user_id` VARCHAR(36) NULL,
  FOREIGN KEY (`restaurant_id`) REFERENCES `restaurants`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`kitchen_station_id`) REFERENCES `kitchen_stations`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`order_id`) REFERENCES `orders`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`order_item_id`) REFERENCES `order_items`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 24. Waiter Requests (Call Waiter)
CREATE TABLE IF NOT EXISTS `waiter_requests` (
  `id` VARCHAR(36) PRIMARY KEY,
  `restaurant_id` VARCHAR(36) NOT NULL,
  `table_id` VARCHAR(36) NOT NULL,
  `request_type` ENUM('assistance', 'water', 'plates', 'cutlery', 'bill', 'cleaning', 'custom') NOT NULL,
  `notes` VARCHAR(255) NULL,
  `status` ENUM('pending', 'accepted', 'completed', 'dismissed') DEFAULT 'pending',
  `assigned_waiter_id` VARCHAR(36) NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `completed_at` DATETIME NULL,
  FOREIGN KEY (`restaurant_id`) REFERENCES `restaurants`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`table_id`) REFERENCES `tables`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`assigned_waiter_id`) REFERENCES `users`(`id`) ON DELETE SET NULL,
  INDEX `idx_waiter_requests_status` (`restaurant_id`, `status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 25. Bills
CREATE TABLE IF NOT EXISTS `bills` (
  `id` VARCHAR(36) PRIMARY KEY,
  `bill_number` VARCHAR(50) NOT NULL UNIQUE,
  `restaurant_id` VARCHAR(36) NOT NULL,
  `table_id` VARCHAR(36) NOT NULL,
  `session_id` VARCHAR(36) NULL,
  `subtotal` DECIMAL(10, 2) NOT NULL,
  `tax_amount` DECIMAL(10, 2) NOT NULL,
  `service_charge` DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
  `discount_amount` DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
  `tip_amount` DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
  `grand_total` DECIMAL(10, 2) NOT NULL,
  `status` ENUM('unpaid', 'partially_paid', 'paid', 'void') DEFAULT 'unpaid',
  `is_split` BOOLEAN DEFAULT FALSE,
  `split_type` ENUM('none', 'equal', 'by_item', 'custom') DEFAULT 'none',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `paid_at` DATETIME NULL,
  FOREIGN KEY (`restaurant_id`) REFERENCES `restaurants`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`table_id`) REFERENCES `tables`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 26. Bill Splits
CREATE TABLE IF NOT EXISTS `bill_splits` (
  `id` VARCHAR(36) PRIMARY KEY,
  `bill_id` VARCHAR(36) NOT NULL,
  `participant_name` VARCHAR(100) NOT NULL,
  `assigned_amount` DECIMAL(10, 2) NOT NULL,
  `tip_share` DECIMAL(10, 2) DEFAULT 0.00,
  `total_payable` DECIMAL(10, 2) NOT NULL,
  `payment_status` ENUM('pending', 'paid') DEFAULT 'pending',
  `payment_method` VARCHAR(50) NULL,
  `paid_at` DATETIME NULL,
  FOREIGN KEY (`bill_id`) REFERENCES `bills`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 27. Payments
CREATE TABLE IF NOT EXISTS `payments` (
  `id` VARCHAR(36) PRIMARY KEY,
  `restaurant_id` VARCHAR(36) NOT NULL,
  `bill_id` VARCHAR(36) NOT NULL,
  `bill_split_id` VARCHAR(36) NULL,
  `order_id` VARCHAR(36) NULL,
  `payment_method` ENUM('razorpay', 'upi', 'credit_card', 'debit_card', 'net_banking', 'cash') NOT NULL,
  `amount` DECIMAL(10, 2) NOT NULL,
  `currency` VARCHAR(10) DEFAULT 'INR',
  `razorpay_order_id` VARCHAR(100) NULL,
  `razorpay_payment_id` VARCHAR(100) NULL,
  `razorpay_signature` VARCHAR(255) NULL,
  `status` ENUM('pending', 'successful', 'failed', 'refunded') DEFAULT 'pending',
  `receipt_url` TEXT NULL,
  `receipt_email` VARCHAR(100) NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`restaurant_id`) REFERENCES `restaurants`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`bill_id`) REFERENCES `bills`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`bill_split_id`) REFERENCES `bill_splits`(`id`) ON DELETE SET NULL,
  INDEX `idx_payments_restaurant` (`restaurant_id`, `status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 28. Coupons
CREATE TABLE IF NOT EXISTS `coupons` (
  `id` VARCHAR(36) PRIMARY KEY,
  `restaurant_id` VARCHAR(36) NOT NULL,
  `code` VARCHAR(50) NOT NULL,
  `discount_type` ENUM('percentage', 'flat') NOT NULL DEFAULT 'percentage',
  `discount_value` DECIMAL(10, 2) NOT NULL,
  `min_order_amount` DECIMAL(10, 2) DEFAULT 0.00,
  `max_discount_amount` DECIMAL(10, 2) NULL,
  `usage_limit` INT DEFAULT 100,
  `used_count` INT DEFAULT 0,
  `expires_at` DATETIME NULL,
  `is_active` BOOLEAN DEFAULT TRUE,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`restaurant_id`) REFERENCES `restaurants`(`id`) ON DELETE CASCADE,
  UNIQUE KEY `uniq_restaurant_coupon` (`restaurant_id`, `code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 29. Coupon Usage
CREATE TABLE IF NOT EXISTS `coupon_usage` (
  `id` VARCHAR(36) PRIMARY KEY,
  `coupon_id` VARCHAR(36) NOT NULL,
  `restaurant_id` VARCHAR(36) NOT NULL,
  `order_id` VARCHAR(36) NOT NULL,
  `discount_given` DECIMAL(10, 2) NOT NULL,
  `used_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`coupon_id`) REFERENCES `coupons`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`order_id`) REFERENCES `orders`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 30. Tips
CREATE TABLE IF NOT EXISTS `tips` (
  `id` VARCHAR(36) PRIMARY KEY,
  `restaurant_id` VARCHAR(36) NOT NULL,
  `bill_id` VARCHAR(36) NOT NULL,
  `waiter_id` VARCHAR(36) NULL,
  `amount` DECIMAL(10, 2) NOT NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`restaurant_id`) REFERENCES `restaurants`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`bill_id`) REFERENCES `bills`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`waiter_id`) REFERENCES `users`(`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 31. Reviews & Ratings
CREATE TABLE IF NOT EXISTS `reviews` (
  `id` VARCHAR(36) PRIMARY KEY,
  `restaurant_id` VARCHAR(36) NOT NULL,
  `order_id` VARCHAR(36) NULL,
  `table_id` VARCHAR(36) NULL,
  `customer_name` VARCHAR(100) DEFAULT 'Guest',
  `is_anonymous` BOOLEAN DEFAULT FALSE,
  `overall_rating` INT NOT NULL, -- 1 to 5
  `food_rating` INT NULL,
  `service_rating` INT NULL,
  `ambience_rating` INT NULL,
  `comments` TEXT NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`restaurant_id`) REFERENCES `restaurants`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`order_id`) REFERENCES `orders`(`id`) ON DELETE SET NULL,
  FOREIGN KEY (`table_id`) REFERENCES `tables`(`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 32. Quiz Questions (Customer Engagement / Spice Quiz)
CREATE TABLE IF NOT EXISTS `quiz_questions` (
  `id` VARCHAR(36) PRIMARY KEY,
  `restaurant_id` VARCHAR(36) NULL, -- Global if NULL, or restaurant-specific
  `category` VARCHAR(50) DEFAULT 'Spice Quiz',
  `question` TEXT NOT NULL,
  `option_a` VARCHAR(255) NOT NULL,
  `option_b` VARCHAR(255) NOT NULL,
  `option_c` VARCHAR(255) NOT NULL,
  `option_d` VARCHAR(255) NOT NULL,
  `correct_option` ENUM('a', 'b', 'c', 'd') NOT NULL,
  `explanation` TEXT NULL,
  `is_active` BOOLEAN DEFAULT TRUE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 33. Quiz Sessions (Table Multiplayer)
CREATE TABLE IF NOT EXISTS `quiz_sessions` (
  `id` VARCHAR(36) PRIMARY KEY,
  `restaurant_id` VARCHAR(36) NOT NULL,
  `table_id` VARCHAR(36) NOT NULL,
  `status` ENUM('waiting', 'in_progress', 'completed') DEFAULT 'waiting',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`restaurant_id`) REFERENCES `restaurants`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`table_id`) REFERENCES `tables`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 34. Quiz Scores
CREATE TABLE IF NOT EXISTS `quiz_scores` (
  `id` VARCHAR(36) PRIMARY KEY,
  `quiz_session_id` VARCHAR(36) NOT NULL,
  `player_name` VARCHAR(100) NOT NULL,
  `score` INT DEFAULT 0,
  `total_questions` INT DEFAULT 5,
  `completed_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`quiz_session_id`) REFERENCES `quiz_sessions`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 35. Notifications (Real-time Audit & Fallback)
CREATE TABLE IF NOT EXISTS `notifications` (
  `id` VARCHAR(36) PRIMARY KEY,
  `restaurant_id` VARCHAR(36) NULL,
  `recipient_role` ENUM('all', 'super_admin', 'owner', 'manager', 'waiter', 'kitchen', 'cashier') NOT NULL,
  `recipient_user_id` VARCHAR(36) NULL,
  `title` VARCHAR(150) NOT NULL,
  `message` TEXT NOT NULL,
  `type` VARCHAR(50) DEFAULT 'info', -- order, waiter_call, payment, system
  `reference_id` VARCHAR(36) NULL, -- order_id or request_id
  `is_read` BOOLEAN DEFAULT FALSE,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX `idx_notif_restaurant_role` (`restaurant_id`, `recipient_role`, `is_read`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 36. Audit Logs
CREATE TABLE IF NOT EXISTS `audit_logs` (
  `id` VARCHAR(36) PRIMARY KEY,
  `restaurant_id` VARCHAR(36) NULL,
  `user_id` VARCHAR(36) NULL,
  `action` VARCHAR(100) NOT NULL,
  `entity` VARCHAR(50) NOT NULL,
  `entity_id` VARCHAR(36) NULL,
  `details` JSON NULL,
  `ip_address` VARCHAR(50) NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX `idx_audit_restaurant` (`restaurant_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
