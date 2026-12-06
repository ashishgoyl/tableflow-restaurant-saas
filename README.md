# TableFlow — Smart Restaurant Management & QR-Based Ordering SaaS Platform

A modern, production-grade, multi-tenant digital dining and restaurant operating system built with **React (Vite) + Tailwind CSS**, **Node.js + Express**, **MySQL / Sequelize**, and **Socket.IO** real-time bidirectional communication.

Inspired by luxury dining management platforms, TableFlow features a dark aesthetic (`#090909`), glowing amber-orange accents (`#FF642D`), mobile-first QR dining menus, multi-station Kitchen Display Systems (KDS), waiter floor alerts, interactive graphical floor maps, split-billing, and customer table entertainment.

---

## 🚀 Key Modules & Architecture

### 1. Customer Web Application (Mobile-First QR Dining)
- **Zero-App Table Scanning**: Guests scan their assigned table QR tent (`/restaurant/:restaurantSlug/menu?table=T05`).
- **Interactive Digital Menu**: Live search, vegetarian/non-vegetarian filter, bestsellers, spice level meters, preparation times, and dish imagery.
- **Dynamic Allergen Filter**: Diners can toggle their personal allergens (Dairy, Nuts, Gluten, Soy, Eggs, Mustard) to receive live warning banners on affected dishes.
- **Food Customizations & Add-ons**: Choose spice intensities (Mild, Medium, Hot), add extra cheese (+₹30), gravies, butter, and write custom cooking instructions.
- **Promotions & Offers**: Apply promo codes (`WELCOME20`, `TASTY50`, `ROYAL100`) with live validation, taxes (CGST/SGST), and service charges.
- **Live Real-Time Order Tracking**: Stepper progress (Pending ➔ Accepted ➔ Preparing ➔ Ready ➔ Served ➔ Completed) with audio notifications.
- **Floating "Call Waiter" Button**: Request Water, Extra Cutlery, Server Assistance, Table Cleaning, or Bill with instant audible alert on the waiter floor dashboard.
- **Table Spice Quiz & Food Trivia**: Interactive multiplayer food quiz with score tracking and table leaderboard while waiting for food.
- **Split Billing & Digital Invoices**: Split bill equally (2 to 5 guests) or pay in full, add tips (5%, 10%, 15%), pay via UPI or Razorpay, and download/print digital tax receipts.
- **Diner Feedback & Star Ratings**: 1-5 star category ratings for food quality, waiter service, and ambience with optional anonymous posting.

### 2. Kitchen Display System (KDS)
- **Multi-Station Routing**:
  - `Main Kitchen`: Curries, gravies, and rice bowls
  - `Tandoor & Grill`: Charcoal-baked naans, rotis, and kebabs
  - `Beverage Bar`: Royal lassis, sodas, and teas
  - `Dessert Station`: Gulab jamun, rabri, and kulfi
- **Color-Coded Tickets**: High-visibility table numbers, preparation timers, special instructions, and prominent allergen warnings.
- **Item-Level Control**: Update individual dish status (`Preparing`, `Mark Ready`).
- **Whole Order Completion**: When all items are ready, the complete order transitions and automatically alerts waitstaff for pickup!
- **Print Kitchen Prep Ticket**: Browser-based ESC/POS style ticket printing.

### 3. Waiter & Floor Management
- **Live Floor Status**: Real-time table states (Available, Occupied, Reserved, Cleaning).
- **Instant Waiter Calls Queue**: Audio bell alerts when customers request water, plates, or assistance with Accept and Complete actions.
- **Ready-on-the-Pass Section**: Instant pickup alert when food is plated by chefs. Waiters click "Mark as Served" to update the diner's screen in real-time.
- **Interactive Floor Map**: Visual drag-and-drop table canvas with coordinate persistence, table inspection drawer, and capacity indicators.

### 4. Cashier & Billing Terminal (POS)
- **Table Bill Settlement**: Settle open table invoices with Cash, UPI, or Card recording.
- **Print Tax Invoices**: Official formatted tax invoices with GSTIN, breakdown, and timestamps.

### 5. Restaurant Owner & Admin Portal
- **Operational Dashboard**: Revenue over time, active orders, occupancy rates, average ticket size, and popular dish rankings powered by Recharts.
- **Menu Management**: Full CRUD for dishes, categories, spice levels, allergen tags, add-ons, customizations, and live sold-out/available toggles.
- **Table & QR Code Generator**: Generates high-resolution QR codes, PNG download, and printable table tent cards.
- **Kitchen Stations**: Setup and color-code dedicated prep stations.
- **Staff Accounts**: Manage role-based staff (Managers, Waiters, Kitchen Chefs, Cashiers).
- **Promotions**: Create coupons with percentage or flat discounts, min spend, and caps.
- **Analytics & Reporting**: Daily, weekly, monthly sales reports with CSV export.
- **Settings**: Operating hours, tax rates (GST), service charge, ordering rules, and brand styling.

### 6. SaaS Super Admin Dashboard
- **Tenant Management**: Multi-tenant restaurant directory with one-click suspend/activate.
- **Subscription Tiers**: Starter Free, Pro Growth, Elite Dining, and Chain Enterprise plans with automated feature gate limits.
- **Platform MRR & Metrics**: Centralized recurring revenue tracking.

---

## 🔑 Demo Login Accounts

The platform includes a built-in **1-Click Live Persona Switcher** on the login page (`/login`) for immediate exploration:

| Role | Demo Email | Password | Access Portal |
| :--- | :--- | :--- | :--- |
| **Super Admin** | `superadmin@tableflow.com` | `password123` | `/super-admin/dashboard` |
| **Restaurant Owner** | `owner@zaika.com` | `password123` | `/admin/dashboard` |
| **Floor Manager** | `manager@zaika.com` | `password123` | `/admin/dashboard` |
| **Kitchen Chef (KDS)** | `chef@zaika.com` | `password123` | `/staff/kitchen` |
| **Waiter Staff** | `waiter@zaika.com` | `password123` | `/staff/waiter` |
| **POS Cashier** | `cashier@zaika.com` | `password123` | `/staff/cashier` |
| **Customer (Table T05)** | *(Guest / No login needed)* | — | `/restaurant/zaika/menu?table=T05` |

---

## 🛠️ Technology Stack

- **Frontend**: React 18, Vite, Tailwind CSS, React Router DOM v6, Axios, Socket.IO Client, Recharts, Lucide React, Canvas Confetti.
- **Backend**: Node.js, Express.js, Socket.IO, JWT Authentication, bcryptjs, Multer, QRCode.
- **Database**: MySQL with Sequelize ORM (includes zero-config SQLite automatic fallback if MySQL daemon is not running locally).
- **Audio**: Web Audio API synthetic chimes (bell, order chime, fanfare) requiring zero external media files.

---

## 📁 Project Structure

```
restaurant/
├── client/                      # React 18 + Vite Frontend
│   ├── src/
│   │   ├── components/          # CallWaiterModal, ItemDetailsModal, AllergyFilterBar, etc.
│   │   ├── context/             # AuthContext, CartContext, ToastContext
│   │   ├── layouts/             # PublicLayout, CustomerLayout, AdminLayout, StaffLayout
│   │   ├── pages/               # CustomerMenu, CartPage, OrderTracker, SpiceQuiz,
│   │   │                        # KDS, WaiterDashboard, FloorMap, Analytics, etc.
│   │   ├── services/            # Axios API client, Socket.IO client
│   │   ├── utils/               # Web Audio API sound synthesis
│   │   ├── App.jsx              # All routes & protected layout routing
│   │   └── main.jsx
│   ├── tailwind.config.js       # Luxury dark theme colors (#090909, #FF642D)
│   └── package.json
│
├── server/                      # Node.js + Express Backend
│   ├── config/                  # Database configuration (MySQL + auto-fallback)
│   ├── controllers/             # Auth, Restaurant, Menu, Table, Order, Kitchen, Waiter, Payment
│   ├── middleware/              # JWT auth, multi-tenant isolation guard, error handler
│   ├── models/                  # 34 normalized Sequelize relational models & associations
│   ├── routes/                  # Express RESTful route modules
│   ├── sockets/                 # Socket.IO room event handlers
│   ├── utils/                   # Seed loader, QR generator, sound triggers
│   ├── src/server.js            # Express server + HTTP Socket.IO initialization
│   ├── .env                     # Environment variables
│   └── package.json
│
├── database/
│   ├── schema.sql               # Complete MySQL Relational Database Schema (36 tables)
│   └── seed.sql                 # Rich Indian fine-dining seed dataset (Zaika & Bella Roma)
│
├── package.json                 # Monorepo root scripts
└── README.md
```

---

## ⚙️ Quick Start & Installation

### Option 1: Start the Entire Application (Recommended)

1. Clone or open the project directory:
   ```bash
   cd restaurant
   ```

2. Start the unified server:
   ```bash
   npm start
   ```
   *The backend starts on `http://localhost:5001`, connects to MySQL (or automatically seeds SQLite if local MySQL is offline), and serves the complete production frontend bundle!*

3. Open your browser:
   - **Public Landing Page**: `http://localhost:5001/`
   - **Customer QR Menu (Table T05)**: `http://localhost:5001/restaurant/zaika/menu?table=T05`
   - **Kitchen Display System (KDS)**: `http://localhost:5001/staff/kitchen`
   - **Waiter Dashboard**: `http://localhost:5001/staff/waiter`
   - **Restaurant Admin**: `http://localhost:5001/admin/dashboard`
   - **Multi-Role Login**: `http://localhost:5001/login`

### Option 2: Full Development Mode (Hot Reloading)

1. **Start Backend**:
   ```bash
   cd server
   npm start
   ```

2. **Start Frontend (in a separate terminal)**:
   ```bash
   cd client
   npm run dev
   ```
   *Vite dev server starts on `http://localhost:5173` with instant HMR.*

---

## 🗄️ MySQL Database Setup (Optional for Dedicated Production)

If running a dedicated production MySQL server:

1. Create and seed the database using the provided SQL files:
   ```bash
   mysql -u root -p < database/schema.sql
   mysql -u root -p < database/seed.sql
   ```

2. Configure `server/.env`:
   ```ini
   DB_HOST=127.0.0.1
   DB_PORT=3306
   DB_USER=root
   DB_PASSWORD=your_mysql_password
   DB_NAME=restaurant_saas
   JWT_SECRET=super_secret_jwt_token_zaika_restaurant_saas_2026_key
   PORT=5001
   CLIENT_URL=http://localhost:5173
   ```

---

## 📜 Complete End-to-End Workflows

### Workflow A: Customer QR Table Ordering
1. Guest visits `/restaurant/zaika/menu?table=T05`.
2. Restaurant identity and Table T05 are automatically detected.
3. Guest toggles allergen filter (e.g. Nuts/Dairy), and affected dishes highlight amber warning tags.
4. Guest selects **Paneer Butter Masala**, chooses **Medium Desi Heat**, adds **Extra Makhani Gravy (+₹40)**, adds cooking instruction: *"Less oil, serve hot"*.
5. Guest adds dish to cart, enters promo code `WELCOME20`, and sees instant 20% discount.
6. Guest clicks **Confirm & Place Order**.
7. Order is saved in MySQL and dispatched in real-time to the kitchen with audio chime!
8. Guest screen transitions to `/restaurant/zaika/order/:id` with real-time preparation stepper.

### Workflow B: Kitchen Display Multi-Station Preparation
1. Order arrives at `/staff/kitchen` with an audible notification.
2. Station tabs filter dishes to the appropriate line (Tandoor receives naans, Main Kitchen receives curries).
3. Chef clicks **Accept & Start Prep**, then marks individual items **Ready**.
4. When all items are plated, order status becomes **Ready**, triggering a notification to waitstaff!

### Workflow C: Waiter Assistance & Food Serving
1. Guest taps **Call Waiter** floating button and selects **Need Water**.
2. Waiter Dashboard at `/staff/waiter` sounds an audible bell and highlights Table T05.
3. Waiter clicks **Accept**, visits table, and clicks **Done**.
4. When dishes are ready on the pass, waiter clicks **Mark as Served**.

### Workflow D: Bill Splitting & Digital Receipt
1. Guest visits `/restaurant/zaika/bill?table=T05`.
2. Full table invoice is calculated.
3. Guest chooses **Split Equally** for 2 guests (₹663.81 / person) and adds a 10% staff tip.
4. Guest selects payment method (UPI / Razorpay / Cash) and clicks **Pay**.
5. Payment is securely verified, table is marked for cleaning, and a printable tax invoice is generated at `/restaurant/zaika/receipt/:id`.
6. Guest rates dining experience with 5 stars and written review.
