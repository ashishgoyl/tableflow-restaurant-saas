import React, { useState, useEffect } from 'react';
import { Outlet, useSearchParams, useParams, Link, useLocation } from 'react-router-dom';
import { Bell, ShoppingBag, Gamepad2, Receipt, ArrowRight, Utensils, ClipboardList, User } from 'lucide-react';
import { useCart } from '../context/CartContext';
import CallWaiterModal from '../components/CallWaiterModal';
import { getSocket } from '../services/socket';
import api from '../services/api';

export default function CustomerLayout() {
  const { restaurantSlug } = useParams();
  const [searchParams] = useSearchParams();
  const location = useLocation();
  const tableParam = searchParams.get('table');

  const {
    restaurantSlug: currentSlug,
    setRestaurantSlug,
    tableNumber,
    setTableNumber,
    cartItems,
    subtotal,
    itemCount,
    customerName,
    setCustomerName,
    customerPhone,
    setCustomerPhone
  } = useCart();

  const [waiterModalOpen, setWaiterModalOpen] = useState(false);
  const [restaurantName, setRestaurantName] = useState('');
  const [showGuestModal, setShowGuestModal] = useState(() => {
    return !localStorage.getItem('tableflow_customer_name') || !localStorage.getItem('tableflow_customer_phone');
  });
  const [guestNameInput, setGuestNameInput] = useState(customerName || '');
  const [guestPhoneInput, setGuestPhoneInput] = useState(customerPhone || '');

  const handleSaveGuestDetails = (e) => {
    e.preventDefault();
    if (!guestNameInput.trim() || !guestPhoneInput.trim()) return;
    setCustomerName(guestNameInput.trim());
    setCustomerPhone(guestPhoneInput.trim());
    setShowGuestModal(false);
  };

  useEffect(() => {
    if (restaurantSlug) {
      setRestaurantSlug(restaurantSlug);
    }
    if (tableParam) {
      setTableNumber(tableParam);
    }
  }, [restaurantSlug, tableParam]);

  useEffect(() => {
    const slug = restaurantSlug || 'zaika';
    api.get(`/restaurants/${slug}`)
      .then(res => {
        if (res.data.success && res.data.restaurant?.name) {
          setRestaurantName(res.data.restaurant.name);
        }
      })
      .catch(() => {});
  }, [restaurantSlug]);

  // Connect to table socket room
  useEffect(() => {
    const socket = getSocket();
    if (restaurantSlug && tableNumber) {
      socket.emit('join:table', {
        restaurantId: restaurantSlug,
        tableNumber
      });
    }
  }, [restaurantSlug, tableNumber]);

  const isCartPage = location.pathname.includes('/cart');
  const isOrderPage = location.pathname.includes('/order');
  const isBillPage = location.pathname.includes('/bill');

  return (
    <div className="min-h-screen bg-[#0e0e10] text-zinc-100 flex flex-col max-w-md mx-auto relative border-x border-[#1e1e24]">
      {/* Table Banner Header */}
      <header className="sticky top-0 z-30 bg-[#0e0e10]/95 backdrop-blur-md border-b border-[#1e1e24] px-4 py-3 flex items-center justify-between">
        <Link to={`/restaurant/${restaurantSlug || 'zaika'}/menu?table=${tableNumber}`} className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-[#18181c] border border-[#27272f] flex items-center justify-center text-zinc-200">
            <Utensils className="w-4 h-4 text-[#d9531e]" />
          </div>
          <div>
            <h1 className="font-semibold text-sm text-zinc-100 leading-tight">
              {restaurantName || (restaurantSlug === 'zaika' ? 'Zaika Royal Dining' : (restaurantSlug ? restaurantSlug.replace(/-/g, ' ') : 'TableFlow'))}
            </h1>
            <div className="flex items-center gap-1.5 mt-0.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              <span className="text-[11px] font-medium text-zinc-400 font-mono">
                Table {tableNumber || 'T01'}
              </span>
            </div>
          </div>
        </Link>

        {/* Header Action Buttons */}
        <div className="flex items-center gap-1.5">
          {/* Order History link */}
          <Link
            to={`/restaurant/${restaurantSlug || 'zaika'}/orders?table=${tableNumber}`}
            className="p-2 rounded-lg bg-[#141417] border border-[#232328] text-zinc-400 hover:text-zinc-200 hover:border-[#2e2e36] transition"
            title="Order History"
          >
            <ClipboardList className="w-4 h-4 text-[#FF8A50]" />
          </Link>

          {/* Game Shortcut */}
          <Link
            to={`/restaurant/${restaurantSlug || 'zaika'}/game?table=${tableNumber}`}
            className="p-2 rounded-lg bg-[#141417] border border-[#232328] text-zinc-400 hover:text-zinc-200 hover:border-[#2e2e36] transition"
            title="Spice Quiz"
          >
            <Gamepad2 className="w-4 h-4 text-amber-500" />
          </Link>

          {/* Table Bill link */}
          <Link
            to={`/restaurant/${restaurantSlug || 'zaika'}/bill?table=${tableNumber}`}
            className="p-2 rounded-lg bg-[#141417] border border-[#232328] text-zinc-400 hover:text-zinc-200 hover:border-[#2e2e36] transition"
            title="View Bill"
          >
            <Receipt className="w-4 h-4 text-emerald-400" />
          </Link>

          {/* Call Waiter Button */}
          <button
            onClick={() => setWaiterModalOpen(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#18181c] border border-[#2e2e36] hover:border-[#3e3e48] text-zinc-200 text-xs font-medium transition active:translate-y-px"
          >
            <Bell className="w-3.5 h-3.5 text-[#d9531e]" />
            <span>Call Waiter</span>
          </button>
        </div>
      </header>

      {/* Main Screen Content */}
      <main className="flex-1 pb-24">
        <Outlet />
      </main>

      {/* Floating Bottom Cart Bar */}
      {itemCount > 0 && !isCartPage && (
        <div className="fixed bottom-0 left-0 right-0 max-w-md mx-auto p-3.5 z-30 pointer-events-none">
          <Link
            to={`/restaurant/${restaurantSlug || 'zaika'}/cart?table=${tableNumber}`}
            className="pointer-events-auto flex items-center justify-between p-3.5 rounded-xl bg-[#d9531e] hover:bg-[#c24413] text-white shadow-elevated transition active:translate-y-px"
          >
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-black/20 flex items-center justify-center font-mono font-semibold text-xs">
                {itemCount}
              </div>
              <div>
                <p className="text-[11px] uppercase tracking-wider text-white/80 font-medium">Review Order</p>
                <p className="text-sm font-semibold font-mono">₹{subtotal.toFixed(2)}</p>
              </div>
            </div>

            <div className="flex items-center gap-1.5 font-medium text-xs bg-black/20 px-3 py-1.5 rounded-lg">
              <span>View Cart</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </div>
          </Link>
        </div>
      )}

      {/* Call Waiter Modal */}
      <CallWaiterModal
        isOpen={waiterModalOpen}
        onClose={() => setWaiterModalOpen(false)}
        restaurantSlug={restaurantSlug || 'zaika'}
        tableNumber={tableNumber || 'T01'}
      />

      {/* Guest Name & Phone Prompt on Opening Menu */}
      {showGuestModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <form
            onSubmit={handleSaveGuestDetails}
            className="w-full max-w-sm bg-[#141417] border border-[#27272f] rounded-2xl p-5 shadow-2xl space-y-4"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#d9531e]/15 border border-[#d9531e]/30 flex items-center justify-center text-[#d9531e]">
                <User className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-zinc-100">
                  Welcome to {restaurantName || (restaurantSlug ? restaurantSlug.replace(/-/g, ' ') : 'TableFlow')}
                </h3>
                <p className="text-[11px] text-zinc-400 font-mono">
                  Table {tableNumber || 'T01'} • Enter your details to order
                </p>
              </div>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-[11px] font-medium text-zinc-400 mb-1">Your Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Rahul Sharma"
                  value={guestNameInput}
                  onChange={(e) => setGuestNameInput(e.target.value)}
                  className="w-full px-3 py-2 bg-[#101012] border border-[#25252c] focus:border-[#d9531e] rounded-lg text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-zinc-400 mb-1">Phone Number *</label>
                <input
                  type="tel"
                  required
                  placeholder="e.g. 9876543210"
                  value={guestPhoneInput}
                  onChange={(e) => setGuestPhoneInput(e.target.value)}
                  className="w-full px-3 py-2 bg-[#101012] border border-[#25252c] focus:border-[#d9531e] rounded-lg text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none font-mono"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-[#d9531e] hover:bg-[#c24413] text-white text-xs font-semibold transition"
            >
              Continue to Menu
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
