import React, { useState, useEffect } from 'react';
import { useParams, useSearchParams, Link } from 'react-router-dom';
import { Printer, Download, Mail, CheckCircle2, Star, ArrowLeft, Utensils } from 'lucide-react';
import api from '../services/api';
import { useToast } from '../context/ToastContext';

export default function DigitalReceiptPage() {
  const { restaurantSlug, receiptId } = useParams();
  const [searchParams] = useSearchParams();
  const tableParam = searchParams.get('table') || 'T05';
  const [receipt, setReceipt] = useState(null);
  const [loading, setLoading] = useState(true);
  const { addToast } = useToast();

  useEffect(() => {
    const fetchReceipt = async () => {
      try {
        const res = await api.get(`/payments/receipt/${receiptId}`);
        if (res.data.success) {
          setReceipt(res.data.receipt);
        }
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };

    fetchReceipt();
  }, [receiptId]);

  const handlePrint = () => {
    window.print();
  };

  const handleEmailReceipt = () => {
    addToast({
      title: 'Receipt Emailed!',
      message: 'A digital copy of this tax invoice has been sent to your inbox.',
      type: 'success'
    });
  };

  return (
    <div className="p-4 space-y-4">
      {/* Top action bar */}
      <div className="flex items-center justify-between pb-2 border-b border-zinc-800 no-print">
        <Link
          to={`/restaurant/${receipt?.restaurant?.slug || restaurantSlug || 'zaika'}/menu?table=${tableParam}`}
          className="flex items-center gap-1.5 text-xs font-semibold text-zinc-400 hover:text-white"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Dining Menu</span>
        </Link>

        <div className="flex items-center gap-2">
          <button
            onClick={handlePrint}
            className="p-2 rounded-xl bg-zinc-900 border border-zinc-800 text-zinc-300 hover:text-white text-xs font-bold flex items-center gap-1.5"
            title="Print Receipt"
          >
            <Printer className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Print</span>
          </button>
        </div>
      </div>

      {/* Thermal Invoice Card */}
      <div className="p-6 rounded-3xl bg-white text-black font-mono shadow-2xl space-y-4 border border-zinc-200">
        <div className="text-center pb-4 border-b-2 border-dashed border-zinc-300">
          <div className="w-10 h-10 rounded-xl bg-black text-white flex items-center justify-center mx-auto mb-2 font-black text-lg uppercase">
            {receipt?.restaurant?.name ? receipt.restaurant.name.trim().charAt(0) : 'R'}
          </div>
          <h2 className="text-lg font-black tracking-tight">{receipt?.restaurant?.name || 'Restaurant Dining'}</h2>
          <p className="text-[11px] text-zinc-600 mt-0.5">
            {receipt?.restaurant?.address || (receipt?.restaurant?.city ? `${receipt.restaurant.city}, India` : 'Main Dining Hall')}
          </p>
          <p className="text-[10px] text-zinc-500">
            {receipt?.restaurant?.gstin ? `GSTIN: ${receipt.restaurant.gstin}` : 'GST: Registered Dine-In'} • {receipt?.restaurant?.fssaiNumber ? `FSSAI: ${receipt.restaurant.fssaiNumber}` : 'FSSAI Lic: 10024011000987'}
          </p>
        </div>

        <div className="flex justify-between text-xs text-zinc-700 py-1 border-b border-dashed border-zinc-300">
          <div>
            <p className="font-bold">INVOICE: #{receipt?.billNumber || 'INV-000000'}</p>
            <p className="text-[10px]">Table: {receipt?.table?.tableNumber || tableParam}</p>
          </div>
          <div className="text-right">
            <p>{new Date(receipt?.paidAt || Date.now()).toLocaleDateString()}</p>
            <p className="text-[10px]">{new Date(receipt?.paidAt || Date.now()).toLocaleTimeString()}</p>
          </div>
        </div>

        {/* Bill Splits if split */}
        {receipt?.splits && receipt.splits.length > 0 && (
          <div className="py-2 border-b border-dashed border-zinc-300">
            <p className="text-[11px] font-bold text-zinc-800 mb-1">SPLIT PAYMENT BREAKDOWN:</p>
            {receipt.splits.map((s, idx) => (
              <div key={idx} className="flex justify-between text-[11px] text-zinc-600">
                <span>{s.participantName} ({s.paymentMethod?.toUpperCase()})</span>
                <span className="font-bold">₹{s.totalPayable}</span>
              </div>
            ))}
          </div>
        )}

        {/* Total Summary */}
        <div className="space-y-1.5 text-xs pt-1">
          <div className="flex justify-between text-zinc-600">
            <span>Subtotal</span>
            <span>₹{receipt?.subtotal || '0.00'}</span>
          </div>
          <div className="flex justify-between text-zinc-600">
            <span>CGST (2.5%)</span>
            <span>₹{((receipt?.taxAmount || 0) / 2).toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-zinc-600">
            <span>SGST (2.5%)</span>
            <span>₹{((receipt?.taxAmount || 0) / 2).toFixed(2)}</span>
          </div>
          {parseFloat(receipt?.tipAmount || 0) > 0 && (
            <div className="flex justify-between text-zinc-600 font-semibold">
              <span>Staff Gratuity / Tip</span>
              <span>₹{receipt.tipAmount}</span>
            </div>
          )}
          <div className="flex justify-between text-base font-black text-black pt-2 border-t-2 border-black">
            <span>TOTAL PAID</span>
            <span>₹{receipt?.grandTotal || '0.00'}</span>
          </div>
        </div>

        {/* Payment confirmation tag */}
        <div className="pt-3 border-t-2 border-dashed border-zinc-300 text-center">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-black">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
            <span>PAID IN FULL</span>
          </div>
          <p className="text-[10px] text-zinc-500 mt-2">
            Thank you for dining with us! Powered by TableFlow SaaS.
          </p>
        </div>
      </div>

      {/* Feedback Prompt Card */}
      <div className="p-4 rounded-xl bg-[#141417] border border-[#202025] text-center space-y-2.5 no-print">
        <div className="flex items-center justify-center gap-1 text-amber-400">
          {[1, 2, 3, 4, 5].map(s => (
            <Star key={s} className="w-4 h-4 fill-amber-400" />
          ))}
        </div>
        <div>
          <h4 className="font-medium text-zinc-200 text-xs">How was your dining experience?</h4>
          <p className="text-[11px] text-zinc-500 mt-0.5">Your rating helps our culinary and floor staff improve.</p>
        </div>
        <Link
          to={`/restaurant/${restaurantSlug || 'zaika'}/feedback?table=${tableParam}`}
          className="inline-block w-full py-2 px-3 rounded-lg bg-[#d9531e] hover:bg-[#c24413] text-white font-medium text-xs transition active:translate-y-px"
        >
          Leave Feedback →
        </Link>
      </div>
    </div>
  );
}
