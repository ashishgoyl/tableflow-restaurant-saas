import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Clock, CheckCircle2, Gamepad2, Receipt, ArrowLeft, MessageSquare, AlertCircle } from 'lucide-react';
import api from '../services/api';
import { getSocket } from '../services/socket';
import { useToast } from '../context/ToastContext';
import { playOrderChime } from '../utils/soundEffects';

export default function OrderTracker() {
  const { restaurantSlug, orderId } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const { addToast } = useToast();

  const STATUS_STEPS = [
    { key: 'pending', label: 'Order received', desc: 'Sent to station queue' },
    { key: 'accepted', label: 'Accepted', desc: 'Approved by chef' },
    { key: 'preparing', label: 'Preparing', desc: 'Cooking in kitchen' },
    { key: 'ready', label: 'Plated', desc: 'Ready for service' },
    { key: 'served', label: 'Served', desc: 'Delivered to table' }
  ];

  const fetchOrder = async () => {
    try {
      const res = await api.get(`/orders/${orderId}`);
      if (res.data.success) {
        setOrder(res.data.order);
        return;
      }
    } catch (e) {
      console.error('Failed to fetch order from API, checking local cache:', e);
    } finally {
      setLoading(false);
    }

    try {
      const slug = restaurantSlug || 'zaika';
      const localOrders = JSON.parse(localStorage.getItem(`tableflow_my_orders_${slug}`) || '[]');
      const found = localOrders.find(o => o.id === orderId);
      if (found) setOrder(found);
    } catch (e) {}
  };

  useEffect(() => {
    fetchOrder();

    // Listen to real-time status changes
    const socket = getSocket();
    const handleStatusUpdate = (data) => {
      if (data.orderId === orderId) {
        setOrder(prev => prev ? { ...prev, status: data.status } : prev);
        playOrderChime();
        addToast({
          title: 'Order updated',
          message: `Status: ${data.status.toUpperCase()}`,
          type: 'info',
          sound: 'order'
        });
      }
    };

    socket.on('order:status_update', handleStatusUpdate);
    return () => {
      socket.off('order:status_update', handleStatusUpdate);
    };
  }, [orderId]);

  if (loading) {
    return (
      <div className="p-4 space-y-3">
        <div className="h-32 rounded-xl bg-[#141417] animate-pulse" />
        <div className="h-48 rounded-xl bg-[#141417] animate-pulse" />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="p-8 text-center py-20 space-y-3">
        <AlertCircle className="w-8 h-8 text-rose-400 mx-auto" />
        <h3 className="font-semibold text-zinc-200 text-sm">Order not found</h3>
        <p className="text-xs text-zinc-500">Could not find order ID: {orderId}</p>
        <Link
          to={`/restaurant/${restaurantSlug || 'zaika'}/menu`}
          className="inline-block mt-2 px-3 py-1.5 rounded-lg bg-[#18181c] border border-[#27272f] text-xs font-medium text-zinc-200"
        >
          Return to menu
        </Link>
      </div>
    );
  }

  const currentStepIndex = STATUS_STEPS.findIndex(s => s.key === order.status);
  const activeIndex = currentStepIndex > -1 ? currentStepIndex : (order.status === 'completed' ? 4 : 0);

  return (
    <div className="p-4 space-y-3.5">
      {/* Top Bar */}
      <div className="flex items-center justify-between pb-2 border-b border-[#1e1e24]">
        <Link
          to={`/restaurant/${restaurantSlug || 'zaika'}/menu?table=${order.table?.tableNumber || 'T05'}`}
          className="flex items-center gap-1.5 text-xs text-zinc-400 hover:text-zinc-200 transition"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Menu</span>
        </Link>
        <div className="text-right">
          <span className="text-[10px] font-mono text-zinc-500 uppercase">Order ID</span>
          <p className="text-xs font-mono font-medium text-zinc-200">{order.orderNumber}</p>
        </div>
      </div>

      {/* Live Status Hero Banner */}
      <div className="p-4 rounded-xl bg-[#141417] border border-[#202025] space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
            <span className="text-[11px] font-medium uppercase tracking-wider text-emerald-400">
              Kitchen status
            </span>
          </div>
          <span className="px-2 py-0.5 rounded text-[11px] font-mono bg-[#18181c] border border-[#27272f] text-zinc-300">
            Table {order.table?.tableNumber || 'T05'}
          </span>
        </div>

        <div>
          <h2 className="text-lg font-semibold text-zinc-100 capitalize leading-tight">
            {order.status === 'preparing' ? 'Chef is preparing your meal' : order.status === 'ready' ? 'Plated & ready for service' : order.status === 'served' ? 'Served to your table' : 'Order received by kitchen'}
          </h2>
          <p className="text-xs text-zinc-400 mt-0.5">
            {order.status === 'preparing' ? 'Dishes are being cooked at their designated stations.' : 'Updates synchronize automatically.'}
          </p>
        </div>

        {/* Progress Stepper */}
        <div className="space-y-3 pt-1">
          <div className="w-full h-1.5 rounded-full bg-[#1c1c22] overflow-hidden">
            <div
              className="h-full bg-[#d9531e] transition-all duration-500"
              style={{ width: `${Math.min(100, Math.max(20, (activeIndex + 1) * 20))}%` }}
            />
          </div>

          <div className="space-y-2.5 pt-1">
            {STATUS_STEPS.map((step, idx) => {
              const isPast = idx < activeIndex;
              const isCurrent = idx === activeIndex;

              return (
                <div key={step.key} className="flex items-start gap-2.5">
                  <div
                    className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-mono flex-shrink-0 mt-0.5 transition ${
                      isPast
                        ? 'bg-emerald-600 text-white'
                        : isCurrent
                        ? 'bg-[#d9531e] text-white font-medium'
                        : 'bg-[#1e1e24] text-zinc-500'
                    }`}
                  >
                    {isPast ? <CheckCircle2 className="w-3.5 h-3.5" /> : idx + 1}
                  </div>
                  <div>
                    <p className={`text-xs leading-tight ${isCurrent ? 'text-zinc-100 font-medium' : isPast ? 'text-zinc-300' : 'text-zinc-500'}`}>
                      {step.label}
                    </p>
                    <p className="text-[11px] text-zinc-500 leading-tight mt-0.5">{step.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Entertainment Banner while waiting */}
      <Link
        to={`/restaurant/${restaurantSlug || 'zaika'}/game?table=${order.table?.tableNumber || 'T05'}`}
        className="flex items-center justify-between p-3 rounded-lg bg-[#141417] border border-[#202025] hover:border-[#2e2e36] text-zinc-200 transition"
      >
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-[#18181c] border border-[#27272f] flex items-center justify-center text-amber-500">
            <Gamepad2 className="w-4 h-4" />
          </div>
          <div>
            <h4 className="text-xs font-medium text-zinc-200">Table Spice Quiz</h4>
            <p className="text-[11px] text-zinc-500">Play food trivia while food is cooking</p>
          </div>
        </div>
        <span className="text-xs text-zinc-400 font-medium">Play →</span>
      </Link>

      {/* Ordered Items Summary */}
      <div className="p-3.5 rounded-lg bg-[#141417] border border-[#202025] space-y-2">
        <h4 className="text-[11px] font-medium text-zinc-400 uppercase tracking-wider">
          Ordered Dishes ({order.items?.length || 0})
        </h4>

        <div className="divide-y divide-[#1c1c22]">
          {order.items?.map((item) => (
            <div key={item.id} className="py-2 first:pt-0 last:pb-0 flex items-start justify-between gap-3 text-xs">
              <div>
                <span className="font-medium text-zinc-200">{item.quantity}x {item.itemName}</span>
                {item.customizationNotes && (
                  <p className="text-[11px] text-zinc-400 mt-0.5 leading-relaxed">
                    {item.customizationNotes}
                  </p>
                )}
                {item.kitchenStation && (
                  <span className="inline-block mt-0.5 text-[10px] font-mono px-1.5 py-0.5 rounded bg-[#18181c] border border-[#27272f] text-zinc-400">
                    {item.kitchenStation.name}
                  </span>
                )}
              </div>
              <span className="text-zinc-300 font-mono">₹{item.totalPrice}</span>
            </div>
          ))}
        </div>

        <div className="pt-2 border-t border-[#1e1e24] flex justify-between text-xs font-semibold text-zinc-100">
          <span>Total</span>
          <span className="text-[#d9531e] font-mono">₹{order.totalAmount}</span>
        </div>
      </div>

      {/* Action shortcuts */}
      <div className="grid grid-cols-2 gap-2">
        <Link
          to={`/restaurant/${restaurantSlug || 'zaika'}/bill?table=${order.table?.tableNumber || 'T05'}`}
          className="py-2.5 px-3 rounded-lg bg-[#141417] border border-[#202025] text-zinc-200 text-xs font-medium flex items-center justify-center gap-1.5 hover:bg-[#1a1a20] transition"
        >
          <Receipt className="w-3.5 h-3.5 text-emerald-400" />
          <span>View Table Bill</span>
        </Link>

        <Link
          to={`/restaurant/${restaurantSlug || 'zaika'}/feedback?orderId=${order.id}`}
          className="py-2.5 px-3 rounded-lg bg-[#141417] border border-[#202025] text-zinc-200 text-xs font-medium flex items-center justify-center gap-1.5 hover:bg-[#1a1a20] transition"
        >
          <MessageSquare className="w-3.5 h-3.5 text-amber-400" />
          <span>Feedback</span>
        </Link>
      </div>
    </div>
  );
}
