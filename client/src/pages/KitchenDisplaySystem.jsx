import React, { useState, useEffect } from 'react';
import { ChefHat, Clock, AlertTriangle, CheckCircle2, Printer, RefreshCw } from 'lucide-react';
import api from '../services/api';
import { getSocket } from '../services/socket';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { playOrderChime } from '../utils/soundEffects';

export default function KitchenDisplaySystem() {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [stations, setStations] = useState([]);
  const [selectedStation, setSelectedStation] = useState('all');
  const [loading, setLoading] = useState(true);
  const { addToast } = useToast();

  const fetchKitchenData = async () => {
    try {
      const stRes = await api.get('/kitchen/stations');
      if (stRes.data.success) {
        setStations(stRes.data.stations);
      }

      const ordRes = await api.get(`/kitchen/orders?stationId=${selectedStation}`);
      if (ordRes.data.success) {
        setOrders(ordRes.data.orders);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchKitchenData();

    const socket = getSocket();
    const currentRestId = user?.restaurantId || 'rest_zaika_01';
    socket.emit('join:role', { restaurantId: currentRestId, role: 'kitchen' });

    const handleNewOrder = (newOrder) => {
      playOrderChime();
      addToast({
        title: 'New kitchen ticket',
        message: `Table ${newOrder.table?.tableNumber || 'Table'} placed an order.`,
        type: 'waiter',
        sound: 'order'
      });
      fetchKitchenData();
    };

    const handleItemUpdated = () => {
      fetchKitchenData();
    };

    socket.on('order:new', handleNewOrder);
    socket.on('kitchen:item_updated', handleItemUpdated);

    return () => {
      socket.off('order:new', handleNewOrder);
      socket.off('kitchen:item_updated', handleItemUpdated);
    };
  }, [selectedStation]);

  const handleUpdateItemStatus = async (itemId, newStatus) => {
    try {
      await api.patch(`/kitchen/items/${itemId}/status`, { status: newStatus });
      fetchKitchenData();
    } catch (e) {
      console.error(e);
    }
  };

  const handleUpdateOrderStatus = async (orderId, newStatus) => {
    try {
      await api.patch(`/orders/${orderId}/status`, { status: newStatus });
      addToast({
        title: 'Order updated',
        message: `Order status set to ${newStatus.toUpperCase()}`,
        type: 'success'
      });
      fetchKitchenData();
    } catch (e) {
      console.error(e);
    }
  };

  const handlePrintTicket = (order) => {
    window.print();
  };

  return (
    <div className="space-y-4">
      {/* KDS Header & Station Filter Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#1e1e24]">
        <div>
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-[#18181c] border border-[#27272f] text-zinc-300 flex items-center justify-center">
              <ChefHat className="w-4 h-4 text-[#d9531e]" />
            </div>
            <h1 className="text-lg font-semibold text-zinc-100">Kitchen Display System</h1>
          </div>
          <p className="text-xs text-zinc-400 mt-0.5">Live incoming order tickets & station routing</p>
        </div>

        {/* Station Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          <button
            onClick={() => setSelectedStation('all')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition flex-shrink-0 ${
              selectedStation === 'all'
                ? 'bg-zinc-200 text-zinc-950'
                : 'bg-[#141417] border border-[#232328] text-zinc-400 hover:text-zinc-200'
            }`}
          >
            All Stations ({orders.length})
          </button>

          {stations.map(st => (
            <button
              key={st.id}
              onClick={() => setSelectedStation(st.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition flex-shrink-0 ${
                selectedStation === st.id
                  ? 'bg-zinc-200 text-zinc-950'
                  : 'bg-[#141417] border border-[#232328] text-zinc-400 hover:text-zinc-200'
              }`}
            >
              {st.name}
            </button>
          ))}

          <button
            onClick={fetchKitchenData}
            className="p-1.5 rounded-lg bg-[#141417] border border-[#232328] text-zinc-400 hover:text-zinc-200"
            title="Refresh Orders"
          >
            <RefreshCw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Orders Grid */}
      {orders.length === 0 ? (
        <div className="p-12 text-center rounded-xl bg-[#141417] border border-[#202025] space-y-2">
          <ChefHat className="w-10 h-10 text-zinc-600 mx-auto" />
          <h3 className="text-sm font-medium text-zinc-200">All kitchen stations clear</h3>
          <p className="text-xs text-zinc-500">Incoming tickets will appear here with live updates.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3.5">
          {orders.map(order => {
            const isPending = order.status === 'pending';
            const isReady = order.status === 'ready';

            return (
              <div
                key={order.id}
                className={`flex flex-col rounded-xl bg-[#141417] border overflow-hidden transition ${
                  isPending
                    ? 'border-[#d9531e]'
                    : isReady
                    ? 'border-emerald-600/60'
                    : 'border-[#202025]'
                }`}
              >
                {/* Ticket Top Banner */}
                <div className={`p-3 border-b flex items-center justify-between ${
                  isPending ? 'bg-[#d9531e]/10 border-[#d9531e]/30' : isReady ? 'bg-emerald-950/20 border-emerald-600/30' : 'bg-[#121215] border-[#1e1e24]'
                }`}>
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-base font-semibold text-zinc-100 font-mono">
                        Table {order.table?.tableNumber || 'T01'}
                      </span>
                      <span className={`text-[10px] font-mono uppercase px-1.5 py-0.5 rounded ${
                        isPending ? 'bg-[#d9531e] text-white' : isReady ? 'bg-emerald-600 text-white' : 'bg-[#1e1e24] text-zinc-400'
                      }`}>
                        {order.status}
                      </span>
                    </div>
                    <p className="text-[10px] text-zinc-500 font-mono mt-0.5">#{order.orderNumber}</p>
                  </div>

                  <div className="text-right">
                    <span className="text-[11px] font-mono text-zinc-400 flex items-center gap-1 justify-end">
                      <Clock className="w-3 h-3" />
                      <span>{Math.max(1, Math.floor((Date.now() - new Date(order.createdAt).getTime()) / 60000))}m</span>
                    </span>
                    <button
                      onClick={() => handlePrintTicket(order)}
                      className="text-[10px] text-zinc-500 hover:text-zinc-300 mt-0.5 flex items-center gap-1 justify-end ml-auto"
                      title="Print ticket"
                    >
                      <Printer className="w-2.5 h-2.5" /> Print
                    </button>
                  </div>
                </div>

                {/* Customer order note if present */}
                {order.orderNotes && (
                  <div className="px-3 py-1.5 bg-amber-950/20 border-b border-amber-600/20 text-amber-300 text-[11px]">
                    Note: {order.orderNotes}
                  </div>
                )}

                {/* Items List */}
                <div className="p-3 flex-1 space-y-2.5 divide-y divide-[#1c1c22] overflow-y-auto max-h-72">
                  {order.items?.map(item => {
                    const itemReady = item.status === 'ready';
                    return (
                      <div key={item.id} className="pt-2 first:pt-0 flex items-start justify-between gap-2.5 text-xs">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-baseline gap-1.5">
                            <span className="w-4 h-4 rounded bg-[#18181c] border border-[#27272f] text-zinc-200 font-mono text-[10px] font-medium flex items-center justify-center flex-shrink-0">
                              {item.quantity}
                            </span>
                            <span className={`font-medium ${itemReady ? 'line-through text-zinc-500' : 'text-zinc-200'}`}>
                              {item.itemName}
                            </span>
                          </div>

                          {/* Customizations */}
                          {item.customizationNotes && (
                            <p className="text-[10px] text-zinc-400 mt-0.5 pl-5 leading-relaxed">
                              {item.customizationNotes}
                            </p>
                          )}

                          {/* Allergen Warnings */}
                          {item.menuItem?.allergens && item.menuItem.allergens.length > 0 && (
                            <div className="flex flex-wrap gap-1 mt-1 pl-5">
                              {item.menuItem.allergens.map(a => (
                                <span key={a.id || a.name} className="px-1 py-0.2 rounded bg-rose-950/40 border border-rose-600/30 text-[9px] text-rose-300">
                                  {a.name}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>

                        {/* Item Status Toggle */}
                        <button
                          onClick={() => handleUpdateItemStatus(item.id, itemReady ? 'preparing' : 'ready')}
                          className={`p-1 rounded border text-xs transition ${
                            itemReady
                              ? 'bg-emerald-600 text-white border-emerald-500'
                              : 'bg-[#18181c] border-[#27272f] text-zinc-400 hover:text-zinc-200'
                          }`}
                          title={itemReady ? 'Item ready' : 'Mark item ready'}
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    );
                  })}
                </div>

                {/* Footer Controls */}
                <div className="p-2.5 bg-[#121215] border-t border-[#1e1e24] flex items-center gap-2">
                  {isPending ? (
                    <button
                      onClick={() => handleUpdateOrderStatus(order.id, 'preparing')}
                      className="w-full py-1.5 px-3 rounded-lg bg-[#d9531e] hover:bg-[#c24413] text-white font-medium text-xs transition"
                    >
                      Start Preparation
                    </button>
                  ) : !isReady ? (
                    <button
                      onClick={() => handleUpdateOrderStatus(order.id, 'ready')}
                      className="w-full py-1.5 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-medium text-xs transition flex items-center justify-center gap-1.5"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Mark order ready</span>
                    </button>
                  ) : (
                    <div className="w-full py-1.5 text-center text-xs font-medium text-emerald-400 bg-emerald-950/30 border border-emerald-600/30 rounded-lg">
                      Ready for server pickup
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
