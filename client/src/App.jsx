import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';

// Context Providers
import { ThemeProvider } from './context/ThemeContext';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { ToastProvider } from './context/ToastContext';

// Layouts
import PublicLayout from './layouts/PublicLayout';
import CustomerLayout from './layouts/CustomerLayout';
import AdminLayout from './layouts/AdminLayout';
import StaffLayout from './layouts/StaffLayout';
import SuperAdminLayout from './layouts/SuperAdminLayout';

// Public Pages
import LandingPage from './pages/LandingPage';
import AboutPage from './pages/AboutPage';
import ContactPage from './pages/ContactPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';

// Customer Pages
import CustomerMenu from './pages/CustomerMenu';
import CartPage from './pages/CartPage';
import OrderTracker from './pages/OrderTracker';
import CustomerOrdersPage from './pages/CustomerOrdersPage';
import SpiceQuizGame from './pages/SpiceQuizGame';
import TableBillPage from './pages/TableBillPage';
import DigitalReceiptPage from './pages/DigitalReceiptPage';
import CustomerFeedbackPage from './pages/CustomerFeedbackPage';

// Staff Operations Pages
import KitchenDisplaySystem from './pages/KitchenDisplaySystem';
import WaiterDashboard from './pages/WaiterDashboard';
import CashierDashboard from './pages/CashierDashboard';

// Restaurant Admin Pages
import AdminDashboard from './pages/AdminDashboard';
import InteractiveFloorMap from './pages/InteractiveFloorMap';
import OrderManagement from './pages/OrderManagement';
import MenuManagement from './pages/MenuManagement';
import CategoriesManagement from './pages/CategoriesManagement';
import TableManagement from './pages/TableManagement';
import KitchenStationsPage from './pages/KitchenStationsPage';
import StaffManagement from './pages/StaffManagement';
import CouponsManagement from './pages/CouponsManagement';
import ReviewsManagement from './pages/ReviewsManagement';
import AnalyticsPage from './pages/AnalyticsPage';
import RestaurantSettingsPage from './pages/RestaurantSettingsPage';

// Super Admin
import SuperAdminDashboard from './pages/SuperAdminDashboard';

export default function App() {
  return (
    <ThemeProvider>
      <ToastProvider>
        <AuthProvider>
          <CartProvider>
            <Routes>
            {/* Public Marketing Routes */}
            <Route element={<PublicLayout />}>
              <Route path="/" element={<LandingPage />} />
              <Route path="/pricing" element={<Navigate to="/" replace />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
            </Route>

            {/* Customer QR Dining Flow (Mobile-First Shell) */}
            <Route path="/restaurant/:restaurantSlug" element={<CustomerLayout />}>
              <Route index element={<Navigate to="menu" replace />} />
              <Route path="menu" element={<CustomerMenu />} />
              <Route path="cart" element={<CartPage />} />
              <Route path="order/:orderId" element={<OrderTracker />} />
              <Route path="orders" element={<CustomerOrdersPage />} />
              <Route path="game" element={<SpiceQuizGame />} />
              <Route path="bill" element={<TableBillPage />} />
              <Route path="receipt/:receiptId" element={<DigitalReceiptPage />} />
              <Route path="feedback" element={<CustomerFeedbackPage />} />
            </Route>

            {/* Staff Operational Terminals */}
            <Route path="/staff" element={<StaffLayout />}>
              <Route index element={<Navigate to="kitchen" replace />} />
              <Route path="kitchen" element={<KitchenDisplaySystem />} />
              <Route path="waiter" element={<WaiterDashboard />} />
              <Route path="cashier" element={<CashierDashboard />} />
            </Route>

            {/* Restaurant Owner & Admin Portal */}
            <Route path="/admin" element={<AdminLayout />}>
              <Route index element={<Navigate to="dashboard" replace />} />
              <Route path="dashboard" element={<AdminDashboard />} />
              <Route path="floor-map" element={<InteractiveFloorMap />} />
              <Route path="orders" element={<OrderManagement />} />
              <Route path="menu" element={<MenuManagement />} />
              <Route path="categories" element={<CategoriesManagement />} />
              <Route path="tables" element={<TableManagement />} />
              <Route path="stations" element={<KitchenStationsPage />} />
              <Route path="kitchen-stations" element={<KitchenStationsPage />} />
              <Route path="staff" element={<StaffManagement />} />
              <Route path="coupons" element={<CouponsManagement />} />
              <Route path="reviews" element={<ReviewsManagement />} />
              <Route path="analytics" element={<AnalyticsPage />} />
              <Route path="settings" element={<RestaurantSettingsPage />} />
            </Route>

            {/* Super Admin Platform HQ (Completely separate from Restaurant Admin) */}
            <Route path="/super-admin" element={<SuperAdminLayout />}>
              <Route index element={<Navigate to="dashboard" replace />} />
              <Route path="dashboard" element={<SuperAdminDashboard />} />
              <Route path="restaurants" element={<SuperAdminDashboard />} />
              <Route path="verifications" element={<SuperAdminDashboard />} />
              <Route path="billing" element={<SuperAdminDashboard />} />
            </Route>

            {/* Fallback route */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </CartProvider>
      </AuthProvider>
    </ToastProvider>
  </ThemeProvider>
  );
}
