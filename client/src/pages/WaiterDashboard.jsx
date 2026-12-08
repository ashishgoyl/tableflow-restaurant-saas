import React, { useState, useEffect } from 'react';
import { Bell, CheckCircle2, Clock, Map, RefreshCw, Check } from 'lucide-react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { getSocket } from '../services/socket';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { playWaiterBell } from '../utils/soundEffects';

export default function WaiterDashboard() {
  const { user } = useAuth();
  const [requests, setRequests] = useState([]);
  const [readyOrders, setReadyOrders] = useState([]);
  const [tables, setTables] = useState([]);
  const [loading, setLoading] = useState(true);
  const { addToast } = useToast();

  const fetchWaiterData = async () => {
    try {
      const restParam = user?.restaurantId ? { params: { restaurantId: user.restaurantId } } : {};
      const [reqRes, ordRes, tblRes] = await Promise.allSettled([
        api.get('/waiter/requests', restParam),
        api.get('/orders', { params: { status: 'ready', ...(user?.restaurantId ? { restaurantId: user.restaurantId } : {}) } }),
        api.get('/tables', restParam)
      ]);

      if (reqRes.status === 'fulfilled' && reqRes.value.data.success) {
        setRequests(reqRes.value.data.requests || []);
      }
      if (ordRes.status === 'fulfilled' && ordRes.value.data.success) {
        setReadyOrders(ordRes.value.data.orders || []);
      }
      if (tblRes.status === 'fulfilled' && tblRes.value.data.success) {
        setTables(tblRes.value.data.tables || []);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWaiterData();
    const pollInterval = setInterval(fetchWaiterData, 5000);

    const socket = getSocket();
    const currentRestId = user?.restaurantId || 'rest_zaika_01';
    socket.emit('join:role', { restaurantId: currentRestId, role: 'waiter' });

    const handleNewRequest = (newReq) => {
      playWaiterBell();
      addToast({
        title: 'Customer call',
        message: `Table ${newReq.table?.tableNumber || newReq.tableNumber || 'Table'} requested: ${newReq.requestType}`,
        type: 'waiter',
        sound: 'waiter'
      });
      fetchWaiterData();
    };

    const handleOrderReady = (orderData) => {
      addToast({
        title: 'Order ready on pass',
        message: `Order #${orderData.orderNumber} for Table ${orderData.tableNumber} is plated.`,
        type: 'info'
      });
      fetchWaiterData();
    };

    socket.on('waiter:call_new', handleNewRequest);
    socket.on('waiter:new_request', handleNewRequest);
    socket.on('waiter:call_updated', fetchWaiterData);
    socket.on('order:ready_for_service', handleOrderReady);

    return () => {
      clearInterval(pollInterval);
      socket.off('waiter:call_new', handleNewRequest);
      socket.off('waiter:new_request', handleNewRequest);
      socket.off('waiter:call_updated', fetchWaiterData);
      socket.off('order:ready_for_service', handleOrderReady);
    };
  }, [user]);

  const handleUpdateRequest = async (requestId, newStatus) => {
    try {
      setRequests(prev => prev.map(r => r.id === requestId ? { ...r, status: newStatus } : r));
      try {
        await api.patch(`/waiter/requests/${requestId}/status`, { status: newStatus });
      } catch (err) {
        await api.patch(`/waiter/requests/${requestId}`, { status: newStatus });
      }
      fetchWaiterData();
    } catch (e) {
      console.error(e);
      fetchWaiterData();
    }
  };

  const handleMarkServed = async (orderId) => {
    try {
      await api.patch(`/orders/${orderId}/status`, { status: 'served' });
      addToast({
        title: 'Marked as served',
        message: 'Order marked served to customer table.',
        type: 'success'
      });
      fetchWaiterData();
    } catch (e) {
      console.error(e);
    }
  };

  const handleTableStatusChange = async (tableId, status) => {
    try {
      await api.patch(`/tables/${tableId}/status`, { status });
      fetchWaiterData();
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="space-y-4">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#1e1e24]">
        <div>
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-[#18181c] border border-[#27272f] text-zinc-300 flex items-center justify-center">
              <Bell className="w-4 h-4 text-[#d9531e]" />
            </div>
            <h1 className="text-lg font-semibold text-zinc-100">Waiter & Floor Management</h1>
          </div>
          <p className="text-xs text-zinc-400 mt-0.5">Real-time table calls, service pass & floor status</p>
        </div>

        <div className="flex items-center gap-2">
          <Link
            to="/admin/floor-map"
            className="px-3 py-1.5 rounded-lg bg-[#141417] border border-[#232328] hover:border-[#2e2e36] text-zinc-300 text-xs font-medium flex items-center gap-1.5 transition"
          >
            <Map className="w-3.5 h-3.5 text-[#d9531e]" />
            <span>Interactive Floor Map</span>
          </Link>
          <button
            onClick={fetchWaiterData}
            className="p-1.5 rounded-lg bg-[#141417] border border-[#232328] text-zinc-400 hover:text-zinc-200"
            title="Refresh"
          >
            <RefreshCw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* 2-Column Layout: Active Calls & Ready Orders */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Active Customer Calls Queue */}
        <div className="p-4 rounded-xl bg-[#141417] border border-[#202025] space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-amber-500" />
              <h2 className="text-xs font-medium uppercase tracking-wider text-zinc-300">
                Customer Calls ({requests.length})
              </h2>
            </div>
            <span className="text-[11px] text-zinc-500 font-mono">Real-time queue</span>
          </div>

          {requests.length === 0 ? (
            <div className="py-8 text-center text-zinc-500">
              <CheckCircle2 className="w-8 h-8 mx-auto mb-1.5 text-zinc-600" />
              <p className="text-xs">No active table calls at the moment.</p>
            </div>
          ) : (
            <div className="space-y-2">
              {requests.map(req => {
                const isPending = req.status === 'pending';
                return (
                  <div
                    key={req.id}
                    className={`p-3 rounded-lg border flex items-center justify-between gap-3 transition ${
                      isPending ? 'bg-[#18181c] border-amber-600/40' : 'bg-[#121215] border-[#222228]'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-[#121215] border border-[#232328] flex flex-col items-center justify-center font-mono">
                        <span className="text-[9px] text-zinc-500">TBL</span>
                        <span className="text-xs font-semibold text-zinc-200">{req.table?.tableNumber || 'T01'}</span>
                      </div>

                      <div>
                        <div className="flex items-center gap-1.5">
                          <h4 className="font-medium text-xs text-zinc-200 capitalize">{req.requestType}</h4>
                          <span className={`text-[9px] font-mono uppercase px-1.5 py-0.2 rounded ${
                            isPending ? 'bg-amber-950/50 text-amber-300 border border-amber-700/40' : 'bg-[#1c1c22] text-zinc-400'
                          }`}>
                            {req.status}
                          </span>
                        </div>
                        {req.notes && <p className="text-xs text-zinc-400 mt-0.5">"{req.notes}"</p>}
                        <p className="text-[10px] text-zinc-500 mt-0.5 flex items-center gap-1 font-mono">
                          <Clock className="w-2.5 h-2.5" />
                          <span>{Math.max(1, Math.floor((Date.now() - new Date(req.createdAt).getTime()) / 60000))}m ago</span>
                        </p>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-1.5">
                      {isPending ? (
                        <button
                          onClick={() => handleUpdateRequest(req.id, 'accepted')}
                          className="px-2.5 py-1 rounded bg-[#202026] hover:bg-[#282832] text-zinc-200 text-xs font-medium transition"
                        >
                          Acknowledge
                        </button>
                      ) : (
                        <button
                          onClick={() => handleUpdateRequest(req.id, 'completed')}
                          className="px-2.5 py-1 rounded bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-medium transition flex items-center gap-1"
                        >
                          <Check className="w-3 h-3" />
                          <span>Resolved</span>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Ready Orders on Pass */}
        <div className="p-4 rounded-xl bg-[#141417] border border-[#202025] space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              <h2 className="text-xs font-medium uppercase tracking-wider text-zinc-300">
                Ready on Pass for Serving ({readyOrders.length})
              </h2>
            </div>
            <span className="text-[11px] text-zinc-500 font-mono">Pickup queue</span>
          </div>

          {readyOrders.length === 0 ? (
            <div className="py-8 text-center text-zinc-500">
              <p className="text-xs">No orders waiting on the pass. Kitchen is cooking.</p>
            </div>
          ) : (
            <div className="space-y-2">
              {readyOrders.map(ord => (
                <div
                  key={ord.id}
                  className="p-3 rounded-lg bg-[#141417] border border-emerald-600/40 flex items-center justify-between gap-3"
                >
                  <div>
                    <div className="flex items-center gap-1.5 mb-0.5">
                      <span className="text-sm font-semibold text-zinc-100 font-mono">
                        Table {ord.table?.tableNumber || 'T01'}
                      </span>
                      <span className="text-[10px] font-mono text-zinc-500">#{ord.orderNumber}</span>
                    </div>

                    <div className="text-xs text-zinc-400 space-y-0.5">
                      {ord.items?.map(it => (
                        <p key={it.id} className="text-zinc-300">
                          {it.quantity}x {it.itemName}
                        </p>
                      ))}
                    </div>
                  </div>

                  <button
                    onClick={() => handleMarkServed(ord.id)}
                    className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-medium text-xs transition active:translate-y-px flex items-center gap-1"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Mark served</span>
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Table Floor Status Grid */}
      <div className="p-4 rounded-xl bg-[#141417] border border-[#202025] space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-medium uppercase tracking-wider text-zinc-400">
            Floor Tables Overview ({tables.length})
          </h2>
          <div className="flex items-center gap-3 text-xs">
            <span className="flex items-center gap-1 text-zinc-400">
              <span className="w-2 h-2 rounded-full bg-emerald-500" /> Available
            </span>
            <span className="flex items-center gap-1 text-zinc-400">
              <span className="w-2 h-2 rounded-full bg-[#d9531e]" /> Occupied
            </span>
            <span className="flex items-center gap-1 text-zinc-400">
              <span className="w-2 h-2 rounded-full bg-amber-500" /> Cleaning
            </span>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2.5">
          {tables.map(table => {
            const isOccupied = table.status === 'occupied';
            const isCleaning = table.status === 'cleaning';
            const isReserved = table.status === 'reserved';

            let borderStyle = 'border-[#222228] bg-[#101012]';
            if (isOccupied) borderStyle = 'border-[#d9531e]/50 bg-[#161311]';
            if (isCleaning) borderStyle = 'border-amber-600/40 bg-[#171410]';
            if (isReserved) borderStyle = 'border-purple-600/40 bg-[#151218]';

            return (
              <div
                key={table.id}
                className={`p-3 rounded-lg border ${borderStyle} flex flex-col justify-between space-y-2`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-zinc-200 font-mono">{table.tableNumber}</span>
                  <span className="text-[10px] text-zinc-500 font-mono">Cap: {table.capacity}</span>
                </div>

                <div className="text-[11px] text-zinc-400">
                  <p className="text-zinc-400 text-xs">{table.section}</p>
                  <p className="capitalize text-xs mt-0.5 text-zinc-300 font-mono">{table.status}</p>
                </div>

                <select
                  value={table.status}
                  onChange={(e) => handleTableStatusChange(table.id, e.target.value)}
                  className="w-full text-xs py-1 px-1.5 rounded bg-[#18181c] border border-[#27272f] text-zinc-300 focus:outline-none"
                >
                  <option value="available">Available</option>
                  <option value="occupied">Occupied</option>
                  <option value="cleaning">Cleaning</option>
                  <option value="reserved">Reserved</option>
                </select>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
