-- Smart Restaurant Management & QR-Based Ordering SaaS Platform
-- Realistic Seed Data for Development and Testing
USE `restaurant_saas`;

-- 1. Subscription Plans
INSERT INTO `subscription_plans` (`id`, `name`, `slug`, `price_monthly`, `price_yearly`, `max_tables`, `max_staff`, `max_menu_items`, `has_kds`, `has_waiter_call`, `has_split_billing`, `has_games`, `has_advanced_analytics`, `is_active`) VALUES
('plan_free', 'Starter Free', 'free', 0.00, 0.00, 5, 2, 20, FALSE, TRUE, FALSE, FALSE, FALSE, TRUE),
('plan_basic', 'Pro Growth', 'basic', 1499.00, 14990.00, 15, 6, 75, TRUE, TRUE, TRUE, FALSE, FALSE, TRUE),
('plan_premium', 'Elite Dining', 'premium', 2999.00, 29990.00, 40, 20, 200, TRUE, TRUE, TRUE, TRUE, TRUE, TRUE),
('plan_enterprise', 'Chain Enterprise', 'enterprise', 5999.00, 59990.00, 100, 50, 1000, TRUE, TRUE, TRUE, TRUE, TRUE, TRUE)
ON DUPLICATE KEY UPDATE `name`=VALUES(`name`);

-- 2. Restaurants
INSERT INTO `restaurants` (`id`, `name`, `slug`, `tagline`, `logo_url`, `banner_url`, `cuisine_type`, `phone`, `email`, `address`, `city`, `state`, `country`, `currency`, `tax_rate`, `service_charge_rate`, `status`, `is_verified`, `verification_status`, `fssai_number`, `gstin`, `subscription_status`, `subscription_amount`, `subscription_expires_at`) VALUES
('rest_zaika_01', 'Zaika Royal Dining', 'zaika', 'Authentic Royal Indian Gastronomy & Charcoal Tandoor', 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=300&q=80', 'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=1200&q=80', 'North Indian, Mughlai & Tandoor', '+91 98765 43210', 'zaika@tableflow.com', 'Plot 42, Connaught Place, Block B', 'New Delhi', 'Delhi', 'India', '₹', 5.00, 2.50, 'active', TRUE, 'verified', '10020011000456', '07AAAAA0000A1Z5', 'active', 499.00, '2027-12-31 23:59:59'),
('rest_bellaroma_02', 'Bella Roma Trattoria', 'bella-roma', 'Artisanal Woodfired Pizza & Handcrafted Pasta', 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=300&q=80', 'https://images.unsplash.com/photo-1514933651103-005eec06c04b?auto=format&fit=crop&w=1200&q=80', 'Italian & European', '+91 98111 22334', 'info@bellaroma.com', 'Shop 12, Indiranagar 100ft Road', 'Bengaluru', 'Karnataka', 'India', '₹', 5.00, 5.00, 'active', TRUE, 'verified', '11221002000892', '29BBBBB1111B1Z2', 'active', 499.00, '2027-12-31 23:59:59')
ON DUPLICATE KEY UPDATE `name`=VALUES(`name`);

-- 3. Restaurant Subscriptions
INSERT INTO `restaurant_subscriptions` (`id`, `restaurant_id`, `plan_id`, `billing_cycle`, `start_date`, `end_date`, `status`, `auto_renew`) VALUES
('sub_zaika_01', 'rest_zaika_01', 'plan_premium', 'yearly', '2026-01-01 00:00:00', '2027-01-01 00:00:00', 'active', TRUE),
('sub_bellaroma_02', 'rest_bellaroma_02', 'plan_basic', 'monthly', '2026-02-01 00:00:00', '2027-02-01 00:00:00', 'active', TRUE)
ON DUPLICATE KEY UPDATE `status`=VALUES(`status`);

-- 4. Restaurant Settings
INSERT INTO `restaurant_settings` (`id`, `restaurant_id`, `opening_time`, `closing_time`, `accepting_orders`, `allow_guest_ordering`, `guest_pin_required`, `guest_pin`, `auto_accept_orders`, `enable_games`, `enable_waiter_call`, `enable_feedback_prompt`, `primary_color`, `secondary_color`) VALUES
('set_zaika_01', 'rest_zaika_01', '11:30 AM', '11:45 PM', TRUE, TRUE, FALSE, NULL, FALSE, TRUE, TRUE, TRUE, '#FF642D', '#151515'),
('set_bellaroma_02', 'rest_bellaroma_02', '12:00 PM', '11:00 PM', TRUE, TRUE, FALSE, NULL, FALSE, TRUE, TRUE, TRUE, '#E11D48', '#111827')
ON DUPLICATE KEY UPDATE `accepting_orders`=VALUES(`accepting_orders`);

-- 5. Users (All pass: password123)
-- Hash: $2a$10$7.rA1f5tABVDbhG0T8xXgOGTiykFceuHeFTtVaIyi5QdJVAv6QCq.
INSERT INTO `users` (`id`, `restaurant_id`, `name`, `email`, `phone`, `password_hash`, `role`, `avatar_url`, `is_active`) VALUES
('user_sa_01', NULL, 'Vikram Malhotra', 'superadmin@tableflow.com', '+91 99999 88888', '$2a$10$7.rA1f5tABVDbhG0T8xXgOGTiykFceuHeFTtVaIyi5QdJVAv6QCq.', 'super_admin', 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80', TRUE),
('user_owner_01', 'rest_zaika_01', 'Rajesh Sharma', 'owner@zaika.com', '+91 98765 00001', '$2a$10$7.rA1f5tABVDbhG0T8xXgOGTiykFceuHeFTtVaIyi5QdJVAv6QCq.', 'owner', 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80', TRUE),
('user_mgr_01', 'rest_zaika_01', 'Amit Verma', 'manager@zaika.com', '+91 98765 00002', '$2a$10$7.rA1f5tABVDbhG0T8xXgOGTiykFceuHeFTtVaIyi5QdJVAv6QCq.', 'manager', 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80', TRUE),
('user_waiter_01', 'rest_zaika_01', 'Rohan Singh', 'waiter@zaika.com', '+91 98765 00003', '$2a$10$7.rA1f5tABVDbhG0T8xXgOGTiykFceuHeFTtVaIyi5QdJVAv6QCq.', 'waiter', 'https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?auto=format&fit=crop&w=200&q=80', TRUE),
('user_chef_01', 'rest_zaika_01', 'Chef Sanjeev Negi', 'chef@zaika.com', '+91 98765 00004', '$2a$10$7.rA1f5tABVDbhG0T8xXgOGTiykFceuHeFTtVaIyi5QdJVAv6QCq.', 'kitchen', 'https://images.unsplash.com/photo-1577219491135-ce391730fb2c?auto=format&fit=crop&w=200&q=80', TRUE),
('user_cashier_01', 'rest_zaika_01', 'Pooja Nair', 'cashier@zaika.com', '+91 98765 00005', '$2a$10$7.rA1f5tABVDbhG0T8xXgOGTiykFceuHeFTtVaIyi5QdJVAv6QCq.', 'cashier', 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=200&q=80', TRUE),
('user_cust_01', 'rest_zaika_01', 'Aarav Gupta', 'customer@gmail.com', '+91 98765 11111', '$2a$10$7.rA1f5tABVDbhG0T8xXgOGTiykFceuHeFTtVaIyi5QdJVAv6QCq.', 'customer', 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=200&q=80', TRUE),
('user_owner_02', 'rest_bellaroma_02', 'Marco Rossi', 'owner@bellaroma.com', '+91 98111 00001', '$2a$10$7.rA1f5tABVDbhG0T8xXgOGTiykFceuHeFTtVaIyi5QdJVAv6QCq.', 'owner', 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=200&q=80', TRUE)
ON DUPLICATE KEY UPDATE `name`=VALUES(`name`);

-- 6. Kitchen Stations
INSERT INTO `kitchen_stations` (`id`, `restaurant_id`, `name`, `slug`, `description`, `display_color`) VALUES
('ks_zaika_main', 'rest_zaika_01', 'Main Kitchen (Curries & Gravies)', 'main-kitchen', 'Handles rich curries, gravies, and rice bowls', '#FF642D'),
('ks_zaika_tandoor', 'rest_zaika_01', 'Tandoor & Charcoal Grill', 'tandoor', 'Live clay oven for naans, rotis, and kebabs', '#E11D48'),
('ks_zaika_beverage', 'rest_zaika_01', 'Beverage Bar & Mocktails', 'beverage-bar', 'Artisanal mocktails, lassis, and hot brews', '#06B6D4'),
('ks_zaika_dessert', 'rest_zaika_01', 'Dessert & Sweet Station', 'dessert-station', 'Traditional mithais, rasmalai and kulfis', '#EC4899')
ON DUPLICATE KEY UPDATE `name`=VALUES(`name`);

-- 7. Tables for Zaika
INSERT INTO `tables` (`id`, `restaurant_id`, `table_number`, `capacity`, `section`, `pos_x`, `pos_y`, `status`, `assigned_waiter_id`) VALUES
('tbl_zaika_01', 'rest_zaika_01', 'T01', 2, 'Window Bay', 80, 80, 'occupied', 'user_waiter_01'),
('tbl_zaika_02', 'rest_zaika_01', 'T02', 4, 'Window Bay', 220, 80, 'occupied', 'user_waiter_01'),
('tbl_zaika_03', 'rest_zaika_01', 'T03', 4, 'Main Hall', 80, 220, 'available', 'user_waiter_01'),
('tbl_zaika_04', 'rest_zaika_01', 'T04', 6, 'Main Hall', 220, 220, 'available', 'user_waiter_01'),
('tbl_zaika_05', 'rest_zaika_01', 'T05', 4, 'Center Lounge', 360, 150, 'occupied', 'user_waiter_01'),
('tbl_zaika_06', 'rest_zaika_01', 'T06', 2, 'Patio Terrace', 500, 80, 'available', 'user_waiter_01'),
('tbl_zaika_07', 'rest_zaika_01', 'T07', 4, 'Patio Terrace', 500, 220, 'cleaning', 'user_waiter_01'),
('tbl_zaika_08', 'rest_zaika_01', 'T08', 8, 'Royal Private Dining', 640, 100, 'reserved', 'user_waiter_01'),
('tbl_zaika_09', 'rest_zaika_01', 'T09', 6, 'Royal Private Dining', 640, 240, 'available', 'user_waiter_01'),
('tbl_zaika_10', 'rest_zaika_01', 'T10', 4, 'Bar Corner', 360, 300, 'available', 'user_waiter_01')
ON DUPLICATE KEY UPDATE `capacity`=VALUES(`capacity`);

-- 8. QR Codes
INSERT INTO `qr_codes` (`id`, `restaurant_id`, `table_id`, `qr_code_data`, `target_url`) VALUES
('qr_zaika_01', 'rest_zaika_01', 'tbl_zaika_01', 'QR-ZAIKA-T01', '/restaurant/zaika/menu?table=T01'),
('qr_zaika_02', 'rest_zaika_01', 'tbl_zaika_02', 'QR-ZAIKA-T02', '/restaurant/zaika/menu?table=T02'),
('qr_zaika_03', 'rest_zaika_01', 'tbl_zaika_03', 'QR-ZAIKA-T03', '/restaurant/zaika/menu?table=T03'),
('qr_zaika_04', 'rest_zaika_01', 'tbl_zaika_04', 'QR-ZAIKA-T04', '/restaurant/zaika/menu?table=T04'),
('qr_zaika_05', 'rest_zaika_01', 'tbl_zaika_05', 'QR-ZAIKA-T05', '/restaurant/zaika/menu?table=T05'),
('qr_zaika_06', 'rest_zaika_01', 'tbl_zaika_06', 'QR-ZAIKA-T06', '/restaurant/zaika/menu?table=T06'),
('qr_zaika_07', 'rest_zaika_01', 'tbl_zaika_07', 'QR-ZAIKA-T07', '/restaurant/zaika/menu?table=T07'),
('qr_zaika_08', 'rest_zaika_01', 'tbl_zaika_08', 'QR-ZAIKA-T08', '/restaurant/zaika/menu?table=T08'),
('qr_zaika_09', 'rest_zaika_01', 'tbl_zaika_09', 'QR-ZAIKA-T09', '/restaurant/zaika/menu?table=T09'),
('qr_zaika_10', 'rest_zaika_01', 'tbl_zaika_10', 'QR-ZAIKA-T10', '/restaurant/zaika/menu?table=T10')
ON DUPLICATE KEY UPDATE `target_url`=VALUES(`target_url`);

-- 9. Allergens
INSERT INTO `allergens` (`id`, `name`, `icon`, `description`) VALUES
('alg_dairy', 'Dairy', 'Milk', 'Contains milk, cream, butter, or cheese'),
('alg_nuts', 'Nuts & Cashews', 'Nut', 'Contains cashews, almonds, or tree nuts'),
('alg_gluten', 'Gluten', 'Wheat', 'Contains wheat flour, maida, or rye'),
('alg_soy', 'Soy', 'Bean', 'Contains soya sauce or soy products'),
('alg_eggs', 'Eggs', 'Egg', 'Contains whole eggs or egg derivatives'),
('alg_mustard', 'Mustard', 'Flame', 'Contains mustard seeds or mustard oil')
ON DUPLICATE KEY UPDATE `name`=VALUES(`name`);

-- 10. Menu Categories
INSERT INTO `menu_categories` (`id`, `restaurant_id`, `name`, `slug`, `description`, `icon`, `display_order`, `default_station_id`) VALUES
('cat_starters', 'rest_zaika_01', 'Starters & Kebabs', 'starters', 'Charcoal-grilled clay oven appetizers and crispy bites', 'Flame', 1, 'ks_zaika_tandoor'),
('cat_main', 'rest_zaika_01', 'Royal Curries & Gravies', 'main-course', 'Simmered slow in copper handis with rich spices', 'Utensils', 2, 'ks_zaika_main'),
('cat_breads', 'rest_zaika_01', 'Artisanal Tandoori Breads', 'indian-breads', 'Freshly baked naans, rotis, and layered parathas', 'Disc', 3, 'ks_zaika_tandoor'),
('cat_rice', 'rest_zaika_01', 'Dum Biryani & Rice', 'rice-biryani', 'Fragrant long-grain aged basmati dum cooked with saffron', 'Bowl', 4, 'ks_zaika_main'),
('cat_beverages', 'rest_zaika_01', 'Mocktails & Beverages', 'beverages', 'Chilled royal lassis, spiced sodas, and artisanal teas', 'Coffee', 5, 'ks_zaika_beverage'),
('cat_desserts', 'rest_zaika_01', 'Royal Desserts & Mithai', 'desserts', 'Warm syrupy delicacies and rich saffron rabri', 'IceCream', 6, 'ks_zaika_dessert')
ON DUPLICATE KEY UPDATE `name`=VALUES(`name`);

-- 11. Menu Items
INSERT INTO `menu_items` (`id`, `restaurant_id`, `category_id`, `kitchen_station_id`, `name`, `description`, `price`, `image_url`, `is_veg`, `spice_level`, `prep_time_minutes`, `calories`, `is_bestseller`, `is_recommended`, `is_available`) VALUES
('item_01', 'rest_zaika_01', 'cat_starters', 'ks_zaika_tandoor', 'Angara Paneer Tikka', 'Tender cottage cheese cubes marinated in hung curd, Kashmiri deghi mirch, and roasted mustard oil, char-grilled in our tandoor.', 345.00, 'https://images.unsplash.com/photo-1599488615731-7e5c2823ff28?auto=format&fit=crop&w=600&q=80', TRUE, 'medium', 18, 380, TRUE, TRUE, TRUE),
('item_02', 'rest_zaika_01', 'cat_starters', 'ks_zaika_tandoor', 'Murgh Malai Tikka', 'Boneless chicken breast pieces marinated in rich cream, cashew paste, cardamom, and green chilies, smoked to perfection.', 425.00, 'https://images.unsplash.com/photo-1599488615731-7e5c2823ff28?auto=format&fit=crop&w=600&q=80', FALSE, 'mild', 20, 440, TRUE, FALSE, TRUE),
('item_03', 'rest_zaika_01', 'cat_starters', 'ks_zaika_main', 'Crispy Golden Corn Chaat', 'Sweet corn kernels tossed with crunchy bell peppers, tangy chaat masala, lemon juice, and fresh coriander.', 240.00, 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=600&q=80', TRUE, 'mild', 12, 220, FALSE, TRUE, TRUE),
('item_04', 'rest_zaika_01', 'cat_main', 'ks_zaika_main', 'Paneer Butter Masala', 'Fresh cottage cheese batons in a rich, velvety tomato butter gravy infused with kasuri methi and green cardamom.', 395.00, 'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?auto=format&fit=crop&w=600&q=80', TRUE, 'mild', 20, 520, TRUE, TRUE, TRUE),
('item_05', 'rest_zaika_01', 'cat_main', 'ks_zaika_main', 'Royal Murgh Makhani (Butter Chicken)', 'Smoked tandoori chicken chunks simmered in a luscious slow-cooked butter and tomato reduction with cream and fenugreek.', 485.00, 'https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?auto=format&fit=crop&w=600&q=80', FALSE, 'mild', 22, 610, TRUE, TRUE, TRUE),
('item_06', 'rest_zaika_01', 'cat_main', 'ks_zaika_main', 'Dal Makhani Bukhara', 'Whole black lentils and kidney beans slow-cooked for 18 hours overnight with fresh dairy butter and cream.', 320.00, 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=600&q=80', TRUE, 'mild', 15, 410, TRUE, TRUE, TRUE),
('item_07', 'rest_zaika_01', 'cat_main', 'ks_zaika_main', 'Kadai Paneer Kadhai Masala', 'Cottage cheese wok-tossed with freshly crushed coriander seeds, dried red chilies, bell peppers, and onion petals.', 385.00, 'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?auto=format&fit=crop&w=600&q=80', TRUE, 'hot', 18, 460, FALSE, FALSE, TRUE),
('item_08', 'rest_zaika_01', 'cat_main', 'ks_zaika_main', 'Rogan Josh Kashmiri Lamb', 'Slow-braised tender lamb shanks cooked with browned onions, Kashmiri saffron, and ratan jot root in traditional copper deg.', 595.00, 'https://images.unsplash.com/photo-1545247181-516773cae754?auto=format&fit=crop&w=600&q=80', FALSE, 'hot', 25, 680, FALSE, TRUE, TRUE),
('item_09', 'rest_zaika_01', 'cat_breads', 'ks_zaika_tandoor', 'Garlic Butter Naan', 'Refined flour leavened flatbread topped with minced roasted garlic, fresh cilantro, and brushed generously with Amul butter.', 95.00, 'https://images.unsplash.com/photo-1626074353765-517a681e40be?auto=format&fit=crop&w=600&q=80', TRUE, 'none', 10, 240, TRUE, TRUE, TRUE),
('item_10', 'rest_zaika_01', 'cat_breads', 'ks_zaika_tandoor', 'Cheese Burst Chili Naan', 'Artisan naan stuffed with shredded mozzarella and green chili paste, baked crisp on tandoor walls.', 145.00, 'https://images.unsplash.com/photo-1626074353765-517a681e40be?auto=format&fit=crop&w=600&q=80', TRUE, 'medium', 12, 320, FALSE, TRUE, TRUE),
('item_11', 'rest_zaika_01', 'cat_breads', 'ks_zaika_tandoor', 'Tandoori Roti (Wheat)', 'Whole wheat stone-ground flatbread baked in the clay oven. Wholesome and light.', 55.00, 'https://images.unsplash.com/photo-1626074353765-517a681e40be?auto=format&fit=crop&w=600&q=80', TRUE, 'none', 8, 140, FALSE, FALSE, TRUE),
('item_12', 'rest_zaika_01', 'cat_rice', 'ks_zaika_main', 'Hyderabadi Dum Chicken Biryani', 'Layered aged basmati rice and marinated chicken cooked on slow steam (Dum) with mint, saffron milk, and fried onions. Served with Mirchi ka Salan & Burani Raita.', 495.00, 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=600&q=80', FALSE, 'hot', 25, 750, TRUE, TRUE, TRUE),
('item_13', 'rest_zaika_01', 'cat_rice', 'ks_zaika_main', 'Awadhi Subz Dum Biryani', 'Seasonal garden vegetables, fresh paneer, and scented basmati cooked in sealed clay pot with rose water and whole spices.', 395.00, 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=600&q=80', TRUE, 'medium', 20, 520, FALSE, TRUE, TRUE),
('item_14', 'rest_zaika_01', 'cat_beverages', 'ks_zaika_beverage', 'Kesari Mango Lassi', 'Chilled thick sweet yogurt whipped with Alphonso mango pulp, saffron strands, and crushed pistachios.', 165.00, 'https://images.unsplash.com/photo-1553530666-ba11a7da3888?auto=format&fit=crop&w=600&q=80', TRUE, 'none', 5, 260, TRUE, TRUE, TRUE),
('item_15', 'rest_zaika_01', 'cat_beverages', 'ks_zaika_beverage', 'Shahi Masala Chaas', 'Refreshing churned buttermilk infused with roasted cumin, rock salt, ginger, and fresh mint sprigs.', 110.00, 'https://images.unsplash.com/photo-1553530666-ba11a7da3888?auto=format&fit=crop&w=600&q=80', TRUE, 'mild', 5, 80, FALSE, FALSE, TRUE),
('item_16', 'rest_zaika_01', 'cat_desserts', 'ks_zaika_dessert', 'Shahi Gulab Jamun with Rabri', 'Warm khoya dumplings golden fried and soaked in cardamom syrup, served resting on a bed of chilled saffron rabri.', 185.00, 'https://images.unsplash.com/photo-1541832676-9b763b0239ab?auto=format&fit=crop&w=600&q=80', TRUE, 'none', 8, 380, TRUE, TRUE, TRUE),
('item_17', 'rest_zaika_01', 'cat_desserts', 'ks_zaika_dessert', 'Kesar Pista Rasmalai', 'Soft poached cottage cheese discs steeped in saffron and cardamom clotted milk, garnished with slivered almonds.', 195.00, 'https://images.unsplash.com/photo-1541832676-9b763b0239ab?auto=format&fit=crop&w=600&q=80', TRUE, 'none', 8, 290, FALSE, TRUE, TRUE)
ON DUPLICATE KEY UPDATE `name`=VALUES(`name`);

-- 12. Item Allergens Mapping
INSERT INTO `item_allergens` (`id`, `menu_item_id`, `allergen_id`) VALUES
('ia_01', 'item_01', 'alg_dairy'),
('ia_02', 'item_01', 'alg_mustard'),
('ia_03', 'item_02', 'alg_dairy'),
('ia_04', 'item_02', 'alg_nuts'),
('ia_05', 'item_04', 'alg_dairy'),
('ia_06', 'item_04', 'alg_nuts'),
('ia_07', 'item_05', 'alg_dairy'),
('ia_08', 'item_05', 'alg_nuts'),
('ia_09', 'item_06', 'alg_dairy'),
('ia_10', 'item_07', 'alg_dairy'),
('ia_11', 'item_09', 'alg_gluten'),
('ia_12', 'item_09', 'alg_dairy'),
('ia_13', 'item_10', 'alg_gluten'),
('ia_14', 'item_10', 'alg_dairy'),
('ia_15', 'item_11', 'alg_gluten'),
('ia_16', 'item_12', 'alg_dairy'),
('ia_17', 'item_13', 'alg_dairy'),
('ia_18', 'item_14', 'alg_dairy'),
('ia_19', 'item_14', 'alg_nuts'),
('ia_20', 'item_15', 'alg_dairy'),
('ia_21', 'item_16', 'alg_dairy'),
('ia_22', 'item_16', 'alg_gluten'),
('ia_23', 'item_16', 'alg_nuts'),
('ia_24', 'item_17', 'alg_dairy'),
('ia_25', 'item_17', 'alg_nuts')
ON DUPLICATE KEY UPDATE `menu_item_id`=VALUES(`menu_item_id`);

-- 13. Item Addons
INSERT INTO `item_addons` (`id`, `menu_item_id`, `name`, `price`, `is_available`) VALUES
('addon_01', 'item_04', 'Extra Amul Cheese Grating', 30.00, TRUE),
('addon_02', 'item_04', 'Extra Makhani Gravy Bowl', 40.00, TRUE),
('addon_03', 'item_04', 'Add White Cultured Butter', 20.00, TRUE),
('addon_04', 'item_05', 'Extra Tandoori Chicken Piece', 70.00, TRUE),
('addon_05', 'item_05', 'Extra Butter Chicken Gravy', 50.00, TRUE),
('addon_06', 'item_06', 'Dollop of Garlic Butter', 25.00, TRUE),
('addon_07', 'item_12', 'Double Chicken Portion', 120.00, TRUE),
('addon_08', 'item_12', 'Extra Saffron Biryani Gravy & Raita', 45.00, TRUE),
('addon_09', 'item_09', 'Add Roasted Garlic & Chili Flakes', 20.00, TRUE),
('addon_10', 'item_16', 'Extra Scoop of Chilled Kesar Rabri', 50.00, TRUE)
ON DUPLICATE KEY UPDATE `name`=VALUES(`name`);

-- 14. Item Customizations
INSERT INTO `item_customizations` (`id`, `menu_item_id`, `group_name`, `option_name`, `price_adjustment`, `is_default`) VALUES
('cust_01', 'item_04', 'Spice Level', 'Mild & Sweet Touch', 0.00, TRUE),
('cust_02', 'item_04', 'Spice Level', 'Medium Desi Heat', 0.00, FALSE),
('cust_03', 'item_04', 'Spice Level', 'Extra Fiery Kolhapuri', 0.00, FALSE),
('cust_04', 'item_05', 'Spice Level', 'Mild Silk Cream', 0.00, TRUE),
('cust_05', 'item_05', 'Spice Level', 'Spicy Delhi Style', 0.00, FALSE),
('cust_06', 'item_12', 'Portion Size', 'Regular (1 Person)', 0.00, TRUE),
('cust_07', 'item_12', 'Portion Size', 'Handi Feast (2-3 Persons)', 390.00, FALSE)
ON DUPLICATE KEY UPDATE `option_name`=VALUES(`option_name`);

-- 15. Item Ingredients
INSERT INTO `item_ingredients` (`id`, `menu_item_id`, `ingredient_name`) VALUES
('ing_01', 'item_04', 'Cow Milk Cottage Cheese'),
('ing_02', 'item_04', 'Sun-Ripened Vine Tomatoes'),
('ing_03', 'item_04', 'Pure Dairy Butter & Cashew Paste'),
('ing_04', 'item_04', 'Kasuri Methi & Green Cardamom'),
('ing_05', 'item_05', 'Smoked Bone-in Chicken'),
('ing_06', 'item_05', 'Degi Mirch & Slow Cooked Tomato Puree'),
('ing_07', 'item_06', 'Whole Urad Dal (Black Lentils)'),
('ing_08', 'item_06', 'Rajma (Kidney Beans) & Amul Cream'),
('ing_09', 'item_12', 'Aged Basmati Rice 2-Year Old'),
('ing_10', 'item_12', 'Tender Marinated Farm Chicken'),
('ing_11', 'item_12', 'Kashmiri Mogra Saffron')
ON DUPLICATE KEY UPDATE `ingredient_name`=VALUES(`ingredient_name`);

-- 16. Coupons
INSERT INTO `coupons` (`id`, `restaurant_id`, `code`, `discount_type`, `discount_value`, `min_order_amount`, `max_discount_amount`, `usage_limit`, `used_count`, `expires_at`, `is_active`) VALUES
('cpn_01', 'rest_zaika_01', 'WELCOME20', 'percentage', 20.00, 500.00, 200.00, 500, 12, '2027-12-31 23:59:59', TRUE),
('cpn_02', 'rest_zaika_01', 'TASTY50', 'flat', 50.00, 300.00, 50.00, 200, 45, '2027-12-31 23:59:59', TRUE),
('cpn_03', 'rest_zaika_01', 'ROYAL100', 'flat', 100.00, 1000.00, 100.00, 100, 8, '2027-12-31 23:59:59', TRUE)
ON DUPLICATE KEY UPDATE `code`=VALUES(`code`);

-- 17. Seed Orders for Analytics and Operational realism
INSERT INTO `orders` (`id`, `order_number`, `restaurant_id`, `table_id`, `customer_name`, `customer_phone`, `status`, `subtotal`, `tax_amount`, `service_charge`, `discount_amount`, `total_amount`, `coupon_code`, `order_notes`, `created_at`) VALUES
('ord_001', 'ORD-20261119-001', 'rest_zaika_01', 'tbl_zaika_05', 'Karan Johar', '+91 98765 22222', 'preparing', 1235.00, 61.75, 30.88, 0.00, 1327.63, NULL, 'Make paneer medium spicy, butter chicken extra buttery.', DATE_SUB(NOW(), INTERVAL 14 MINUTE)),
('ord_002', 'ORD-20261119-002', 'rest_zaika_01', 'tbl_zaika_01', 'Priya Roy', '+91 98765 33333', 'ready', 885.00, 44.25, 22.13, 50.00, 901.38, 'TASTY50', 'Less ice in mango lassi please.', DATE_SUB(NOW(), INTERVAL 35 MINUTE)),
('ord_003', 'ORD-20261119-003', 'rest_zaika_01', 'tbl_zaika_02', 'Rohit Mehra', '+91 98765 44444', 'served', 1475.00, 73.75, 36.88, 200.00, 1385.63, 'WELCOME20', 'Cut naan into 4 pieces.', DATE_SUB(NOW(), INTERVAL 62 MINUTE)),
('ord_004', 'ORD-20261119-004', 'rest_zaika_01', 'tbl_zaika_04', 'Simran Kaur', '+91 98765 55555', 'completed', 2150.00, 107.50, 53.75, 100.00, 2211.25, 'ROYAL100', 'Anniversary celebration table.', DATE_SUB(NOW(), INTERVAL 140 MINUTE))
ON DUPLICATE KEY UPDATE `status`=VALUES(`status`);

-- 18. Order Items
INSERT INTO `order_items` (`id`, `order_id`, `menu_item_id`, `kitchen_station_id`, `item_name`, `quantity`, `unit_price`, `customization_notes`, `addons_total`, `total_price`, `status`) VALUES
('oi_01', 'ord_001', 'item_04', 'ks_zaika_main', 'Paneer Butter Masala', 1, 395.00, 'Spice: Medium Desi Heat | Addon: Extra Makhani Gravy Bowl', 40.00, 435.00, 'preparing'),
('oi_02', 'ord_001', 'item_05', 'ks_zaika_main', 'Royal Murgh Makhani (Butter Chicken)', 1, 485.00, 'Spice: Mild Silk Cream', 0.00, 485.00, 'preparing'),
('oi_03', 'ord_001', 'item_09', 'ks_zaika_tandoor', 'Garlic Butter Naan', 2, 95.00, 'Crisp from oven', 0.00, 190.00, 'ready'),
('oi_04', 'ord_001', 'item_14', 'ks_zaika_beverage', 'Kesari Mango Lassi', 1, 165.00, 'Chilled', 0.00, 165.00, 'ready'),
('oi_05', 'ord_002', 'item_01', 'ks_zaika_tandoor', 'Angara Paneer Tikka', 1, 345.00, 'Extra mint chutney', 0.00, 345.00, 'ready'),
('oi_06', 'ord_002', 'item_12', 'ks_zaika_main', 'Hyderabadi Dum Chicken Biryani', 1, 495.00, 'With burani raita', 0.00, 495.00, 'ready')
ON DUPLICATE KEY UPDATE `status`=VALUES(`status`);

-- 19. Waiter Requests (Call Waiter Live Queue)
INSERT INTO `waiter_requests` (`id`, `restaurant_id`, `table_id`, `request_type`, `notes`, `status`, `assigned_waiter_id`, `created_at`) VALUES
('wr_01', 'rest_zaika_01', 'tbl_zaika_05', 'water', 'Chilled water bottle requested', 'pending', 'user_waiter_01', DATE_SUB(NOW(), INTERVAL 4 MINUTE)),
('wr_02', 'rest_zaika_01', 'tbl_zaika_01', 'cutlery', 'Need extra soup spoons and quarter plates', 'accepted', 'user_waiter_01', DATE_SUB(NOW(), INTERVAL 12 MINUTE)),
('wr_03', 'rest_zaika_01', 'tbl_zaika_02', 'bill', 'Requesting printed tax invoice', 'pending', 'user_waiter_01', DATE_SUB(NOW(), INTERVAL 2 MINUTE))
ON DUPLICATE KEY UPDATE `status`=VALUES(`status`);

-- 20. Spice Quiz Questions (Interactive Customer Engagement)
INSERT INTO `quiz_questions` (`id`, `restaurant_id`, `category`, `question`, `option_a`, `option_b`, `option_c`, `option_d`, `correct_option`, `explanation`) VALUES
('qz_01', 'rest_zaika_01', 'Spice Quiz', 'Which spice is traditionally known as the "King of Spices" in ancient Indian trade?', 'Black Pepper', 'Cardamom', 'Clove', 'Cumin', 'a', 'Black Pepper (Kali Mirch) was prized as black gold in ancient Malabar trade routes.'),
('qz_02', 'rest_zaika_01', 'Spice Quiz', 'What gives Butter Chicken and Dal Bukhara its iconic deep red hue without high burning pungency?', 'Kashmiri Deghi Mirch', 'Ghost Pepper Bhut Jolokia', 'Guntur Chili', 'Paprika Powder', 'a', 'Kashmiri red chilies provide vibrant ruby red color and mild sweetness rather than blistering heat.'),
('qz_03', 'rest_zaika_01', 'Spice Quiz', 'From which flower is royal Saffron (Kesar) harvested?', 'Crocus Sativus', 'Marigold', 'Lotus', 'Jasmine', 'a', 'Saffron threads are the delicate dried stigmas of the purple Crocus sativus blossom, handpicked in Kashmir.'),
('qz_04', 'rest_zaika_01', 'Spice Quiz', 'What chemical compound is responsible for the tongue-tingling burning sensation in hot chilies?', 'Capsaicin', 'Piperine', 'Curcumin', 'Allicin', 'a', 'Capsaicin triggers thermal heat receptors on human taste buds, releasing endorphins!'),
('qz_05', 'rest_zaika_01', 'Spice Quiz', 'In classic tandoor clay ovens, what temperature can charcoal heating reach?', '450°C to 480°C', '120°C', '200°C', '300°C', 'a', 'Traditional clay tandoors reach upwards of 450°C to 480°C, searing meats instantly and locking in juices.')
ON DUPLICATE KEY UPDATE `question`=VALUES(`question`);

-- 21. Reviews
INSERT INTO `reviews` (`id`, `restaurant_id`, `order_id`, `table_id`, `customer_name`, `is_anonymous`, `overall_rating`, `food_rating`, `service_rating`, `ambience_rating`, `comments`, `created_at`) VALUES
('rev_01', 'rest_zaika_01', 'ord_004', 'tbl_zaika_04', 'Simran Kaur', FALSE, 5, 5, 5, 5, 'The Butter Chicken and Cheese Garlic Naan were mind blowing! QR ordering was super fast and convenient.', DATE_SUB(NOW(), INTERVAL 2 HOUR)),
('rev_02', 'rest_zaika_01', 'ord_003', 'tbl_zaika_02', 'Rohit Mehra', FALSE, 4, 5, 4, 4, 'Excellent Dal Makhani and smooth mocktails. Loved playing the Spice Quiz at our table while waiting.', DATE_SUB(NOW(), INTERVAL 1 DAY)),
('rev_03', 'rest_zaika_01', NULL, 'tbl_zaika_06', 'Ananya Deshmukh', TRUE, 5, 5, 5, 5, 'Best dining experience in Connaught Place. Waiter call feature was attended to within 2 minutes!', DATE_SUB(NOW(), INTERVAL 2 DAY))
ON DUPLICATE KEY UPDATE `comments`=VALUES(`comments`);
