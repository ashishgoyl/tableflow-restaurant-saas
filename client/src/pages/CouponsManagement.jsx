import React, { useState, useEffect } from 'react';
import { Tag, Plus, X, Trash2, CheckCircle2 } from 'lucide-react';
import api from '../services/api';
import { useToast } from '../context/ToastContext';

export default function CouponsManagement() {
  const [coupons, setCoupons] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [code, setCode] = useState('');
  const [discountType, setDiscountType] = useState('percentage');
  const [discountValue, setDiscountValue] = useState(20);
  const [minOrderAmount, setMinOrderAmount] = useState(500);
  const [maxDiscountAmount, setMaxDiscountAmount] = useState(200);
  const { addToast } = useToast();

  const fetchCoupons = async () => {
    try {
      const res = await api.get('/coupons');
      if (res.data.success) {
        setCoupons(res.data.coupons);
      }
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    fetchCoupons();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!code || !discountValue) return;

    try {
      const res = await api.post('/coupons', {
        code: code.toUpperCase().trim(),
        discountType,
        discountValue,
        minOrderAmount,
        maxDiscountAmount
      });

      if (res.data.success) {
        addToast({ title: 'Coupon Created', message: `Code ${code} is now active.`, type: 'success' });
        setIsModalOpen(false);
        setCode('');
        fetchCoupons();
      }
    } catch (err) {
      addToast({ title: 'Error', message: err.response?.data?.message || 'Failed to create coupon.', type: 'error' });
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/coupons/${id}`);
      fetchCoupons();
      addToast({ title: 'Coupon Deleted', message: 'Promo code deactivated.', type: 'info' });
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-zinc-800">
        <div>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-[#FF642D]/20 text-[#FF642D] flex items-center justify-center">
              <Tag className="w-5 h-5" />
            </div>
            <h1 className="text-xl font-black text-white">Coupons & Special Offers</h1>
          </div>
          <p className="text-xs text-zinc-400 mt-0.5">Configure discounts, minimum spend limits, and promo codes</p>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="px-3.5 py-1.5 rounded-lg bg-[#d9531e] hover:bg-[#c24413] text-white text-xs font-medium flex items-center gap-1.5 transition active:translate-y-px"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Create Coupon</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {coupons.map(coupon => (
          <div
            key={coupon.id}
            className="p-5 rounded-3xl bg-[#121212] border border-zinc-800/80 shadow-2xl flex flex-col justify-between space-y-4 hover:border-zinc-700 transition"
          >
            <div>
              <div className="flex items-center justify-between">
                <span className="font-mono text-base font-black text-[#FF8A50] bg-[#FF642D]/10 px-2.5 py-1 rounded-lg border border-[#FF642D]/30">
                  {coupon.code}
                </span>
                <span className="text-xs font-bold text-emerald-400">
                  {coupon.usedCount || 0} used
                </span>
              </div>

              <div className="mt-3">
                <h4 className="text-xl font-black text-white">
                  {coupon.discountType === 'percentage' ? `${coupon.discountValue}% OFF` : `₹${coupon.discountValue} FLAT OFF`}
                </h4>
                <p className="text-xs text-zinc-400 mt-1">
                  Min order: ₹{coupon.minOrderAmount} {coupon.maxDiscountAmount ? `• Max discount: ₹${coupon.maxDiscountAmount}` : ''}
                </p>
              </div>
            </div>

            <div className="pt-2 border-t border-zinc-800 flex items-center justify-between text-xs">
              <span className="text-emerald-400 font-bold">● Active in Cart</span>
              <button
                onClick={() => handleDelete(coupon.id)}
                className="p-1 rounded text-zinc-500 hover:text-rose-400"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="w-full max-w-sm bg-[#141414] border border-zinc-800 rounded-3xl p-6 shadow-2xl space-y-4 animate-in zoom-in-95">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-white text-base">Create Promo Code</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-zinc-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreate} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-zinc-400 uppercase mb-1">Coupon Code</label>
                <input
                  type="text"
                  placeholder="e.g. FESTIVE25, DIWALI100"
                  value={code}
                  onChange={(e) => setCode(e.target.value.toUpperCase())}
                  className="w-full px-3.5 py-2.5 bg-zinc-900 border border-zinc-800 rounded-xl text-white uppercase focus:outline-none focus:border-[#FF642D]"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-bold text-zinc-400 uppercase mb-1">Type</label>
                  <select
                    value={discountType}
                    onChange={(e) => setDiscountType(e.target.value)}
                    className="w-full px-3 py-2 bg-zinc-900 border border-zinc-800 rounded-xl text-white"
                  >
                    <option value="percentage">Percentage (%)</option>
                    <option value="flat">Flat Amount (₹)</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-zinc-400 uppercase mb-1">Discount Value</label>
                  <input
                    type="number"
                    value={discountValue}
                    onChange={(e) => setDiscountValue(parseFloat(e.target.value))}
                    className="w-full px-3 py-2 bg-zinc-900 border border-zinc-800 rounded-xl text-white"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-bold text-zinc-400 uppercase mb-1">Min Order (₹)</label>
                  <input
                    type="number"
                    value={minOrderAmount}
                    onChange={(e) => setMinOrderAmount(parseFloat(e.target.value))}
                    className="w-full px-3 py-2 bg-zinc-900 border border-zinc-800 rounded-xl text-white"
                  />
                </div>
                <div>
                  <label className="block font-bold text-zinc-400 uppercase mb-1">Max Cap (₹)</label>
                  <input
                    type="number"
                    value={maxDiscountAmount}
                    onChange={(e) => setMaxDiscountAmount(parseFloat(e.target.value))}
                    className="w-full px-3 py-2 bg-zinc-900 border border-zinc-800 rounded-xl text-white"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 rounded-lg bg-[#d9531e] hover:bg-[#c24413] text-white font-medium text-xs transition active:translate-y-px mt-2"
              >
                Publish Coupon
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
