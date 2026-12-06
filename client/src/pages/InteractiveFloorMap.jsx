import React, { useState, useEffect, useRef } from 'react';
import { Map, Plus, Users, QrCode, ShoppingBag, X, Trash2, RefreshCw } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { getSocket } from '../services/socket';

export default function InteractiveFloorMap() {
  const { user } = useAuth();
  const [tables, setTables] = useState([]);
  const [selectedTable, setSelectedTable] = useState(null);
  const [isAddingTable, setIsAddingTable] = useState(false);
  const [newTableNum, setNewTableNum] = useState('');
  const [newTableCap, setNewTableCap] = useState(4);
  const [newTableSec, setNewTableSec] = useState('Main Dining');
  const [loading, setLoading] = useState(true);
  const { addToast } = useToast();

  const floorRef = useRef(null);
  const [draggingTableId, setDraggingTableId] = useState(null);

  const fetchTables = async () => {
    try {
      const restParam = user?.restaurantId ? { params: { restaurantId: user.restaurantId } } : {};
      const res = await api.get('/tables', restParam);
      if (res.data.success) {
        setTables(res.data.tables);
        if (selectedTable) {
          const updated = res.data.tables.find(t => t.id === selectedTable.id);
          if (updated) setSelectedTable(updated);
        }
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTables();

    const socket = getSocket();
    const handleUpdate = () => fetchTables();
    socket.on('table:update', handleUpdate);
    socket.on('table:status_change', handleUpdate);
    socket.on('order:new', handleUpdate);
    socket.on('order:status_update', handleUpdate);

    return () => {
      socket.off('table:update', handleUpdate);
      socket.off('table:status_change', handleUpdate);
      socket.off('order:new', handleUpdate);
      socket.off('order:status_update', handleUpdate);
    };
  }, []);

  const handleMouseDown = (e, tableId) => {
    setDraggingTableId(tableId);
  };

  const handleMouseMove = (e) => {
    if (!draggingTableId || !floorRef.current) return;
    const rect = floorRef.current.getBoundingClientRect();
    const x = Math.max(20, Math.min(rect.width - 100, e.clientX - rect.left - 40));
    const y = Math.max(20, Math.min(rect.height - 100, e.clientY - rect.top - 40));

    setTables(prev => prev.map(t => t.id === draggingTableId ? { ...t, posX: Math.round(x), posY: Math.round(y) } : t));
  };

  const handleTouchStart = (e, tableId) => {
    setDraggingTableId(tableId);
  };

  const handleTouchMove = (e) => {
    if (!draggingTableId || !floorRef.current || !e.touches[0]) return;
    const touch = e.touches[0];
    const rect = floorRef.current.getBoundingClientRect();
    const x = Math.max(20, Math.min(rect.width - 100, touch.clientX - rect.left - 40));
    const y = Math.max(20, Math.min(rect.height - 100, touch.clientY - rect.top - 40));

    setTables(prev => prev.map(t => t.id === draggingTableId ? { ...t, posX: Math.round(x), posY: Math.round(y) } : t));
  };

  const handleMouseUp = async () => {
    if (draggingTableId) {
      const targetTable = tables.find(t => t.id === draggingTableId);
      if (targetTable) {
        try {
          await api.patch(`/tables/${targetTable.id}/position`, {
            posX: targetTable.posX,
            posY: targetTable.posY
          });
        } catch (e) {}
      }
      setDraggingTableId(null);
    }
  };

  const handleAddTable = async (e) => {
    e.preventDefault();
    if (!newTableNum) return;

    // Calculate smart grid coordinates to prevent overlapping
    const idx = tables.length;
    const colIndex = idx % 4;
    const rowIndex = Math.floor(idx / 4);
    const computedX = 60 + (colIndex * 150);
    const computedY = 60 + (rowIndex * 140);

    try {
      const res = await api.post('/tables', {
        tableNumber: newTableNum.toUpperCase().trim(),
        capacity: newTableCap,
        section: newTableSec,
        posX: computedX,
        posY: computedY
      });

      if (res.data.success) {
        addToast({ title: 'Table added', message: `Table ${newTableNum} added to floor map.`, type: 'success' });
        setIsAddingTable(false);
        setNewTableNum('');
        fetchTables();
      }
    } catch (err) {
      addToast({
        title: 'Error',
        message: err.response?.data?.message || 'Could not create table.',
        type: 'error'
      });
    }
  };

  const handleStatusChange = async (tableId, status) => {
    try {
      await api.patch(`/tables/${tableId}/status`, { status });
      fetchTables();
      addToast({ title: 'Table updated', message: `Table status changed to ${status}.`, type: 'info' });
    } catch (e) {
      console.error(e);
    }
  };

  const handleDeleteTable = async (tableId) => {
    if (!window.confirm('Delete this table?')) return;
    try {
      await api.delete(`/tables/${tableId}`);
      setSelectedTable(null);
      fetchTables();
      addToast({ title: 'Table removed', message: 'Table deleted from floor.', type: 'info' });
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-4 max-w-7xl mx-auto">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#1e1e24]">
        <div>
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-[#18181c] border border-[#27272f] text-zinc-300 flex items-center justify-center">
              <Map className="w-4 h-4 text-[#d9531e]" />
            </div>
            <h1 className="text-lg font-semibold text-zinc-100">Interactive Floor Map</h1>
          </div>
          <p className="text-xs text-zinc-400 mt-0.5">Drag tables to adjust layout • Click any table to inspect live status</p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsAddingTable(true)}
            className="px-3 py-1.5 rounded-lg bg-[#d9531e] hover:bg-[#c24413] text-white text-xs font-medium flex items-center gap-1.5 transition active:translate-y-px"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Table</span>
          </button>

          <button
            onClick={fetchTables}
            className="p-1.5 rounded-lg bg-[#141417] border border-[#232328] text-zinc-400 hover:text-zinc-200"
            title="Refresh"
          >
            <RefreshCw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Legend & Status Guide */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-2.5 rounded-lg bg-[#141417] border border-[#202025] text-xs">
        <div className="flex flex-wrap items-center gap-3 text-zinc-400">
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-emerald-950/60 border border-emerald-600/70" />
            <span>Available</span>
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-[#161311] border border-[#d9531e]/70" />
            <span>Occupied</span>
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-amber-950/40 border border-amber-600/60" />
            <span>Cleaning</span>
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-purple-950/40 border border-purple-600/60" />
            <span>Reserved</span>
          </span>
        </div>

        <span className="text-[11px] text-zinc-500 font-mono">
          Drag to reposition
        </span>
      </div>

      {/* Interactive Floor Canvas & Inspection Drawer */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Floor Canvas Area */}
        <div
          ref={floorRef}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleMouseUp}
          className="lg:col-span-2 h-[500px] rounded-xl bg-[#101012] border border-[#202025] relative overflow-hidden select-none"
          style={{
            backgroundImage: 'radial-gradient(#22222a 1px, transparent 1px)',
            backgroundSize: '20px 20px'
          }}
        >
          {/* Section Marker Labels */}
          <div className="absolute top-3 left-4 text-[9px] font-mono uppercase tracking-widest text-zinc-600 pointer-events-none">
            [WINDOW BAY • CORRIDOR]
          </div>
          <div className="absolute top-3 right-4 text-[9px] font-mono uppercase tracking-widest text-zinc-600 pointer-events-none">
            [VIP DINING]
          </div>
          <div className="absolute bottom-3 left-4 text-[9px] font-mono uppercase tracking-widest text-zinc-600 pointer-events-none">
            [TERRACE]
          </div>

          {/* Render Tables on Coordinates */}
          {tables.map(table => {
            const isSelected = selectedTable?.id === table.id;
            const isOccupied = table.status === 'occupied';
            const isCleaning = table.status === 'cleaning';
            const isReserved = table.status === 'reserved';

            let tableColor = 'border-emerald-600/60 bg-[#121614] text-zinc-200';
            if (isOccupied) tableColor = 'border-[#d9531e]/70 bg-[#181311] text-zinc-200';
            if (isCleaning) tableColor = 'border-amber-600/60 bg-[#181511] text-zinc-200';
            if (isReserved) tableColor = 'border-purple-600/60 bg-[#16121a] text-zinc-200';

            return (
              <div
                key={table.id}
                onMouseDown={(e) => handleMouseDown(e, table.id)}
                onTouchStart={(e) => handleTouchStart(e, table.id)}
                onClick={() => setSelectedTable(table)}
                style={{
                  transform: `translate(${table.posX || 100}px, ${table.posY || 100}px)`
                }}
                className={`absolute w-20 h-20 rounded-xl border flex flex-col items-center justify-center p-1.5 cursor-grab active:cursor-grabbing transition-transform ${tableColor} ${
                  isSelected ? 'ring-1 ring-white z-20' : 'hover:border-zinc-400 z-10'
                }`}
              >
                <div className="flex items-center gap-1 font-mono font-medium text-xs text-zinc-100">
                  <span>{table.tableNumber}</span>
                  {isOccupied && <span className="w-1.5 h-1.5 rounded-full bg-[#d9531e]" />}
                </div>

                <div className="flex items-center gap-0.5 text-[10px] text-zinc-400 mt-0.5 font-mono">
                  <Users className="w-2.5 h-2.5" />
                  <span>{table.capacity}p</span>
                </div>

                <span className="text-[8px] uppercase font-mono tracking-wider mt-0.5 text-zinc-400 truncate max-w-full px-0.5">
                  {table.status}
                </span>
              </div>
            );
          })}
        </div>

        {/* Selected Table Inspection Drawer */}
        <div className="p-4 rounded-xl bg-[#141417] border border-[#202025] flex flex-col justify-between space-y-3">
          {selectedTable ? (
            <div className="space-y-3">
              <div className="flex items-center justify-between border-b border-[#1e1e24] pb-2.5">
                <div>
                  <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-wider">
                    Inspector
                  </span>
                  <h3 className="text-base font-semibold text-zinc-100 font-mono mt-0.5">{selectedTable.tableNumber}</h3>
                </div>
                <button
                  onClick={() => setSelectedTable(null)}
                  className="w-6 h-6 rounded-md hover:bg-[#202026] text-zinc-400 hover:text-white flex items-center justify-center"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Status & Attributes */}
              <div className="space-y-1.5 text-xs">
                <div className="flex justify-between py-1 border-b border-[#1c1c22]">
                  <span className="text-zinc-500">Status:</span>
                  <span className="font-mono capitalize text-zinc-200">{selectedTable.status}</span>
                </div>
                <div className="flex justify-between py-1 border-b border-[#1c1c22]">
                  <span className="text-zinc-500">Capacity:</span>
                  <span className="font-mono text-zinc-200">{selectedTable.capacity} guests</span>
                </div>
                <div className="flex justify-between py-1 border-b border-[#1c1c22]">
                  <span className="text-zinc-500">Section:</span>
                  <span className="text-zinc-200">{selectedTable.section}</span>
                </div>
                <div className="flex justify-between py-1 border-b border-[#1c1c22]">
                  <span className="text-zinc-500">Assigned waiter:</span>
                  <span className="text-zinc-200">
                    {selectedTable.assignedWaiter?.name || 'Rohan Singh'}
                  </span>
                </div>
              </div>

              {/* Active Orders on this table */}
              <div className="space-y-1.5 pt-1">
                <h4 className="text-[11px] font-medium text-zinc-400 uppercase tracking-wider flex items-center gap-1.5">
                  <ShoppingBag className="w-3 h-3 text-zinc-400" />
                  <span>Orders ({selectedTable.orders?.length || 0})</span>
                </h4>
                {selectedTable.orders && selectedTable.orders.length > 0 ? (
                  <div className="space-y-1">
                    {selectedTable.orders.map(o => (
                      <div key={o.id} className="p-2 rounded bg-[#101012] border border-[#202025] flex items-center justify-between text-xs">
                        <div>
                          <p className="font-mono text-zinc-200">#{o.orderNumber}</p>
                          <p className="text-[10px] text-zinc-400 font-mono uppercase">{o.status}</p>
                        </div>
                        <span className="font-mono text-zinc-200">₹{o.totalAmount}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-[11px] text-zinc-500">No active orders.</p>
                )}
              </div>

              {/* Quick Status Buttons */}
              <div className="space-y-1 pt-1">
                <span className="text-[10px] font-mono text-zinc-500 uppercase">Change Status:</span>
                <div className="grid grid-cols-2 gap-1.5 text-xs">
                  {['available', 'occupied', 'cleaning', 'reserved'].map(st => (
                    <button
                      key={st}
                      onClick={() => handleStatusChange(selectedTable.id, st)}
                      className={`py-1 px-1.5 rounded border capitalize font-mono text-[11px] ${
                        selectedTable.status === st
                          ? 'bg-zinc-200 border-zinc-200 text-zinc-900 font-medium'
                          : 'bg-[#101012] border-[#222228] text-zinc-400 hover:text-zinc-200'
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>

              {/* QR Code link */}
              <div className="pt-1">
                <a
                  href={`/restaurant/${user?.restaurant?.slug || 'zaika'}/menu?table=${selectedTable.tableNumber}`}
                  target="_blank"
                  rel="noreferrer"
                  className="w-full py-1.5 px-2.5 rounded-lg bg-[#18181c] border border-[#27272f] text-zinc-300 hover:text-white text-xs font-medium flex items-center justify-center gap-1.5 transition"
                >
                  <QrCode className="w-3.5 h-3.5 text-[#d9531e]" />
                  <span>Customer QR view</span>
                </a>
              </div>

              {/* Delete button */}
              <button
                onClick={() => handleDeleteTable(selectedTable.id)}
                className="w-full py-1.5 text-xs text-zinc-500 hover:text-rose-400 transition flex items-center justify-center gap-1"
              >
                <Trash2 className="w-3 h-3" />
                <span>Delete Table</span>
              </button>
            </div>
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-center p-4 text-zinc-500 space-y-1.5">
              <Map className="w-8 h-8 text-zinc-600" />
              <p className="text-xs font-medium text-zinc-300">Select a table</p>
              <p className="text-[11px] text-zinc-500">Click any table on the floor map to inspect its details and orders.</p>
            </div>
          )}
        </div>
      </div>

      {/* Add Table Modal */}
      {isAddingTable && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
          <div className="w-full max-w-sm bg-[#141417] border border-[#222228] rounded-xl p-5 shadow-overlay space-y-3 animate-in fade-in">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-sm text-zinc-100">Add Floor Table</h3>
              <button onClick={() => setIsAddingTable(false)} className="text-zinc-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleAddTable} className="space-y-3">
              <div>
                <label className="block text-[11px] font-medium text-zinc-400 uppercase mb-1">Table Number</label>
                <input
                  type="text"
                  placeholder="e.g. T11, P01"
                  value={newTableNum}
                  onChange={(e) => setNewTableNum(e.target.value)}
                  className="w-full px-3 py-1.5 bg-[#101012] border border-[#232328] focus:border-zinc-500 rounded text-xs text-zinc-200 uppercase focus:outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-[11px] font-medium text-zinc-400 uppercase mb-1">Capacity</label>
                <input
                  type="number"
                  min={1}
                  max={20}
                  value={newTableCap}
                  onChange={(e) => setNewTableCap(parseInt(e.target.value))}
                  className="w-full px-3 py-1.5 bg-[#101012] border border-[#232328] focus:border-zinc-500 rounded text-xs text-zinc-200 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-medium text-zinc-400 uppercase mb-1">Section</label>
                <select
                  value={newTableSec}
                  onChange={(e) => setNewTableSec(e.target.value)}
                  className="w-full px-3 py-1.5 bg-[#101012] border border-[#232328] focus:border-zinc-500 rounded text-xs text-zinc-200 focus:outline-none"
                >
                  <option value="Main Dining">Main Dining</option>
                  <option value="Window Bay">Window Bay</option>
                  <option value="Patio Terrace">Patio Terrace</option>
                  <option value="VIP Lounge">VIP Lounge</option>
                </select>
              </div>

              <button
                type="submit"
                className="w-full py-2 rounded-lg bg-[#d9531e] hover:bg-[#c24413] text-white font-medium text-xs transition active:translate-y-px mt-1"
              >
                Create table
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
