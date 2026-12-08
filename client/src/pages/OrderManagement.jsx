import React, { useState, useEffect, useMemo } from 'react';
import { 
  ShoppingBag, 
  Clock, 
  CheckCircle2, 
  XCircle, 
  Search, 
  Filter, 
  AlertTriangle, 
  Eye, 
  RefreshCw, 
  X,
  Calendar,
  Receipt,
  Printer,
  ChevronDown,
  ChevronUp,
  Utensils,
  CreditCard,
  ArrowRight,
  Sparkles
} from 'lucide-react';
import api from '../services/api';
import { getSocket } from '../services/socket';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function OrderManagement() {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [receiptOrder, setReceiptOrder] = useState(null);
  
  // Primary View Mode: 'live' or 'past'
  const [activeTab, setActiveTab] = useState('live');
  
  // Live orders sub-filter
  const [liveFilter, setLiveFilter] = useState('all'); // all, pending, preparing, ready, served
  
  // Past orders sub-filter
  const [pastFilter, setPastFilter] = useState('all'); // all, completed, cancelled
  
  const [searchQuery, setSearchQuery] = useState('');
  const [cancelReason, setCancelReason] = useState('');
  const [isCancelModalOpen, setIsCancelModalOpen] = useState(false);
  const [orderToCancel, setOrderToCancel] = useState(null);
  const [loading, setLoading] = useState(true);
  const [expandedPastOrders, setExpandedPastOrders] = useState({});
  const { addToast } = useToast();

  const fetchOrders = async () => {
    try {
      const restParam = user?.restaurantId ? { params: { restaurantId: user.restaurantId } } : {};
      const res = await api.get('/orders', restParam);
      if (res.data.success) {
        setOrders(res.data.orders);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();

    const socket = getSocket();
    const currentRestId = user?.restaurantId || 'rest_zaika_01';
    socket.emit('join:restaurant', { restaurantId: currentRestId });

    const handleNewOrder = (newOrder) => {
      addToast({
        title: 'New Dining Order Placed!',
        message: `Order #${newOrder.orderNumber} placed for Table ${newOrder.table?.tableNumber || 'N/A'}.`,
        type: 'order',
        sound: 'order'
      });
      setOrders(prev => [newOrder, ...prev.filter(o => o.id !== newOrder.id)]);
    };

    const handleStatusUpdate = (update) => {
      setOrders(prev => prev.map(o => o.id === update.orderId ? { ...o, status: update.status } : o));
      if (selectedOrder && selectedOrder.id === update.orderId) {
        setSelectedOrder(prev => ({ ...prev, status: update.status }));
      }
    };

    socket.on('order:new', handleNewOrder);
    socket.on('order:status_update', handleStatusUpdate);

    return () => {
      socket.off('order:new', handleNewOrder);
      socket.off('order:status_update', handleStatusUpdate);
    };
  }, [user]);

  // Separate Live Orders: STRICTLY only orders before complete payment
  const LIVE_STATUSES = ['pending', 'accepted', 'preparing', 'ready', 'served'];
  const liveOrders = useMemo(() => {
    return orders.filter(o => LIVE_STATUSES.includes(o.status));
  }, [orders]);

  // Separate Past Orders: Completed & Cancelled orders
  const PAST_STATUSES = ['completed', 'cancelled'];
  const pastOrders = useMemo(() => {
    return orders.filter(o => PAST_STATUSES.includes(o.status));
  }, [orders]);

  // Filtered Live Orders
  const filteredLiveOrders = useMemo(() => {
    return liveOrders.filter(o => {
      if (liveFilter !== 'all' && o.status !== liveFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchNum = o.orderNumber?.toLowerCase().includes(q);
        const matchTbl = o.table?.tableNumber?.toLowerCase().includes(q);
        const matchCust = o.customerName?.toLowerCase().includes(q);
        const matchItems = o.items?.some(i => i.itemName?.toLowerCase().includes(q));
        if (!matchNum && !matchTbl && !matchCust && !matchItems) return false;
      }
      return true;
    });
  }, [liveOrders, liveFilter, searchQuery]);

  // Grouped Date-wise Past Orders
  const pastOrdersGrouped = useMemo(() => {
    const filtered = pastOrders.filter(o => {
      if (pastFilter !== 'all' && o.status !== pastFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchNum = o.orderNumber?.toLowerCase().includes(q);
        const matchTbl = o.table?.tableNumber?.toLowerCase().includes(q);
        const matchCust = o.customerName?.toLowerCase().includes(q);
        const matchItems = o.items?.some(i => i.itemName?.toLowerCase().includes(q));
        if (!matchNum && !matchTbl && !matchCust && !matchItems) return false;
      }
      return true;
    });

    const groups = {};
    filtered.forEach(order => {
      const orderDate = new Date(order.createdAt);
      const dateKey = orderDate.toISOString().split('T')[0];

      if (!groups[dateKey]) {
        const now = new Date();
        const todayKey = now.toISOString().split('T')[0];
        const yesterday = new Date(now.getTime() - 86400000);
        const yesterdayKey = yesterday.toISOString().split('T')[0];

        let title = orderDate.toLocaleDateString('en-IN', {
          weekday: 'long',
          day: 'numeric',
          month: 'short',
          year: 'numeric'
        });

        if (dateKey === todayKey) {
          title = `Today — ${orderDate.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}`;
        } else if (dateKey === yesterdayKey) {
          title = `Yesterday — ${orderDate.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}`;
        }

        groups[dateKey] = {
          dateKey,
          title,
          orders: [],
          totalRevenue: 0,
          completedCount: 0
        };
      }

      groups[dateKey].orders.push(order);
      if (order.status === 'completed') {
        groups[dateKey].totalRevenue += parseFloat(order.totalAmount || 0);
        groups[dateKey].completedCount += 1;
      }
    });

    return Object.values(groups).sort((a, b) => b.dateKey.localeCompare(a.dateKey));
  }, [pastOrders, pastFilter, searchQuery]);

  const toggleOrderExpand = (orderId) => {
    setExpandedPastOrders(prev => ({
      ...prev,
      [orderId]: !prev[orderId]
    }));
  };

  const handleUpdateStatus = async (orderId, status) => {
    try {
      await api.patch(`/orders/${orderId}/status`, { status });
      const msg = status === 'completed' 
        ? 'Order marked as Paid & moved to Past Orders.' 
        : `Order marked as ${status}.`;
      addToast({ title: 'Status Changed', message: msg, type: 'success' });
      fetchOrders();
      if (selectedOrder) {
        if (status === 'completed') {
          setSelectedOrder(null);
        } else {
          setSelectedOrder(prev => ({ ...prev, status }));
        }
      }
    } catch (e) {
      console.error(e);
      addToast({ title: 'Error', message: 'Failed to update order status.', type: 'error' });
    }
  };

  const handleOpenCancelModal = (order) => {
    setOrderToCancel(order);
    setCancelReason('');
    setIsCancelModalOpen(true);
  };

  const handleCancelOrder = async () => {
    if (!orderToCancel) return;
    try {
      await api.patch(`/orders/${orderToCancel.id}/status`, {
        status: 'cancelled',
        cancellationReason: cancelReason || 'Customer requested cancellation'
      });
      addToast({ title: 'Order Cancelled', message: `Order #${orderToCancel.orderNumber} has been cancelled.`, type: 'info' });
      setIsCancelModalOpen(false);
      setOrderToCancel(null);
      setCancelReason('');
      fetchOrders();
      if (selectedOrder && selectedOrder.id === orderToCancel.id) {
        setSelectedOrder(null);
      }
    } catch (e) {
      console.error(e);
      addToast({ title: 'Error', message: 'Failed to cancel order.', type: 'error' });
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'pending':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-amber-500/10 text-amber-400 border border-amber-500/30">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-ping" />
            Pending Kitchen
          </span>
        );
      case 'accepted':
      case 'preparing':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-[#FF642D]/15 text-[#FF8A50] border border-[#FF642D]/30">
            <span className="w-1.5 h-1.5 rounded-full bg-[#FF642D] animate-pulse" />
            Cooking in Kitchen
          </span>
        );
      case 'ready':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-cyan-500/15 text-cyan-300 border border-cyan-500/30">
            <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
            Ready to Serve
          </span>
        );
      case 'served':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-purple-500/15 text-purple-300 border border-purple-500/30">
            <span className="w-1.5 h-1.5 rounded-full bg-purple-400" />
            Served • Unpaid
          </span>
        );
      case 'completed':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
            <CheckCircle2 className="w-3.5 h-3.5" />
            Paid in Full
          </span>
        );
      case 'cancelled':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-rose-500/15 text-rose-400 border border-rose-500/30">
            <XCircle className="w-3.5 h-3.5" />
            Cancelled
          </span>
        );
      default:
        return (
          <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-zinc-800 text-zinc-300 capitalize">
            {status}
          </span>
        );
    }
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-zinc-800">
        <div>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#FF642D]/20 text-[#FF642D] flex items-center justify-center border border-[#FF642D]/30 shadow-lg shadow-[#FF642D]/10">
              <ShoppingBag className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-2xl font-black text-white tracking-tight">Order Management</h1>
              <p className="text-xs text-zinc-400 mt-0.5">
                Real-time dining orders dispatch, live kitchen pass & past date-wise sales archive
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={fetchOrders}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-zinc-900 border border-zinc-800 text-zinc-300 hover:text-white hover:border-zinc-700 text-xs font-semibold transition"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Refresh
          </button>
        </div>
      </div>

      {/* Primary Section Switcher Tabs */}
      <div className="flex items-center gap-2 p-1.5 bg-[#141417] border border-zinc-800 rounded-2xl w-fit">
        <button
          onClick={() => { setActiveTab('live'); setSearchQuery(''); }}
          className={`flex items-center gap-2.5 px-5 py-2.5 rounded-xl text-xs font-bold transition ${
            activeTab === 'live'
              ? 'bg-[#FF642D] text-white shadow-lg shadow-[#FF642D]/25'
              : 'text-zinc-400 hover:text-white'
          }`}
        >
          <span className="relative flex h-2 w-2">
            {liveOrders.length > 0 && (
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
            )}
            <span className={`relative inline-flex rounded-full h-2 w-2 ${liveOrders.length > 0 ? 'bg-amber-300' : 'bg-zinc-500'}`}></span>
          </span>
          <span>Live Orders</span>
          <span className={`px-2 py-0.5 rounded-full text-[10px] font-black ${
            activeTab === 'live' ? 'bg-black/30 text-white' : 'bg-zinc-800 text-zinc-400'
          }`}>
            {liveOrders.length} Active
          </span>
        </button>

        <button
          onClick={() => { setActiveTab('past'); setSearchQuery(''); }}
          className={`flex items-center gap-2.5 px-5 py-2.5 rounded-xl text-xs font-bold transition ${
            activeTab === 'past'
              ? 'bg-zinc-200 text-zinc-950 shadow-lg'
              : 'text-zinc-400 hover:text-white'
          }`}
        >
          <Calendar className="w-3.5 h-3.5" />
          <span>Past Orders</span>
          <span className={`px-2 py-0.5 rounded-full text-[10px] font-black ${
            activeTab === 'past' ? 'bg-zinc-400/30 text-zinc-900' : 'bg-zinc-800 text-zinc-400'
          }`}>
            {pastOrders.length}
          </span>
        </button>
      </div>

      {/* ========================================================================= */}
      {/* 1. LIVE ORDERS SECTION */}
      {/* ========================================================================= */}
      {activeTab === 'live' && (
        <div className="space-y-4 animate-in fade-in duration-200">
          {/* Sub Filters & Search Bar */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar w-full sm:w-auto">
              {[
                { id: 'all', label: 'All Active', count: liveOrders.length },
                { id: 'pending', label: 'Pending', count: liveOrders.filter(o => o.status === 'pending').length },
                { id: 'preparing', label: 'Cooking', count: liveOrders.filter(o => o.status === 'preparing' || o.status === 'accepted').length },
                { id: 'ready', label: 'Ready to Serve', count: liveOrders.filter(o => o.status === 'ready').length },
                { id: 'served', label: 'Served (Unpaid)', count: liveOrders.filter(o => o.status === 'served').length },
              ].map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setLiveFilter(tab.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex-shrink-0 flex items-center gap-1.5 ${
                    liveFilter === tab.id
                      ? 'bg-zinc-200 text-zinc-950 font-black shadow'
                      : 'bg-[#141417] border border-zinc-800 text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  <span>{tab.label}</span>
                  <span className={`text-[10px] px-1.5 py-0.2 rounded-md ${
                    liveFilter === tab.id ? 'bg-zinc-400/40 text-zinc-950' : 'bg-zinc-800 text-zinc-400'
                  }`}>
                    {tab.count}
                  </span>
                </button>
              ))}
            </div>

            <div className="relative w-full sm:w-72">
              <Search className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search live order #, table, dish..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-4 py-2 bg-[#141417] border border-zinc-800 rounded-xl text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-[#FF642D]"
              />
            </div>
          </div>

          {/* Active Orders List / Table */}
          {filteredLiveOrders.length === 0 ? (
            <div className="rounded-3xl bg-[#121214] border border-zinc-800 p-12 text-center space-y-3">
              <div className="w-14 h-14 rounded-2xl bg-zinc-900 border border-zinc-800 text-emerald-400 mx-auto flex items-center justify-center">
                <CheckCircle2 className="w-7 h-7" />
              </div>
              <h3 className="text-base font-bold text-white">All Caught Up! No Active Live Orders</h3>
              <p className="text-xs text-zinc-400 max-w-md mx-auto">
                Any dining order placed from table QR codes or staff POS will appear here in real-time until its payment is completed.
              </p>
            </div>
          ) : (
            <div className="rounded-3xl bg-[#121214] border border-zinc-800 shadow-2xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-zinc-800 text-zinc-400 font-bold uppercase tracking-wider bg-zinc-950/60">
                      <th className="py-3.5 px-4">Order #</th>
                      <th className="py-3.5 px-4">Table</th>
                      <th className="py-3.5 px-4">Customer</th>
                      <th className="py-3.5 px-4">Dishes Ordered</th>
                      <th className="py-3.5 px-4">Elapsed / Placed</th>
                      <th className="py-3.5 px-4">Amount</th>
                      <th className="py-3.5 px-4">Kitchen Status</th>
                      <th className="py-3.5 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-800/60 font-medium">
                    {filteredLiveOrders.map(order => {
                      const elapsedMin = Math.round((Date.now() - new Date(order.createdAt).getTime()) / 60000);
                      const isPending = order.status === 'pending';
                      const isPreparing = order.status === 'preparing' || order.status === 'accepted';
                      const isReady = order.status === 'ready';
                      const isServed = order.status === 'served';

                      return (
                        <tr key={order.id} className="hover:bg-zinc-900/40 transition">
                          <td className="py-3.5 px-4 font-mono font-bold text-white">
                            #{order.orderNumber}
                          </td>
                          <td className="py-3.5 px-4">
                            <span className="font-black text-[#FF8A50] bg-[#FF642D]/15 px-2.5 py-1 rounded-lg border border-[#FF642D]/25">
                              {order.table?.tableNumber || 'Table'}
                            </span>
                          </td>
                          <td className="py-3.5 px-4 text-zinc-300">
                            <div>{order.customerName || 'Diner'}</div>
                            {order.customerPhone && (
                              <div className="text-[10px] text-zinc-500 font-mono">{order.customerPhone}</div>
                            )}
                          </td>
                          <td className="py-3.5 px-4">
                            <div className="space-y-0.5 max-w-xs">
                              {order.items && order.items.length > 0 ? (
                                order.items.slice(0, 2).map((item, idx) => (
                                  <div key={idx} className="text-zinc-300 truncate">
                                    <span className="font-bold text-[#FF8A50]">{item.quantity}x</span> {item.itemName}
                                  </div>
                                ))
                              ) : (
                                <span className="text-zinc-500 italic">No item records</span>
                              )}
                              {order.items && order.items.length > 2 && (
                                <span className="text-[10px] text-zinc-500 font-semibold">
                                  +{order.items.length - 2} more items...
                                </span>
                              )}
                            </div>
                          </td>
                          <td className="py-3.5 px-4 text-zinc-400">
                            <div className="flex items-center gap-1">
                              <Clock className="w-3 h-3 text-zinc-500" />
                              <span>{elapsedMin}m ago</span>
                            </div>
                            <div className="text-[10px] text-zinc-500">
                              {new Date(order.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </div>
                          </td>
                          <td className="py-3.5 px-4 font-black text-white text-sm">
                            ₹{order.totalAmount}
                          </td>
                          <td className="py-3.5 px-4">
                            {getStatusBadge(order.status)}
                          </td>
                          <td className="py-3.5 px-4 text-right">
                            <div className="flex items-center justify-end gap-1.5">
                              {/* Workflow Quick Status Action */}
                              {isPending && (
                                <button
                                  onClick={() => handleUpdateStatus(order.id, 'preparing')}
                                  className="px-2.5 py-1 rounded-lg bg-[#FF642D]/20 text-[#FF8A50] hover:bg-[#FF642D]/30 border border-[#FF642D]/40 font-bold text-[11px] transition"
                                >
                                  Cook
                                </button>
                              )}
                              {isPreparing && (
                                <button
                                  onClick={() => handleUpdateStatus(order.id, 'ready')}
                                  className="px-2.5 py-1 rounded-lg bg-cyan-500/20 text-cyan-300 hover:bg-cyan-500/30 border border-cyan-500/40 font-bold text-[11px] transition"
                                >
                                  Ready
                                </button>
                              )}
                              {isReady && (
                                <button
                                  onClick={() => handleUpdateStatus(order.id, 'served')}
                                  className="px-2.5 py-1 rounded-lg bg-purple-500/20 text-purple-300 hover:bg-purple-500/30 border border-purple-500/40 font-bold text-[11px] transition"
                                >
                                  Serve
                                </button>
                              )}
                              {isServed && (
                                <button
                                  onClick={() => handleUpdateStatus(order.id, 'completed')}
                                  className="px-2.5 py-1 rounded-lg bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500/30 border border-emerald-500/40 font-bold text-[11px] transition flex items-center gap-1 shadow-sm"
                                  title="Mark as Paid and clear from live orders"
                                >
                                  <CheckCircle2 className="w-3 h-3" />
                                  Paid
                                </button>
                              )}

                              <button
                                onClick={() => setSelectedOrder(order)}
                                className="px-2.5 py-1 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-white font-bold text-[11px] transition"
                              >
                                Inspect
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ========================================================================= */}
      {/* 2. PAST ORDERS SECTION (DATE-WISE GROUPED WITH COMPLETE BREAKDOWN) */}
      {/* ========================================================================= */}
      {activeTab === 'past' && (
        <div className="space-y-6 animate-in fade-in duration-200">
          {/* Sub Filters & Search Bar */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar w-full sm:w-auto">
              {[
                { id: 'all', label: 'All Past Records', count: pastOrders.length },
                { id: 'completed', label: 'Completed (Paid)', count: pastOrders.filter(o => o.status === 'completed').length },
                { id: 'cancelled', label: 'Cancelled', count: pastOrders.filter(o => o.status === 'cancelled').length },
              ].map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setPastFilter(tab.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${
                    pastFilter === tab.id
                      ? 'bg-zinc-200 text-zinc-950 font-black shadow'
                      : 'bg-[#141417] border border-zinc-800 text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  <span>{tab.label}</span>
                  <span className={`text-[10px] px-1.5 py-0.2 rounded-md ${
                    pastFilter === tab.id ? 'bg-zinc-400/40 text-zinc-950' : 'bg-zinc-800 text-zinc-400'
                  }`}>
                    {tab.count}
                  </span>
                </button>
              ))}
            </div>

            <div className="relative w-full sm:w-72">
              <Search className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search order #, customer, dish..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-4 py-2 bg-[#141417] border border-zinc-800 rounded-xl text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-zinc-400"
              />
            </div>
          </div>

          {/* Past Orders Groups by Date */}
          {pastOrdersGrouped.length === 0 ? (
            <div className="rounded-3xl bg-[#121214] border border-zinc-800 p-12 text-center space-y-3">
              <div className="w-14 h-14 rounded-2xl bg-zinc-900 border border-zinc-800 text-zinc-400 mx-auto flex items-center justify-center">
                <Receipt className="w-7 h-7" />
              </div>
              <h3 className="text-base font-bold text-white">No Past Orders Found</h3>
              <p className="text-xs text-zinc-400 max-w-md mx-auto">
                Completed dining orders with full itemized breakdown and receipts will be cataloged here organized date-wise.
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              {pastOrdersGrouped.map(group => (
                <div key={group.dateKey} className="space-y-3">
                  {/* Date Header Card */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-5 py-3 rounded-2xl bg-gradient-to-r from-zinc-900 via-[#18181b] to-zinc-900 border border-zinc-800 shadow-sm">
                    <div className="flex items-center gap-2.5">
                      <div className="w-7 h-7 rounded-lg bg-zinc-800 flex items-center justify-center text-zinc-300">
                        <Calendar className="w-4 h-4" />
                      </div>
                      <h2 className="text-sm font-black text-white tracking-wide">
                        {group.title}
                      </h2>
                    </div>

                    <div className="flex items-center gap-3 text-xs">
                      <span className="text-zinc-400 font-medium">
                        <strong className="text-white">{group.orders.length}</strong> {group.orders.length === 1 ? 'Order' : 'Orders'}
                      </span>
                      <span className="w-1 h-1 rounded-full bg-zinc-700" />
                      <span className="text-zinc-400 font-medium">
                        Revenue: <strong className="text-emerald-400 font-mono">₹{group.totalRevenue.toFixed(2)}</strong>
                      </span>
                    </div>
                  </div>

                  {/* Orders within this date */}
                  <div className="space-y-3">
                    {group.orders.map(order => {
                      const isExpanded = expandedPastOrders[order.id];
                      const orderTime = new Date(order.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
                      const isCompleted = order.status === 'completed';

                      return (
                        <div 
                          key={order.id} 
                          className="rounded-2xl bg-[#121214] border border-zinc-800/80 hover:border-zinc-700/80 transition overflow-hidden shadow-lg"
                        >
                          {/* Main Row / Header */}
                          <div className="p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
                            {/* Left: Info & Customer */}
                            <div className="flex items-start gap-3">
                              <div className="w-10 h-10 rounded-xl bg-zinc-900 border border-zinc-800 flex items-center justify-center flex-shrink-0 mt-0.5">
                                <Receipt className="w-5 h-5 text-zinc-400" />
                              </div>
                              <div>
                                <div className="flex items-center gap-2">
                                  <span className="font-mono font-bold text-white text-sm">
                                    #{order.orderNumber}
                                  </span>
                                  <span className="font-black text-[#FF8A50] bg-[#FF642D]/15 px-2 py-0.5 rounded-md text-[11px] border border-[#FF642D]/20">
                                    {order.table?.tableNumber || 'Table'}
                                  </span>
                                  {getStatusBadge(order.status)}
                                </div>

                                <div className="flex items-center gap-3 text-xs text-zinc-400 mt-1">
                                  <span>{order.customerName || 'Diner'}</span>
                                  <span>•</span>
                                  <span>{orderTime}</span>
                                  <span>•</span>
                                  <span className="text-zinc-500">
                                    {order.items?.length || 0} {order.items?.length === 1 ? 'item' : 'items'}
                                  </span>
                                </div>
                              </div>
                            </div>

                            {/* Right: Financials & Action Buttons */}
                            <div className="flex items-center justify-between md:justify-end gap-4 border-t md:border-t-0 pt-3 md:pt-0 border-zinc-800/60">
                              <div className="text-right">
                                <div className="text-[10px] uppercase font-bold text-zinc-500">Total Billed</div>
                                <div className="text-base font-black text-white font-mono">₹{order.totalAmount}</div>
                              </div>

                              <div className="flex items-center gap-2">
                                <button
                                  onClick={() => setReceiptOrder(order)}
                                  className="px-3 py-1.5 rounded-xl bg-zinc-900 border border-zinc-800 hover:border-zinc-700 text-zinc-300 hover:text-white text-xs font-semibold flex items-center gap-1.5 transition"
                                >
                                  <Printer className="w-3.5 h-3.5" />
                                  Receipt
                                </button>

                                <button
                                  onClick={() => toggleOrderExpand(order.id)}
                                  className="px-3 py-1.5 rounded-xl bg-zinc-800/80 hover:bg-zinc-700 text-white text-xs font-bold flex items-center gap-1 transition"
                                >
                                  <span>{isExpanded ? 'Hide Details' : 'View Dishes'}</span>
                                  {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                                </button>
                              </div>
                            </div>
                          </div>

                          {/* Expanded Complete Order Breakdown */}
                          {isExpanded && (
                            <div className="p-4 bg-zinc-950/60 border-t border-zinc-800/70 space-y-4 animate-in slide-in-from-top-2 duration-150">
                              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                {/* Left 2 cols: Itemized Dishes Breakdown */}
                                <div className="md:col-span-2 space-y-2">
                                  <div className="flex items-center gap-2 text-[11px] font-bold text-zinc-400 uppercase tracking-wider">
                                    <Utensils className="w-3.5 h-3.5 text-[#FF642D]" />
                                    <span>Itemized Dishes & Cooking Notes</span>
                                  </div>

                                  <div className="rounded-xl border border-zinc-800 bg-[#121214] overflow-hidden divide-y divide-zinc-800/60">
                                    {order.items && order.items.length > 0 ? (
                                      order.items.map((item, idx) => (
                                        <div key={idx} className="p-3 flex items-center justify-between text-xs">
                                          <div>
                                            <div className="font-bold text-white flex items-center gap-2">
                                              <span className="w-5 h-5 rounded-md bg-[#FF642D]/20 text-[#FF8A50] font-black flex items-center justify-center text-[10px]">
                                                {item.quantity}x
                                              </span>
                                              <span>{item.itemName}</span>
                                            </div>
                                            {item.customizationNotes && (
                                              <div className="text-[11px] text-amber-400/90 pl-7 mt-0.5">
                                                Note: {item.customizationNotes}
                                              </div>
                                            )}
                                          </div>
                                          <div className="text-right">
                                            <div className="font-bold text-white font-mono">₹{item.totalPrice}</div>
                                            <div className="text-[10px] text-zinc-500 font-mono">₹{item.unitPrice} each</div>
                                          </div>
                                        </div>
                                      ))
                                    ) : (
                                      <div className="p-4 text-center text-xs text-zinc-500">
                                        No item details found for this record.
                                      </div>
                                    )}
                                  </div>

                                  {order.orderNotes && (
                                    <div className="p-2.5 rounded-xl bg-amber-950/20 border border-amber-500/20 text-amber-300 text-xs">
                                      <strong className="block text-[10px] uppercase tracking-wider text-amber-400">Order Instructions:</strong>
                                      {order.orderNotes}
                                    </div>
                                  )}
                                </div>

                                {/* Right 1 col: Financial & Payment Details */}
                                <div className="space-y-2">
                                  <div className="flex items-center gap-2 text-[11px] font-bold text-zinc-400 uppercase tracking-wider">
                                    <CreditCard className="w-3.5 h-3.5 text-emerald-400" />
                                    <span>Bill & Taxes Breakdown</span>
                                  </div>

                                  <div className="rounded-xl border border-zinc-800 bg-[#121214] p-3.5 text-xs space-y-2">
                                    <div className="flex justify-between text-zinc-400">
                                      <span>Items Subtotal:</span>
                                      <span className="font-mono text-white">₹{order.subtotal || order.totalAmount}</span>
                                    </div>

                                    {parseFloat(order.taxAmount || 0) > 0 && (
                                      <>
                                        <div className="flex justify-between text-zinc-400">
                                          <span>CGST (2.5%):</span>
                                          <span className="font-mono text-zinc-300">₹{(parseFloat(order.taxAmount) / 2).toFixed(2)}</span>
                                        </div>
                                        <div className="flex justify-between text-zinc-400">
                                          <span>SGST (2.5%):</span>
                                          <span className="font-mono text-zinc-300">₹{(parseFloat(order.taxAmount) / 2).toFixed(2)}</span>
                                        </div>
                                      </>
                                    )}

                                    {parseFloat(order.discountAmount || 0) > 0 && (
                                      <div className="flex justify-between text-emerald-400">
                                        <span>Discount:</span>
                                        <span className="font-mono">-₹{order.discountAmount}</span>
                                      </div>
                                    )}

                                    <div className="pt-2 border-t border-zinc-800 flex justify-between font-bold">
                                      <span className="text-white">Grand Total Paid:</span>
                                      <span className="font-mono text-emerald-400 text-sm">₹{order.totalAmount}</span>
                                    </div>

                                    <div className="pt-2 border-t border-zinc-800/80 text-[11px] text-zinc-400 flex items-center justify-between">
                                      <span>Settlement:</span>
                                      <span className="font-semibold text-emerald-400 flex items-center gap-1">
                                        <CheckCircle2 className="w-3 h-3" /> Fully Settled
                                      </span>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ========================================================================= */}
      {/* 3. ORDER DETAIL INSPECTION MODAL (FOR LIVE ORDERS) */}
      {/* ========================================================================= */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-lg max-h-[90vh] overflow-y-auto bg-[#141417] border border-zinc-800 rounded-3xl p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
              <div>
                <span className="text-[10px] font-bold text-[#FF8A50] uppercase tracking-wider">Live Order Inspection</span>
                <h3 className="text-lg font-black text-white mt-0.5">#{selectedOrder.orderNumber}</h3>
              </div>
              <button onClick={() => setSelectedOrder(null)} className="p-1 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3 p-3 rounded-2xl bg-zinc-900/60 border border-zinc-800/60">
                <div>
                  <span className="text-[10px] uppercase font-bold text-zinc-500 block">Table</span>
                  <span className="font-black text-[#FF8A50] text-sm">{selectedOrder.table?.tableNumber || 'T01'}</span>
                </div>
                <div>
                  <span className="text-[10px] uppercase font-bold text-zinc-500 block">Current Status</span>
                  {getStatusBadge(selectedOrder.status)}
                </div>
                <div>
                  <span className="text-[10px] uppercase font-bold text-zinc-500 block">Customer</span>
                  <span className="font-bold text-white block">{selectedOrder.customerName || 'Guest'}</span>
                  {selectedOrder.customerPhone && (
                    <span className="text-[10px] text-zinc-400 font-mono">{selectedOrder.customerPhone}</span>
                  )}
                </div>
                <div>
                  <span className="text-[10px] uppercase font-bold text-zinc-500 block">Amount</span>
                  <span className="font-black text-white text-sm font-mono">₹{selectedOrder.totalAmount}</span>
                </div>
              </div>

              {selectedOrder.orderNotes && (
                <div className="p-3 rounded-xl bg-amber-950/30 border border-amber-500/20 text-amber-200">
                  <span className="font-bold block text-[10px] uppercase tracking-wider text-amber-400">Special Kitchen Instruction:</span>
                  {selectedOrder.orderNotes}
                </div>
              )}

              {/* Items List */}
              <div className="space-y-1.5 pt-1">
                <h4 className="font-bold text-zinc-400 uppercase tracking-wider text-[10px]">Dish Breakdown</h4>
                <div className="divide-y divide-zinc-800/60 max-h-48 overflow-y-auto rounded-xl border border-zinc-800 bg-[#101012]">
                  {selectedOrder.items && selectedOrder.items.length > 0 ? (
                    selectedOrder.items.map(i => (
                      <div key={i.id} className="p-2.5 flex justify-between items-center">
                        <div>
                          <p className="font-bold text-white">{i.quantity}x {i.itemName}</p>
                          {i.customizationNotes && <p className="text-[10px] text-amber-400/90">{i.customizationNotes}</p>}
                        </div>
                        <span className="font-bold text-zinc-300 font-mono">₹{i.totalPrice}</span>
                      </div>
                    ))
                  ) : (
                    <div className="p-4 text-center text-zinc-500">No dishes attached.</div>
                  )}
                </div>
              </div>

              {/* Status & Payment Advance Buttons */}
              <div className="pt-2 border-t border-zinc-800 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-zinc-400 uppercase text-[10px]">Advance Kitchen & Settlement Status:</span>
                  <span className="text-[10px] text-zinc-500">Tap Paid to clear from Live</span>
                </div>
                <div className="grid grid-cols-5 gap-1.5">
                  {[
                    { id: 'pending', label: 'Pending' },
                    { id: 'preparing', label: 'Preparing' },
                    { id: 'ready', label: 'Ready' },
                    { id: 'served', label: 'Served' },
                    { id: 'completed', label: 'Paid' }
                  ].map(st => {
                    const isPaid = st.id === 'completed';
                    const isCurrent = selectedOrder.status === st.id;
                    return (
                      <button
                        key={st.id}
                        onClick={() => handleUpdateStatus(selectedOrder.id, st.id)}
                        className={`py-2 px-1 rounded-xl border font-bold text-[11px] transition text-center capitalize flex items-center justify-center gap-1 ${
                          isCurrent
                            ? 'bg-[#FF642D] text-white border-[#FF642D] shadow-md shadow-[#FF642D]/20'
                            : isPaid
                            ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-400 hover:bg-emerald-500/25 hover:border-emerald-400'
                            : 'bg-zinc-900 border-zinc-800 text-zinc-300 hover:text-white hover:border-zinc-700'
                        }`}
                      >
                        {isPaid && <CheckCircle2 className="w-3 h-3 text-emerald-400" />}
                        <span>{st.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Cancel Button */}
              <button
                onClick={() => handleOpenCancelModal(selectedOrder)}
                className="w-full py-2.5 rounded-xl text-rose-400 hover:text-rose-300 font-bold border border-rose-500/20 hover:bg-rose-950/20 transition mt-2"
              >
                Cancel Order
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 4. DIGITAL RECEIPT MODAL (FOR PAST ORDERS) */}
      {/* ========================================================================= */}
      {receiptOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-sm bg-white text-zinc-950 rounded-3xl p-6 shadow-2xl space-y-4 font-mono text-xs">
            {/* Receipt Header */}
            <div className="text-center space-y-1 border-b border-dashed border-zinc-300 pb-3">
              <div className="w-10 h-10 rounded-2xl bg-zinc-950 text-white flex items-center justify-center mx-auto mb-2 font-black text-base">
                {(user?.restaurant?.name || 'R')[0].toUpperCase()}
              </div>
              <h3 className="font-black text-sm uppercase tracking-wide">
                {user?.restaurant?.name || 'Restaurant Dining'}
              </h3>
              <p className="text-[10px] text-zinc-500">Official Dining Invoice Receipt</p>
              <div className="text-[10px] text-zinc-400 mt-1">
                Order #{receiptOrder.orderNumber} • Table {receiptOrder.table?.tableNumber || 'T01'}
              </div>
              <div className="text-[10px] text-zinc-400">
                {new Date(receiptOrder.createdAt).toLocaleString('en-IN')}
              </div>
            </div>

            {/* Items Breakdown */}
            <div className="space-y-2 py-2 border-b border-dashed border-zinc-300">
              {receiptOrder.items && receiptOrder.items.length > 0 ? (
                receiptOrder.items.map((item, idx) => (
                  <div key={idx} className="flex justify-between text-xs">
                    <div>
                      <span className="font-bold">{item.quantity}x</span> {item.itemName}
                    </div>
                    <span className="font-bold">₹{item.totalPrice}</span>
                  </div>
                ))
              ) : (
                <div className="text-zinc-400 italic">Order summary</div>
              )}
            </div>

            {/* Totals */}
            <div className="space-y-1 text-xs">
              <div className="flex justify-between text-zinc-600">
                <span>Subtotal:</span>
                <span>₹{receiptOrder.subtotal || receiptOrder.totalAmount}</span>
              </div>
              {parseFloat(receiptOrder.taxAmount || 0) > 0 && (
                <>
                  <div className="flex justify-between text-zinc-600">
                    <span>CGST (2.5%):</span>
                    <span>₹{(parseFloat(receiptOrder.taxAmount) / 2).toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-zinc-600">
                    <span>SGST (2.5%):</span>
                    <span>₹{(parseFloat(receiptOrder.taxAmount) / 2).toFixed(2)}</span>
                  </div>
                </>
              )}
              <div className="flex justify-between font-black text-sm pt-2 border-t border-zinc-300">
                <span>TOTAL PAID:</span>
                <span>₹{receiptOrder.totalAmount}</span>
              </div>
            </div>

            <div className="p-2 rounded-xl bg-emerald-50 border border-emerald-200 text-center text-emerald-800 font-bold text-[11px]">
              ✓ PAID IN FULL
            </div>

            <div className="flex gap-2 pt-2">
              <button
                onClick={() => window.print()}
                className="flex-1 py-2.5 rounded-xl bg-zinc-950 text-white font-bold flex items-center justify-center gap-1.5"
              >
                <Printer className="w-3.5 h-3.5" />
                Print
              </button>
              <button
                onClick={() => setReceiptOrder(null)}
                className="px-4 py-2.5 rounded-xl bg-zinc-100 hover:bg-zinc-200 font-bold text-zinc-700"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 5. CANCEL REASON MODAL */}
      {/* ========================================================================= */}
      {isCancelModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm">
          <div className="w-full max-w-sm bg-[#141417] border border-zinc-800 rounded-3xl p-5 shadow-2xl space-y-3">
            <h3 className="font-bold text-white text-sm">Cancel Order #{orderToCancel?.orderNumber}</h3>
            <p className="text-xs text-zinc-400">Please provide a reason for cancelling this order.</p>
            <textarea
              rows={3}
              placeholder="e.g. Diner changed their mind, duplicate entry, out of ingredients"
              value={cancelReason}
              onChange={(e) => setCancelReason(e.target.value)}
              className="w-full px-3 py-2 bg-zinc-900 border border-zinc-800 rounded-xl text-xs text-white focus:outline-none focus:border-rose-500 resize-none"
            />
            <div className="flex gap-2 pt-1">
              <button
                onClick={() => { setIsCancelModalOpen(false); setOrderToCancel(null); }}
                className="flex-1 py-2 rounded-xl bg-zinc-800 text-zinc-300 text-xs font-semibold"
              >
                Back
              </button>
              <button
                onClick={handleCancelOrder}
                className="flex-1 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold"
              >
                Confirm Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
