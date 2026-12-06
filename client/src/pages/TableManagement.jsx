import React, { useState, useEffect } from 'react';
import { QrCode, Plus, Download, Printer, Users, Trash2, Edit2, ExternalLink, X, RefreshCw } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function TableManagement() {
  const { user } = useAuth();
  const [tables, setTables] = useState([]);
  const [selectedTableForQr, setSelectedTableForQr] = useState(null);
  const [qrModalData, setQrModalData] = useState(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [tableNumber, setTableNumber] = useState('');
  const [capacity, setCapacity] = useState(4);
  const [section, setSection] = useState('Main Dining');
  const [loading, setLoading] = useState(true);
  const { addToast } = useToast();

  const fetchTables = async () => {
    try {
      const restParam = user?.restaurantId ? { params: { restaurantId: user.restaurantId } } : {};
      const res = await api.get('/tables', restParam);
      if (res.data.success) {
        setTables(res.data.tables);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTables();
  }, [user]);

  const handleOpenQrModal = async (table) => {
    try {
      const res = await api.get(`/tables/${table.id}/qr`);
      if (res.data.success) {
        setQrModalData(res.data);
        setSelectedTableForQr(table);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleDownloadQr = () => {
    if (!qrModalData) return;
    const link = document.createElement('a');
    link.download = `QR-${qrModalData.restaurantName}-${qrModalData.tableNumber}.png`;
    link.href = qrModalData.qrDataUrl;
    link.click();
  };

  const handlePrintTableTent = () => {
    window.print();
  };

  const handleCreateTable = async (e) => {
    e.preventDefault();
    if (!tableNumber) return;

    try {
      const res = await api.post('/tables', {
        tableNumber: tableNumber.toUpperCase().trim(),
        capacity,
        section
      });

      if (res.data.success) {
        addToast({ title: 'Table Created', message: `Table ${tableNumber} created with live QR code.`, type: 'success' });
        setIsAddModalOpen(false);
        setTableNumber('');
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

  const handleDeleteTable = async (tableId) => {
    if (!window.confirm('Delete this table?')) return;
    try {
      await api.delete(`/tables/${tableId}`);
      addToast({ title: 'Table Deleted', message: 'Table removed successfully.', type: 'info' });
      fetchTables();
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-zinc-800">
        <div>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
              <QrCode className="w-5 h-5" />
            </div>
            <h1 className="text-xl font-black text-white">Table & QR Code Management</h1>
          </div>
          <p className="text-xs text-zinc-400 mt-0.5">Generate, print table tents, and manage dining tables</p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsAddModalOpen(true)}
            className="px-3.5 py-1.5 rounded-lg bg-[#d9531e] hover:bg-[#c24413] text-white text-xs font-medium flex items-center gap-1.5 transition active:translate-y-px"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Table</span>
          </button>
          <button
            onClick={fetchTables}
            className="p-2 rounded-xl bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-white"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Tables Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {tables.map(table => (
          <div
            key={table.id}
            className="p-5 rounded-3xl bg-[#121212] border border-zinc-800/80 shadow-2xl flex flex-col justify-between space-y-4 hover:border-zinc-700 transition"
          >
            <div className="flex items-start justify-between">
              <div>
                <span className="text-[10px] font-bold text-[#FF8A50] uppercase tracking-wider">{table.section}</span>
                <h3 className="text-2xl font-black text-white mt-0.5">{table.tableNumber}</h3>
                <p className="text-xs text-zinc-400 flex items-center gap-1 mt-1">
                  <Users className="w-3.5 h-3.5" />
                  <span>Capacity: {table.capacity} Guests</span>
                </p>
              </div>

              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full capitalize ${
                table.status === 'occupied' ? 'bg-[#FF642D]/20 text-[#FF8A50] border border-[#FF642D]/30' :
                table.status === 'cleaning' ? 'bg-amber-950/40 text-amber-300 border border-amber-500/30' :
                'bg-emerald-950/40 text-emerald-400 border border-emerald-500/30'
              }`}>
                {table.status}
              </span>
            </div>

            {/* Quick QR Preview */}
            <div
              onClick={() => handleOpenQrModal(table)}
              className="p-3 rounded-2xl bg-zinc-900 border border-zinc-800/80 flex items-center justify-between cursor-pointer hover:border-zinc-700 transition group"
            >
              <div className="flex items-center gap-2.5">
                <QrCode className="w-6 h-6 text-[#FF642D] group-hover:scale-110 transition" />
                <div>
                  <p className="text-xs font-bold text-white">Dining QR Code</p>
                  <p className="text-[10px] text-zinc-500">Tap to print table tent</p>
                </div>
              </div>
              <ExternalLink className="w-3.5 h-3.5 text-zinc-500 group-hover:text-white transition" />
            </div>

            {/* Controls */}
            <div className="flex items-center justify-between pt-1">
              <a
                href={`/restaurant/${user?.restaurant?.slug || 'zaika'}/menu?table=${table.tableNumber}`}
                target="_blank"
                rel="noreferrer"
                className="text-xs font-bold text-[#FF8A50] hover:underline"
              >
                Open Menu ↗
              </a>

              <button
                onClick={() => handleDeleteTable(table.id)}
                className="p-1.5 rounded-lg text-zinc-500 hover:text-rose-400 transition"
                title="Delete table"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* QR Code & Printable Table Tent Modal */}
      {qrModalData && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="w-full max-w-sm bg-[#141414] border border-zinc-800 rounded-3xl p-6 shadow-2xl space-y-5 animate-in zoom-in-95 text-center">
            <div className="flex items-center justify-between border-b border-zinc-800 pb-2 no-print">
              <h3 className="font-extrabold text-white text-base">Table Tent & QR Code</h3>
              <button onClick={() => setQrModalData(null)} className="text-zinc-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Printable Table Tent Container */}
            <div className="p-6 rounded-2xl bg-white text-black text-center space-y-3 shadow-inner">
              <div className="w-8 h-8 rounded-lg bg-black text-white flex items-center justify-center mx-auto font-black text-sm">
                Z
              </div>
              <div>
                <h4 className="font-black text-base tracking-tight">{qrModalData.restaurantName}</h4>
                <p className="text-xs text-zinc-600 font-bold mt-0.5">SCAN TO ORDER & PAY</p>
              </div>

              {/* QR Code Image */}
              <div className="p-3 bg-zinc-50 rounded-xl border-2 border-dashed border-zinc-300 inline-block">
                <img
                  src={qrModalData.qrDataUrl}
                  alt={`QR Table ${qrModalData.tableNumber}`}
                  className="w-44 h-44 mx-auto object-contain"
                />
              </div>

              <div className="pt-2">
                <span className="text-xs font-black uppercase tracking-wider text-zinc-500">YOUR ASSIGNED TABLE</span>
                <p className="text-2xl font-black text-black">{qrModalData.tableNumber}</p>
                <p className="text-[10px] text-zinc-500 mt-1">No mobile app needed • Scan with camera</p>
              </div>
            </div>

            {/* Download & Print Buttons */}
            <div className="flex items-center gap-2 no-print">
              <button
                onClick={handlePrintTableTent}
                className="flex-1 py-3 px-4 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition"
              >
                <Printer className="w-4 h-4" />
                <span>Print Table Tent</span>
              </button>

              <button
                onClick={handleDownloadQr}
                className="flex-1 py-2 px-3 rounded-lg bg-[#d9531e] hover:bg-[#c24413] text-white font-medium text-xs flex items-center justify-center gap-1.5 transition active:translate-y-px"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download PNG</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Table Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="w-full max-w-sm bg-[#141414] border border-zinc-800 rounded-3xl p-6 shadow-2xl space-y-4 animate-in zoom-in-95">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-white text-base">Add Dining Table</h3>
              <button onClick={() => setIsAddModalOpen(false)} className="text-zinc-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateTable} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-zinc-400 uppercase mb-1">Table Number</label>
                <input
                  type="text"
                  placeholder="e.g. T11, P04, VIP3"
                  value={tableNumber}
                  onChange={(e) => setTableNumber(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-zinc-900 border border-zinc-800 rounded-xl text-white uppercase focus:outline-none focus:border-[#FF642D]"
                  required
                />
              </div>

              <div>
                <label className="block font-bold text-zinc-400 uppercase mb-1">Seating Capacity</label>
                <input
                  type="number"
                  min={1}
                  max={24}
                  value={capacity}
                  onChange={(e) => setCapacity(parseInt(e.target.value))}
                  className="w-full px-3.5 py-2.5 bg-zinc-900 border border-zinc-800 rounded-xl text-white focus:outline-none focus:border-[#FF642D]"
                />
              </div>

              <div>
                <label className="block font-bold text-zinc-400 uppercase mb-1">Section</label>
                <select
                  value={section}
                  onChange={(e) => setSection(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-zinc-900 border border-zinc-800 rounded-xl text-white focus:outline-none focus:border-[#FF642D]"
                >
                  <option value="Main Dining">Main Dining</option>
                  <option value="Window Bay">Window Bay</option>
                  <option value="Patio Terrace">Patio Terrace</option>
                  <option value="Royal VIP Dining">Royal VIP Dining</option>
                  <option value="Bar Lounge">Bar Lounge</option>
                </select>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 rounded-lg bg-[#d9531e] hover:bg-[#c24413] text-white font-medium text-xs transition active:translate-y-px mt-2"
              >
                Create Table & Generate QR
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
