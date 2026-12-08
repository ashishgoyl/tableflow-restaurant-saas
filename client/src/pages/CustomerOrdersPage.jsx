import React, { useState, useEffect, useMemo } from 'react';
import { useParams, useSearchParams, Link } from 'react-router-dom';
import {
  ArrowLeft,
  ClipboardList,
  Clock,
  CheckCircle2,
  XCircle,
  ChefHat,
  Receipt,
  ArrowRight,
  RefreshCw,
  Utensils
} from 'lucide-react';
import api from '../services/api';
import { useCart } from '../context/CartContext';
import { getSocket } from '../services/socket';

export default function CustomerOrdersPage() {
  const { restaurantSlug } = useParams();
  const [searchParams] = useSearchParams();
  const { tableNumber: ctxTable } = useCart();
  const tableNumber = searchParams.get('table') || ctxTable || 'T01';
  const slug = restaurantSlug || 'zaika';

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchTableOrders = async () => {
    const storageKey = `tableflow_my_orders_${slug}`;
    let localOrders = [];
    try {
      localOrders = JSON.parse(localStorage.getItem(storageKey) || '[]');
    } catch (e) {
      localOrders = [];
    }

    if (localOrders.length === 0) {
      setOrders([]);
      setLoading(false);
      return;
    }

    try {
      const orderIds = localOrders.map(o => o.id).filter(Boolean).join(',');
      const res = await api.get('/orders/table', {
        params: { restaurantSlug: slug, tableNumber, orderIds }
      });

      const serverOrders = res.data.success ? (res.data.orders || []) : [];
      const serverMap = new Map(serverOrders.map(o => [o.id, o]));

      // Merge: prefer live server order if found, otherwise keep local cached order
      const merged = localOrders.map(lo => serverMap.get(lo.id) || lo);
      setOrders(merged);
      try {
        localStorage.setItem(storageKey, JSON.stringify(merged));
      } catch (e) {}
    } catch (err) {
      console.error('Failed to fetch table order history:', err);
      setOrders(localOrders);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTableOrders();

    const socket = getSocket();
    const handleUpdate = () => {
      fetchTableOrders();
    };
    socket.on('order:status_update', handleUpdate);
    socket.on('order:new', handleUpdate);

    return () => {
      socket.off('order:status_update', handleUpdate);
      socket.off('order:new', handleUpdate);
    };
  }, [slug, tableNumber]);

  const activeOrders = useMemo(
    () => orders.filter(o => ['pending', 'accepted', 'preparing', 'ready', 'served'].includes(o.status)),
    [orders]
  );

  const pastOrders = useMemo(
    () => orders.filter(o => ['completed', 'cancelled'].includes(o.status)),
    [orders]
  );

  const getStatusBadge = (status) => {
    switch (status) {
      case 'pending':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/15 text-amber-400 border border-amber-500/30">
            <Clock className="w-3 h-3" /> Pending
          </span>
        );
      case 'accepted':
      case 'preparing':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#d9531e]/15 text-[#FF8A50] border border-[#d9531e]/30">
            <ChefHat className="w-3 h-3" /> Preparing
          </span>
        );
      case 'ready':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-cyan-500/15 text-cyan-300 border border-cyan-500/30">
            Plated & Ready
          </span>
        );
      case 'served':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-purple-500/15 text-purple-300 border border-purple-500/30">
            Served • Unpaid
          </span>
        );
      case 'completed':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
            <CheckCircle2 className="w-3 h-3" /> Paid
          </span>
        );
      case 'cancelled':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-500/15 text-rose-400 border border-rose-500/30">
            <XCircle className="w-3 h-3" /> Cancelled
          </span>
        );
      default:
        return (
          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-zinc-800 text-zinc-300 capitalize">
            {status}
          </span>
        );
    }
  };

  const renderOrderCard = (order) => (
    <div
      key={order.id}
      className="p-4 rounded-2xl bg-[#141417] border border-[#232328] space-y-3"
    >
      <div className="flex items-start justify-between gap-2">
        <div>
          <div className="flex items-center gap-2">
            <span className="font-mono font-bold text-xs text-zinc-100">
              #{order.orderNumber}
            </span>
            {getStatusBadge(order.status)}
          </div>
          <p className="text-[11px] text-zinc-500 mt-1">
            {new Date(order.createdAt).toLocaleString('en-IN', {
              day: 'numeric',
              month: 'short',
              hour: '2-digit',
              minute: '2-digit'
            })}
          </p>
        </div>
        <div className="text-right">
          <span className="text-sm font-bold font-mono text-zinc-100">
            ₹{parseFloat(order.totalAmount || 0).toFixed(2)}
          </span>
        </div>
      </div>

      {/* Items */}
      <div className="space-y-1.5 pt-2 border-t border-[#1e1e24]">
        {order.items && order.items.length > 0 ? (
          order.items.map((item) => (
            <div key={item.id} className="flex items-center justify-between text-xs">
              <div className="text-zinc-300">
                <span className="font-mono font-semibold text-[#FF8A50] mr-1.5">
                  {item.quantity}x
                </span>
                {item.itemName}
              </div>
              <span className="font-mono text-zinc-400">
                ₹{parseFloat(item.totalPrice || 0).toFixed(2)}
              </span>
            </div>
          ))
        ) : (
          <p className="text-xs text-zinc-500 italic">Order items recorded</p>
        )}
      </div>

      {/* Footer Actions */}
      <div className="pt-2 border-t border-[#1e1e24] flex items-center justify-between">
        <Link
          to={`/restaurant/${slug}/order/${order.id}`}
          className="inline-flex items-center gap-1 text-xs font-medium text-[#FF8A50] hover:text-[#FF642D] transition"
        >
          <span>Track Order Status</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>

        {['pending', 'accepted', 'preparing', 'ready', 'served'].includes(order.status) && (
          <Link
            to={`/restaurant/${slug}/bill?table=${tableNumber}`}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-[11px] font-semibold hover:bg-emerald-500/25 transition"
          >
            <Receipt className="w-3 h-3" />
            <span>Pay Bill</span>
          </Link>
        )}
      </div>
    </div>
  );

  return (
    <div className="p-4 space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between pb-2 border-b border-[#1e1e24]">
        <Link
          to={`/restaurant/${slug}/menu?table=${tableNumber}`}
          className="flex items-center gap-1.5 text-xs text-zinc-400 hover:text-zinc-200 transition"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Menu</span>
        </Link>

        <button
          onClick={fetchTableOrders}
          className="flex items-center gap-1 text-xs text-zinc-400 hover:text-zinc-200 transition"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Refresh</span>
        </button>
      </div>

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-[#d9531e]/15 border border-[#d9531e]/30 flex items-center justify-center text-[#d9531e]">
            <ClipboardList className="w-4.5 h-4.5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-zinc-100">Order History</h2>
            <p className="text-[11px] text-zinc-400 font-mono">Table {tableNumber}</p>
          </div>
        </div>

        {activeOrders.length > 0 && (
          <Link
            to={`/restaurant/${slug}/bill?table=${tableNumber}`}
            className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold flex items-center gap-1.5 transition"
          >
            <Receipt className="w-3.5 h-3.5" />
            <span>Table Bill</span>
          </Link>
        )}
      </div>

      {loading ? (
        <div className="space-y-3">
          <div className="h-28 rounded-2xl bg-[#141417] animate-pulse" />
          <div className="h-28 rounded-2xl bg-[#141417] animate-pulse" />
        </div>
      ) : orders.length === 0 ? (
        <div className="p-8 rounded-2xl bg-[#141417] border border-[#232328] text-center space-y-3 my-6">
          <div className="w-12 h-12 rounded-2xl bg-[#18181c] border border-[#27272f] flex items-center justify-center mx-auto text-zinc-500">
            <Utensils className="w-6 h-6" />
          </div>
          <h3 className="text-sm font-semibold text-zinc-200">No orders placed yet</h3>
          <p className="text-xs text-zinc-500">
            Your active and past orders for Table {tableNumber} will appear here once placed.
          </p>
          <Link
            to={`/restaurant/${slug}/menu?table=${tableNumber}`}
            className="inline-block mt-2 px-4 py-2 rounded-xl bg-[#d9531e] hover:bg-[#c24413] text-white text-xs font-semibold transition"
          >
            Browse Menu
          </Link>
        </div>
      ) : (
        <div className="space-y-5">
          {/* Active Orders */}
          {activeOrders.length > 0 && (
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-400">
                  Active Orders ({activeOrders.length})
                </h3>
              </div>
              <div className="space-y-2.5">
                {activeOrders.map(renderOrderCard)}
              </div>
            </div>
          )}

          {/* Past Orders */}
          {pastOrders.length > 0 && (
            <div className="space-y-2.5">
              <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-500">
                Past Orders ({pastOrders.length})
              </h3>
              <div className="space-y-2.5 opacity-90">
                {pastOrders.map(renderOrderCard)}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
