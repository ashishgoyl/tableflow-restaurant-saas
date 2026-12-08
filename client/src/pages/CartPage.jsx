import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { ArrowLeft, Trash2, Plus, Minus, Tag, ShoppingBag, Utensils } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import api from '../services/api';
import { playSuccessFanfare } from '../utils/soundEffects';

export default function CartPage() {
  const { restaurantSlug } = useParams();
  const navigate = useNavigate();
  const {
    cartItems,
    updateQuantity,
    removeFromCart,
    clearCart,
    subtotal,
    discountAmount,
    taxAmount,
    serviceChargeAmount,
    grandTotal,
    tableNumber,
    setTableNumber,
    appliedCoupon,
    applyCoupon,
    removeCoupon,
    customerName,
    setCustomerName,
    customerPhone,
    setCustomerPhone
  } = useCart();

  const { addToast } = useToast();
  const [couponInput, setCouponInput] = useState('');
  const [availableCoupons, setAvailableCoupons] = useState([]);
  const [validatingCoupon, setValidatingCoupon] = useState(false);
  const [orderNotes, setOrderNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const slug = restaurantSlug || 'zaika';
    api.get('/coupons/public', { params: { restaurantSlug: slug } })
      .then(res => {
        if (res.data.success) {
          setAvailableCoupons(res.data.coupons || []);
        }
      })
      .catch(() => {});
  }, [restaurantSlug]);

  const handleApplyCoupon = async (codeToApply) => {
    const code = (codeToApply || couponInput).trim().toUpperCase();
    if (!code) return;

    setValidatingCoupon(true);
    try {
      const res = await api.post('/coupons/validate', {
        code,
        restaurantSlug: restaurantSlug || 'zaika',
        orderAmount: subtotal
      });

      if (res.data.success) {
        applyCoupon(res.data.coupon);
        setCouponInput('');
        addToast({
          title: 'Coupon applied',
          message: res.data.message,
          type: 'success'
        });
      }
    } catch (err) {
      addToast({
        title: 'Coupon error',
        message: err.response?.data?.message || 'Invalid coupon code.',
        type: 'error'
      });
    } finally {
      setValidatingCoupon(false);
    }
  };

  const handlePlaceOrder = async () => {
    if (cartItems.length === 0) return;

    if (!customerName?.trim() || !customerPhone?.trim()) {
      addToast({
        title: 'Details required',
        message: 'Please enter your name and phone number before placing the order.',
        type: 'error'
      });
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        restaurantSlug: restaurantSlug || 'zaika',
        tableNumber: tableNumber || 'T01',
        customerName: customerName.trim(),
        customerPhone: customerPhone.trim(),
        items: cartItems.map(item => ({
          id: item.id,
          name: item.name,
          quantity: item.quantity,
          selectedCustomizations: item.selectedCustomizations,
          selectedAddons: item.selectedAddons,
          specialInstructions: item.specialInstructions
        })),
        couponCode: appliedCoupon ? appliedCoupon.code : null,
        orderNotes
      };

      const res = await api.post('/orders', payload);
      if (res.data.success) {
        try {
          const slug = restaurantSlug || 'zaika';
          const storageKey = `tableflow_my_orders_${slug}`;
          const existing = JSON.parse(localStorage.getItem(storageKey) || '[]');
          const savedOrder = {
            ...res.data.order,
            items: res.data.order.items || cartItems.map(ci => ({
              id: ci.cartItemId,
              itemName: ci.name,
              quantity: ci.quantity,
              unitPrice: ci.unitPrice,
              totalPrice: ci.totalPrice
            }))
          };
          const updated = [savedOrder, ...existing.filter(o => o.id !== savedOrder.id)].slice(0, 30);
          localStorage.setItem(storageKey, JSON.stringify(updated));
        } catch (e) {}

        playSuccessFanfare();
        clearCart();
        addToast({
          title: 'Order sent to kitchen',
          message: `Order #${res.data.order.orderNumber} placed for Table ${tableNumber}.`,
          type: 'success',
          sound: 'order'
        });
        navigate(`/restaurant/${restaurantSlug || 'zaika'}/order/${res.data.order.id}?table=${tableNumber}`);
      }
    } catch (err) {
      addToast({
        title: 'Order failed',
        message: err.response?.data?.message || 'Unable to place order. Please try again.',
        type: 'error'
      });
    } finally {
      setSubmitting(false);
    }
  };

  if (cartItems.length === 0) {
    return (
      <div className="p-6 text-center py-20 space-y-4">
        <div className="w-12 h-12 rounded-full bg-[#18181c] border border-[#27272f] flex items-center justify-center mx-auto text-zinc-500">
          <ShoppingBag className="w-5 h-5" />
        </div>
        <div>
          <h3 className="text-base font-semibold text-zinc-200">Your cart is empty</h3>
          <p className="text-xs text-zinc-500 mt-0.5">Explore the menu to select dishes for your table.</p>
        </div>
        <Link
          to={`/restaurant/${restaurantSlug || 'zaika'}/menu?table=${tableNumber}`}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#18181c] border border-[#27272f] text-zinc-200 text-xs font-medium hover:bg-[#232328] transition"
        >
          <Utensils className="w-3.5 h-3.5" />
          <span>Browse menu</span>
        </Link>
      </div>
    );
  }

  return (
    <div className="p-4 space-y-3.5">
      {/* Top Bar */}
      <div className="flex items-center justify-between pb-2 border-b border-[#1e1e24]">
        <Link
          to={`/restaurant/${restaurantSlug || 'zaika'}/menu?table=${tableNumber}`}
          className="flex items-center gap-1.5 text-xs text-zinc-400 hover:text-zinc-200 transition"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to menu</span>
        </Link>
        <button
          onClick={clearCart}
          className="text-xs text-zinc-500 hover:text-rose-400 transition"
        >
          Clear cart
        </button>
      </div>

      {/* Table confirmation card */}
      <div className="p-3 rounded-lg bg-[#141417] border border-[#202025] flex items-center justify-between">
        <div>
          <span className="text-[10px] font-medium text-zinc-500 uppercase tracking-wider">Dining Table</span>
          <p className="text-sm font-semibold text-zinc-200 font-mono">Table {tableNumber}</p>
        </div>
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={tableNumber}
            onChange={(e) => setTableNumber(e.target.value.toUpperCase())}
            className="w-14 px-2 py-1 bg-[#101012] border border-[#2a2a32] rounded text-center text-xs font-mono font-medium text-zinc-200 focus:outline-none"
            title="Edit Table Number"
          />
        </div>
      </div>

      {/* Cart Items List */}
      <div className="space-y-2">
        <h3 className="text-[11px] font-medium uppercase tracking-wider text-zinc-400">
          Items ({cartItems.length})
        </h3>

        {cartItems.map((item) => (
          <div
            key={item.cartItemId}
            className="p-3 rounded-lg bg-[#141417] border border-[#202025] space-y-2.5"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1.5 mb-0.5">
                  <span
                    className={`w-3 h-3 rounded-sm border flex items-center justify-center ${
                      item.isVeg ? 'border-emerald-600' : 'border-rose-600'
                    }`}
                  >
                    <span className={`w-1 h-1 rounded-full ${item.isVeg ? 'bg-emerald-500' : 'bg-rose-500'}`} />
                  </span>
                  <h4 className="font-medium text-xs text-zinc-200 truncate">{item.name}</h4>
                </div>

                {/* Customizations tags */}
                {item.selectedCustomizations && item.selectedCustomizations.length > 0 && (
                  <div className="flex flex-wrap gap-1 mt-1">
                    {item.selectedCustomizations.map((c, i) => (
                      <span key={i} className="text-[10px] text-zinc-400 bg-[#1c1c22] px-1.5 py-0.5 rounded border border-[#282830]">
                        {c.optionName}
                      </span>
                    ))}
                  </div>
                )}

                {/* Addons tags */}
                {item.selectedAddons && item.selectedAddons.length > 0 && (
                  <div className="flex flex-wrap gap-1 mt-1">
                    {item.selectedAddons.map((a, i) => (
                      <span key={i} className="text-[10px] text-emerald-400 bg-emerald-950/30 px-1.5 py-0.5 rounded border border-emerald-700/30 font-mono">
                        +{a.name} (₹{a.price})
                      </span>
                    ))}
                  </div>
                )}

                {item.specialInstructions && (
                  <p className="text-[11px] text-zinc-400 italic mt-1">
                    "{item.specialInstructions}"
                  </p>
                )}
              </div>

              <span className="font-medium text-xs text-zinc-200 font-mono">
                ₹{item.totalPrice}
              </span>
            </div>

            {/* Quantity Controls & Delete */}
            <div className="flex items-center justify-between pt-2 border-t border-[#1c1c22]">
              <button
                onClick={() => removeFromCart(item.cartItemId)}
                className="text-zinc-500 hover:text-rose-400 text-[11px] flex items-center gap-1 transition"
              >
                <Trash2 className="w-3 h-3" />
                <span>Remove</span>
              </button>

              <div className="flex items-center bg-[#101012] border border-[#25252c] rounded p-0.5">
                <button
                  onClick={() => updateQuantity(item.cartItemId, -1)}
                  className="w-6 h-6 rounded hover:bg-[#1f1f26] text-zinc-400 flex items-center justify-center transition"
                >
                  <Minus className="w-3 h-3" />
                </button>
                <span className="w-6 text-center font-mono font-medium text-xs text-zinc-200">{item.quantity}</span>
                <button
                  onClick={() => updateQuantity(item.cartItemId, 1)}
                  className="w-6 h-6 rounded hover:bg-[#1f1f26] text-zinc-400 flex items-center justify-center transition"
                >
                  <Plus className="w-3 h-3" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Coupon Box */}
      <div className="p-3 rounded-lg bg-[#141417] border border-[#202025] space-y-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <Tag className="w-3.5 h-3.5 text-zinc-400" />
            <h4 className="text-[11px] font-medium text-zinc-300 uppercase tracking-wider">Promo Code</h4>
          </div>
          {appliedCoupon && (
            <button
              onClick={removeCoupon}
              className="text-[11px] text-zinc-400 hover:text-rose-400"
            >
              Remove
            </button>
          )}
        </div>

        {appliedCoupon ? (
          <div className="flex items-center justify-between p-2 rounded bg-emerald-950/30 border border-emerald-600/30 text-emerald-300 text-xs font-mono">
            <span>Applied: {appliedCoupon.code}</span>
            <span>-₹{discountAmount}</span>
          </div>
        ) : (
          <div>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Enter coupon code"
                value={couponInput}
                onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                className="flex-1 px-3 py-1.5 bg-[#101012] border border-[#232328] focus:border-zinc-500 rounded text-xs text-zinc-200 placeholder-zinc-500 font-mono uppercase focus:outline-none"
              />
              <button
                type="button"
                onClick={() => handleApplyCoupon()}
                disabled={validatingCoupon}
                className="px-3 py-1.5 rounded bg-[#1f1f26] hover:bg-[#282832] text-zinc-200 text-xs font-medium transition disabled:opacity-50"
              >
                {validatingCoupon ? 'Checking...' : 'Apply'}
              </button>
            </div>

            {/* Restaurant's Active Coupons */}
            {availableCoupons.length > 0 && (
              <div className="flex items-center gap-1.5 mt-2 overflow-x-auto no-scrollbar">
                <span className="text-[10px] text-zinc-500 flex-shrink-0">Available:</span>
                {availableCoupons.map(cpn => (
                  <button
                    key={cpn.id}
                    type="button"
                    onClick={() => handleApplyCoupon(cpn.code)}
                    className="px-2 py-0.5 rounded bg-[#1a1a20] border border-[#292934] text-zinc-300 text-[10px] font-mono hover:border-zinc-500 flex-shrink-0"
                  >
                    {cpn.code} ({cpn.discountType === 'percentage' ? `-${cpn.discountValue}%` : `-₹${cpn.discountValue}`}{cpn.minOrderAmount > 0 ? ` • Min ₹${cpn.minOrderAmount}` : ''})
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Diner Details */}
      <div className="p-3 rounded-lg bg-[#141417] border border-[#202025] space-y-2">
        <h4 className="text-[11px] font-medium text-zinc-300 uppercase tracking-wider">Your Details</h4>
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="block text-[10px] text-zinc-500 mb-1">Name *</label>
            <input
              type="text"
              placeholder="Your name"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              className="w-full px-2.5 py-1.5 bg-[#101012] border border-[#232328] focus:border-zinc-500 rounded text-xs text-zinc-200 placeholder-zinc-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-[10px] text-zinc-500 mb-1">Phone *</label>
            <input
              type="tel"
              placeholder="Phone number"
              value={customerPhone}
              onChange={(e) => setCustomerPhone(e.target.value)}
              className="w-full px-2.5 py-1.5 bg-[#101012] border border-[#232328] focus:border-zinc-500 rounded text-xs text-zinc-200 placeholder-zinc-500 font-mono focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* Special Kitchen Notes */}
      <div>
        <label className="block text-[11px] font-medium uppercase tracking-wider text-zinc-400 mb-1">
          Kitchen notes (Optional)
        </label>
        <textarea
          rows={2}
          placeholder="e.g. Serve starters first, less spicy..."
          value={orderNotes}
          onChange={(e) => setOrderNotes(e.target.value)}
          className="w-full px-3 py-2 bg-[#121215] border border-[#232328] focus:border-zinc-500 rounded-lg text-xs text-zinc-200 placeholder-zinc-500 focus:outline-none resize-none"
        />
      </div>

      {/* Bill Breakdown Summary */}
      <div className="p-3.5 rounded-lg bg-[#141417] border border-[#202025] space-y-1.5 text-xs">
        <h4 className="font-medium text-zinc-300 uppercase tracking-wider text-[11px] mb-1.5">Order Summary</h4>

        <div className="flex justify-between text-zinc-400">
          <span>Subtotal</span>
          <span className="text-zinc-200 font-mono">₹{subtotal.toFixed(2)}</span>
        </div>

        {discountAmount > 0 && (
          <div className="flex justify-between text-emerald-400 font-mono">
            <span>Discount</span>
            <span>-₹{discountAmount.toFixed(2)}</span>
          </div>
        )}

        <div className="flex justify-between text-zinc-400">
          <span>Taxes (5% GST)</span>
          <span className="text-zinc-200 font-mono">₹{taxAmount.toFixed(2)}</span>
        </div>

        <div className="flex justify-between text-zinc-400">
          <span>Service charge (2.5%)</span>
          <span className="text-zinc-200 font-mono">₹{serviceChargeAmount.toFixed(2)}</span>
        </div>

        <div className="pt-2 border-t border-[#1e1e24] flex justify-between font-semibold text-zinc-100">
          <span>Total</span>
          <span className="text-sm text-[#d9531e] font-mono">₹{grandTotal.toFixed(2)}</span>
        </div>
      </div>

      {/* Confirm & Send to Kitchen Button */}
      <button
        onClick={handlePlaceOrder}
        disabled={submitting}
        className="w-full py-3 px-4 rounded-lg bg-[#d9531e] hover:bg-[#c24413] text-white font-medium text-xs transition active:translate-y-px disabled:opacity-50 flex items-center justify-between"
      >
        <span>{submitting ? 'Placing order...' : 'Confirm order'}</span>
        <span className="font-mono">₹{grandTotal.toFixed(2)} →</span>
      </button>
    </div>
  );
}
