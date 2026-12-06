import React, { useState, useEffect } from 'react';
import { useParams, useSearchParams, useNavigate, Link } from 'react-router-dom';
import { Receipt, Users, CreditCard, Banknote, ShieldCheck, ArrowLeft, Heart, Check } from 'lucide-react';
import confetti from 'canvas-confetti';
import api from '../services/api';
import { useToast } from '../context/ToastContext';
import { playSuccessFanfare } from '../utils/soundEffects';

export default function TableBillPage() {
  const { restaurantSlug } = useParams();
  const [searchParams] = useSearchParams();
  const tableParam = searchParams.get('table') || 'T05';
  const navigate = useNavigate();
  const { addToast } = useToast();

  const [bill, setBill] = useState(null);
  const [loading, setLoading] = useState(true);
  const [splitMode, setSplitMode] = useState('full'); // full, equal, custom
  const [splitCount, setSplitCount] = useState(2);
  const [selectedTipPercent, setSelectedTipPercent] = useState(10); // 0, 5, 10, 15, custom
  const [customTip, setCustomTip] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('cash'); // default to cash while upi redirect is coming soon
  const [customerEmail, setCustomerEmail] = useState('');
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    const fetchBill = async () => {
      try {
        setLoading(true);
        const res = await api.get(`/payments/bill?restaurantSlug=${restaurantSlug || 'zaika'}&tableNumber=${tableParam}`);
        if (res.data.success) {
          setBill(res.data.bill);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchBill();
  }, [restaurantSlug, tableParam]);

  const baseGrandTotal = bill ? bill.grandTotal : 0;

  // Calculate tip amount
  const tipAmount = selectedTipPercent === 'custom'
    ? (parseFloat(customTip) || 0)
    : Math.round((baseGrandTotal * selectedTipPercent) / 100);

  const finalPayableTotal = Math.round((baseGrandTotal + tipAmount) * 100) / 100;
  const perPersonAmount = splitMode === 'equal' ? (finalPayableTotal / splitCount).toFixed(2) : finalPayableTotal;

  const handlePay = async () => {
    if (paymentMethod === 'upi') {
      addToast({
        title: 'Feature Coming Soon',
        message: 'Direct UPI App redirection is currently in development. Please select Cash to Waiter or Cards & Netbanking.',
        type: 'info'
      });
      return;
    }

    setProcessing(true);
    try {
      let splitInfo = null;
      if (splitMode === 'equal') {
        splitInfo = Array.from({ length: splitCount }, (_, i) => ({
          name: `Guest ${i + 1}`,
          amount: parseFloat(perPersonAmount),
          tip: 0
        }));
      }

      const res = await api.post('/payments/verify', {
        restaurantSlug: restaurantSlug || 'honey-paji',
        tableNumber: tableParam,
        paymentMethod,
        amount: splitMode === 'equal' ? parseFloat(perPersonAmount) : baseGrandTotal,
        tipAmount,
        customerEmail,
        splitInfo
      });

      if (res.data.success) {
        playSuccessFanfare();
        confetti({
          particleCount: 60,
          spread: 60,
          origin: { y: 0.6 }
        });

        addToast({
          title: 'Payment complete',
          message: `Receipt #${res.data.bill.billNumber} generated. Thank you!`,
          type: 'success'
        });

        navigate(`/restaurant/${restaurantSlug || 'honey-paji'}/receipt/${res.data.bill.id}?table=${tableParam}`);
      }
    } catch (err) {
      addToast({
        title: 'Payment error',
        message: err.response?.data?.message || 'Could not process payment.',
        type: 'error'
      });
    } finally {
      setProcessing(false);
    }
  };

  if (loading) {
    return (
      <div className="p-4 space-y-3">
        <div className="h-32 rounded-xl bg-[#141417] animate-pulse" />
        <div className="h-44 rounded-xl bg-[#141417] animate-pulse" />
      </div>
    );
  }

  return (
    <div className="p-4 space-y-3.5">
      {/* Top Bar */}
      <div className="flex items-center justify-between pb-2 border-b border-[#1e1e24]">
        <Link
          to={`/restaurant/${restaurantSlug || 'honey-paji'}/menu?table=${tableParam}`}
          className="flex items-center gap-1.5 text-xs text-zinc-400 hover:text-zinc-200 transition"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Menu</span>
        </Link>
        <span className="text-xs font-mono text-zinc-400 bg-[#141417] border border-[#232328] px-2.5 py-0.5 rounded flex items-center gap-1.5">
          <Receipt className="w-3 h-3 text-emerald-400" />
          <span>Table {tableParam}</span>
        </span>
      </div>

      {/* Bill Overview Card */}
      <div className="p-4 rounded-xl bg-[#141417] border border-[#202025] space-y-3">
        <div className="flex items-start justify-between">
          <div>
            <span className="text-[10px] font-medium text-zinc-500 uppercase tracking-wider">Invoice</span>
            <h3 className="text-base font-semibold text-zinc-100">
              {bill?.restaurantName || (restaurantSlug ? restaurantSlug.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase()) : 'Restaurant')}
            </h3>
            <p className="text-xs text-zinc-400 font-mono mt-0.5">Table {tableParam}</p>
          </div>
          <span className="text-xl font-semibold text-zinc-100 font-mono">
            ₹{baseGrandTotal}
          </span>
        </div>

        {/* Itemized Order Lines */}
        {bill?.items && bill.items.length > 0 && (
          <div className="pt-2 border-t border-[#1e1e24] divide-y divide-[#1c1c22] max-h-48 overflow-y-auto">
            {bill.items.map((item, idx) => (
              <div key={idx} className="py-1.5 flex items-center justify-between text-xs">
                <span className="text-zinc-300">{item.quantity}x {item.itemName}</span>
                <span className="font-mono text-zinc-300">₹{item.totalPrice}</span>
              </div>
            ))}
          </div>
        )}

        <div className="pt-2 border-t border-[#1e1e24] space-y-1 text-xs">
          <div className="flex justify-between text-zinc-400">
            <span>Subtotal</span>
            <span className="font-mono text-zinc-300">₹{bill?.subtotal || 0}</span>
          </div>
          {parseFloat(bill?.discountAmount || 0) > 0 && (
            <div className="flex justify-between text-emerald-400">
              <span>Coupon Discount</span>
              <span className="font-mono">-₹{bill.discountAmount}</span>
            </div>
          )}
          {parseFloat(bill?.taxAmount || 0) > 0 && (
            <div className="flex justify-between text-zinc-400">
              <span>Taxes & GST (5%)</span>
              <span className="font-mono text-zinc-300">₹{bill.taxAmount}</span>
            </div>
          )}
          <div className="flex justify-between pt-1 border-t border-[#1c1c20] font-semibold text-zinc-200">
            <span>Grand Total</span>
            <span className="font-mono text-emerald-400">₹{baseGrandTotal}</span>
          </div>
        </div>
      </div>

      {/* Split Bill Controls */}
      <div className="p-3.5 rounded-xl bg-[#141417] border border-[#202025] space-y-2.5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <Users className="w-3.5 h-3.5 text-zinc-400" />
            <h4 className="text-[11px] font-medium text-zinc-300 uppercase tracking-wider">Split bill</h4>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => setSplitMode('full')}
            className={`py-2 px-3 rounded-lg border text-xs transition ${
              splitMode === 'full'
                ? 'bg-[#1c1c22] border-zinc-400 text-zinc-100 font-medium'
                : 'bg-[#121215] border-[#222228] text-zinc-400 hover:text-zinc-200'
            }`}
          >
            Pay Full Amount
          </button>

          <button
            type="button"
            onClick={() => setSplitMode('equal')}
            className={`py-2 px-3 rounded-lg border text-xs transition ${
              splitMode === 'equal'
                ? 'bg-[#1c1c22] border-zinc-400 text-zinc-100 font-medium'
                : 'bg-[#121215] border-[#222228] text-zinc-400 hover:text-zinc-200'
            }`}
          >
            Split Equally
          </button>
        </div>

        {splitMode === 'equal' && (
          <div className="p-2.5 rounded-lg bg-[#101012] border border-[#222228] space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="text-zinc-400">Number of people:</span>
              <div className="flex items-center gap-1.5">
                {[2, 3, 4, 5].map(n => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setSplitCount(n)}
                    className={`w-6 h-6 rounded text-xs font-mono font-medium ${
                      splitCount === n ? 'bg-zinc-200 text-zinc-900' : 'bg-[#1c1c22] text-zinc-400'
                    }`}
                  >
                    {n}
                  </button>
                ))}
              </div>
            </div>
            <div className="pt-2 border-t border-[#1e1e24] flex justify-between text-xs font-medium text-zinc-200 font-mono">
              <span>Your share:</span>
              <span className="text-[#d9531e]">₹{perPersonAmount} / person</span>
            </div>
          </div>
        )}
      </div>

      {/* Tip Selector */}
      <div className="p-3.5 rounded-xl bg-[#141417] border border-[#202025] space-y-2.5">
        <div className="flex items-center gap-1.5">
          <Heart className="w-3.5 h-3.5 text-rose-400" />
          <h4 className="text-[11px] font-medium text-zinc-300 uppercase tracking-wider">Add a Tip</h4>
        </div>

        <div className="grid grid-cols-4 gap-2">
          {[0, 5, 10, 15].map(pct => (
            <button
              key={pct}
              type="button"
              onClick={() => setSelectedTipPercent(pct)}
              className={`py-1.5 rounded-lg border text-xs font-mono transition ${
                selectedTipPercent === pct
                  ? 'bg-[#1c1c22] border-zinc-400 text-zinc-100 font-medium'
                  : 'bg-[#121215] border-[#222228] text-zinc-400 hover:text-zinc-200'
              }`}
            >
              {pct === 0 ? 'No tip' : `${pct}%`}
            </button>
          ))}
        </div>
      </div>

      {/* Payment Method Selector */}
      <div className="p-3.5 rounded-xl bg-[#141417] border border-[#202025] space-y-2.5">
        <h4 className="text-[11px] font-medium text-zinc-400 uppercase tracking-wider">Payment Method</h4>

        <div className="space-y-1.5">
          {[
            {
              id: 'upi',
              name: 'Instant UPI (GPay / PhonePe / Paytm)',
              icon: ShieldCheck,
              desc: 'UPI intent app redirect',
              badge: 'Coming Soon',
              isComingSoon: true
            },
            { id: 'razorpay', name: 'Cards & Netbanking', icon: CreditCard, desc: 'Debit / Credit cards' },
            { id: 'cash', name: 'Cash to Waiter', icon: Banknote, desc: 'Pay server directly' }
          ].map(method => {
            const Icon = method.icon;
            const isSelected = paymentMethod === method.id;
            return (
              <div
                key={method.id}
                onClick={() => setPaymentMethod(method.id)}
                className={`flex items-center justify-between p-2.5 rounded-lg border cursor-pointer transition ${
                  isSelected
                    ? 'bg-[#1c1c22] border-zinc-400 text-zinc-100'
                    : 'bg-[#121215] border-[#222228] text-zinc-400 hover:text-zinc-200'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <div className={`w-7 h-7 rounded flex items-center justify-center ${isSelected ? 'bg-zinc-200 text-zinc-900' : 'bg-[#1a1a20] text-zinc-400'}`}>
                    <Icon className="w-3.5 h-3.5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="font-medium text-xs text-zinc-200">{method.name}</p>
                      {method.badge && (
                        <span className="px-1.5 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider bg-amber-500/20 text-amber-300 border border-amber-500/30">
                          {method.badge}
                        </span>
                      )}
                    </div>
                    <p className="text-[10px] text-zinc-500">{method.desc}</p>
                  </div>
                </div>
                {isSelected && <Check className="w-3.5 h-3.5 text-zinc-200" />}
              </div>
            );
          })}
        </div>

        {paymentMethod === 'upi' && (
          <div className="mt-2.5 p-2.5 rounded-lg bg-amber-500/10 border border-amber-500/25 text-amber-300 space-y-1">
            <div className="flex items-center gap-1.5 font-semibold text-xs">
              <span>⏳</span>
              <span>UPI App Redirection: Feature Coming Soon</span>
            </div>
            <p className="text-[11px] text-amber-200/80 leading-relaxed">
              Direct redirection to UPI apps (GPay, PhonePe, Paytm) is under preparation. Please select <strong>Cash to Waiter</strong> or <strong>Cards & Netbanking</strong> to complete payment for now.
            </p>
          </div>
        )}
      </div>

      {/* Optional Email for Receipt */}
      <div>
        <label className="block text-[11px] font-medium uppercase tracking-wider text-zinc-400 mb-1">
          Email Receipt (Optional)
        </label>
        <input
          type="email"
          placeholder="yourname@domain.com"
          value={customerEmail}
          onChange={(e) => setCustomerEmail(e.target.value)}
          className="w-full px-3 py-2 bg-[#121215] border border-[#232328] focus:border-zinc-500 rounded-lg text-xs text-zinc-200 placeholder-zinc-500 focus:outline-none transition"
        />
      </div>

      {/* Pay Now Button */}
      <button
        onClick={handlePay}
        disabled={processing || paymentMethod === 'upi'}
        className={`w-full py-3 px-4 rounded-lg font-medium text-xs transition active:translate-y-px flex items-center justify-between ${
          paymentMethod === 'upi'
            ? 'bg-zinc-800 text-zinc-400 cursor-not-allowed border border-zinc-700/60'
            : 'bg-emerald-600 hover:bg-emerald-500 text-white disabled:opacity-50'
        }`}
      >
        <span>
          {processing
            ? 'Processing...'
            : paymentMethod === 'upi'
            ? 'UPI App Redirect: Feature Coming Soon'
            : 'Complete payment'}
        </span>
        <span className="font-mono">₹{splitMode === 'equal' ? perPersonAmount : finalPayableTotal}</span>
      </button>
    </div>
  );
}
