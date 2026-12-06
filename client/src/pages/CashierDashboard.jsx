import React, { useState, useEffect } from 'react';
import { Receipt, Banknote, CreditCard, CheckCircle2, Printer, Search, RefreshCw, Clock } from 'lucide-react';
import api from '../services/api';
import { useToast } from '../context/ToastContext';
import { playSuccessFanfare } from '../utils/soundEffects';

export default function CashierDashboard() {
  const [tables, setTables] = useState([]);
  const [selectedTable, setSelectedTable] = useState(null);
  const [tableBill, setTableBill] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState('cash');
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const { addToast } = useToast();

  const fetchTables = async () => {
    try {
      const res = await api.get('/tables');
      if (res.data.success) {
        setTables(res.data.tables);
        if (res.data.tables.length > 0 && !selectedTable) {
          setSelectedTable(res.data.tables[0]);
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
  }, []);

  useEffect(() => {
    const fetchBill = async () => {
      if (!selectedTable) return;
      try {
        const res = await api.get(`/payments/bill?restaurantSlug=zaika&tableNumber=${selectedTable.tableNumber}`);
        if (res.data.success) {
          setTableBill(res.data.bill);
        }
      } catch (e) {
        console.error(e);
      }
    };

    fetchBill();
  }, [selectedTable]);

  const handleSettleBill = async () => {
    if (!tableBill || tableBill.grandTotal <= 0) {
      addToast({ title: 'Zero Balance', message: 'No unpaid items on this table.', type: 'info' });
      return;
    }

    setProcessing(true);
    try {
      const res = await api.post('/payments/verify', {
        restaurantSlug: 'zaika',
        tableNumber: selectedTable.tableNumber,
        paymentMethod,
        amount: tableBill.grandTotal,
        tipAmount: 0
      });

      if (res.data.success) {
        playSuccessFanfare();
        addToast({
          title: 'Bill Settled Successfully!',
          message: `Recorded ${paymentMethod.toUpperCase()} payment of ₹${tableBill.grandTotal}.`,
          type: 'success'
        });
        fetchTables();
        setTableBill(null);
      }
    } catch (err) {
      addToast({
        title: 'Settlement Error',
        message: err.response?.data?.message || 'Failed to settle bill',
        type: 'error'
      });
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-zinc-800">
        <div>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-cyan-500/20 text-cyan-400 flex items-center justify-center">
              <Receipt className="w-5 h-5" />
            </div>
            <h1 className="text-xl font-black text-white">POS Cashier & Bill Settle</h1>
          </div>
          <p className="text-xs text-zinc-400 mt-0.5">Table billing, cash transactions, and official invoice printing</p>
        </div>

        <button
          onClick={fetchTables}
          className="p-2 rounded-xl bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-white"
        >
          <RefreshCw className="w-4 h-4" />
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Table Selector */}
        <div className="p-4 rounded-3xl bg-[#121212] border border-zinc-800 space-y-3">
          <h2 className="text-xs font-bold uppercase tracking-wider text-zinc-400">Select Table to Settle</h2>
          <div className="grid grid-cols-2 gap-2 max-h-[70vh] overflow-y-auto">
            {tables.map(tbl => {
              const isSelected = selectedTable?.id === tbl.id;
              const hasOrders = tbl.orders && tbl.orders.length > 0;
              return (
                <button
                  key={tbl.id}
                  onClick={() => setSelectedTable(tbl)}
                  className={`p-3 rounded-2xl border text-left transition ${
                    isSelected
                      ? 'bg-cyan-500/20 border-cyan-500 text-white font-black'
                      : hasOrders
                      ? 'bg-[#FF642D]/10 border-[#FF642D]/40 text-zinc-200'
                      : 'bg-zinc-900/60 border-zinc-800 text-zinc-400 hover:border-zinc-700'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold">{tbl.tableNumber}</span>
                    {hasOrders && <span className="w-1.5 h-1.5 rounded-full bg-[#d9531e]" />}
                  </div>
                  <p className="text-[10px] text-zinc-500 capitalize mt-1">{tbl.section}</p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Selected Table Invoice */}
        <div className="lg:col-span-2 p-6 rounded-3xl bg-[#121212] border border-zinc-800 shadow-2xl space-y-5">
          <div className="flex items-center justify-between border-b border-zinc-800 pb-4">
            <div>
              <span className="text-xs font-extrabold text-[#FF8A50] uppercase tracking-wider">
                Active Table Settlement
              </span>
              <h3 className="text-2xl font-black text-white mt-0.5">Table {selectedTable?.tableNumber || 'T01'}</h3>
            </div>

            <span className="text-3xl font-black text-emerald-400">
              ₹{tableBill ? tableBill.grandTotal : '0.00'}
            </span>
          </div>

          {/* Itemized lines */}
          <div className="space-y-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-400">Ordered Items</h4>
            {tableBill?.items && tableBill.items.length > 0 ? (
              <div className="divide-y divide-zinc-800 max-h-56 overflow-y-auto pr-1">
                {tableBill.items.map((item, idx) => (
                  <div key={idx} className="py-2 flex items-center justify-between text-xs">
                    <div>
                      <p className="font-bold text-white">{item.quantity}x {item.itemName}</p>
                      {item.customizationNotes && (
                        <p className="text-[10px] text-zinc-500">{item.customizationNotes}</p>
                      )}
                    </div>
                    <span className="font-bold text-zinc-300">₹{item.totalPrice}</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-zinc-500 py-4">No active unbilled dishes for this table.</p>
            )}
          </div>

          {/* Payment Method Selector */}
          <div className="space-y-2 pt-3 border-t border-zinc-800">
            <label className="text-xs font-bold uppercase tracking-wider text-zinc-400">Received Via</label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: 'cash', label: 'Cash Tendered', icon: Banknote },
                { id: 'upi', label: 'Direct UPI', icon: Receipt },
                { id: 'credit_card', label: 'POS Terminal Card', icon: CreditCard }
              ].map(m => {
                const Icon = m.icon;
                const isSelected = paymentMethod === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setPaymentMethod(m.id)}
                    className={`p-3 rounded-xl border text-xs font-bold flex flex-col items-center justify-center gap-1.5 transition ${
                      isSelected
                        ? 'bg-cyan-500/20 border-cyan-500 text-cyan-300'
                        : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-white'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{m.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Settle Action Button */}
          <div className="flex items-center gap-3 pt-3">
            <button
              onClick={() => window.print()}
              className="py-3.5 px-4 rounded-xl bg-zinc-900 border border-zinc-800 text-zinc-300 hover:text-white font-bold text-xs flex items-center gap-1.5"
            >
              <Printer className="w-4 h-4" />
              <span>Print Tax Invoice</span>
            </button>

            <button
              onClick={handleSettleBill}
              disabled={processing || !tableBill || tableBill.grandTotal <= 0}
              className="flex-1 py-2.5 px-4 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-medium text-xs transition active:translate-y-px disabled:opacity-50 flex items-center justify-between"
            >
              <span>{processing ? 'Recording...' : 'Mark Bill Paid & Free Table'}</span>
              <span>₹{tableBill ? tableBill.grandTotal : 0} →</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
