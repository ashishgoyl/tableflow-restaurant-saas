import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Building2, Utensils, Lock, Mail, Phone, User, ArrowRight, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function RegisterPage() {
  const [restaurantName, setRestaurantName] = useState('');
  const [slug, setSlug] = useState('');
  const [cuisineType, setCuisineType] = useState('North Indian & Tandoor');
  const [ownerName, setOwnerName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [fssaiNumber, setFssaiNumber] = useState('');
  const [loading, setLoading] = useState(false);

  const { registerRestaurant } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();

  const handleNameChange = (val) => {
    setRestaurantName(val);
    // Auto-generate clean slug
    if (!slug || slug === restaurantName.toLowerCase().replace(/[^a-z0-9]/g, '-')) {
      setSlug(val.toLowerCase().replace(/[^a-z0-9]/g, '-'));
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await registerRestaurant({
        restaurantName,
        slug,
        cuisineType,
        ownerName,
        email,
        phone,
        password,
        fssaiNumber
      });

      addToast({
        title: 'Restaurant Onboarded!',
        message: `Welcome to TableFlow, ${ownerName}. Your portal is ready.`,
        type: 'success'
      });

      navigate('/admin/dashboard');
    } catch (err) {
      addToast({
        title: 'Registration Error',
        message: err.response?.data?.message || 'Could not register restaurant.',
        type: 'error'
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="py-10 sm:py-16 max-w-lg mx-auto px-4 space-y-5">
      <div className="text-center space-y-1.5">
        <div className="w-10 h-10 rounded-lg bg-[#18181c] border border-[#27272f] flex items-center justify-center text-zinc-200 mx-auto">
          <Building2 className="w-5 h-5 text-[#d9531e]" />
        </div>
        <h1 className="text-xl font-semibold text-zinc-100">Register Your Restaurant</h1>
        <p className="text-xs text-zinc-400">Launch your digital menu, QR codes, and multi-station KDS</p>
      </div>

      <form onSubmit={handleRegister} className="p-4 sm:p-5 rounded-xl bg-[#141417] border border-[#202025] space-y-3.5 text-xs">
        {/* Verified Restaurant & Minimal Fee Explainer */}
        <div className="p-3.5 rounded-lg bg-emerald-950/20 border border-emerald-500/30 text-emerald-300 space-y-1">
          <div className="flex items-center gap-1.5 font-bold text-[11px] text-emerald-400">
            <ShieldCheck className="w-4 h-4" />
            <span>Verified Restaurant Partner Network</span>
          </div>
          <p className="text-[11px] text-zinc-400 leading-relaxed">
            Verified dining establishments pay a minimal maintenance fee of just <strong className="text-emerald-300 font-mono">₹499/month</strong>. Zero dining bill commission. Includes 14-day free trial to set up your floor, menu, and KDS.
          </p>
        </div>

        <div className="space-y-3">
          <h3 className="font-bold text-zinc-300 uppercase tracking-wider text-[11px]">Restaurant Details</h3>

          <div>
            <label className="block font-bold text-zinc-400 uppercase mb-1">Restaurant Name</label>
            <input
              type="text"
              placeholder="e.g. Bukhara Spice Lounge"
              value={restaurantName}
              onChange={(e) => handleNameChange(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-zinc-900 border border-zinc-800 rounded-xl text-white focus:outline-none focus:border-[#FF642D]"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-zinc-400 uppercase mb-1">URL Identifier (Slug)</label>
              <input
                type="text"
                placeholder="bukhara"
                value={slug}
                onChange={(e) => setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '-'))}
                className="w-full px-3.5 py-2.5 bg-zinc-900 border border-zinc-800 rounded-xl text-white font-mono focus:outline-none focus:border-[#FF642D]"
                required
              />
              <span className="text-[10px] text-zinc-500 mt-0.5 block">/restaurant/{slug || 'name'}/menu</span>
            </div>

            <div>
              <label className="block font-bold text-zinc-400 uppercase mb-1">Cuisine Style</label>
              <input
                type="text"
                placeholder="North Indian, Mughlai"
                value={cuisineType}
                onChange={(e) => setCuisineType(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-zinc-900 border border-zinc-800 rounded-xl text-white focus:outline-none focus:border-[#FF642D]"
              />
            </div>
          </div>

          <div>
            <label className="block font-bold text-zinc-400 uppercase mb-1">
              FSSAI Food License Number <span className="text-zinc-500 font-normal lowercase">(optional, can submit later)</span>
            </label>
            <input
              type="text"
              placeholder="e.g. 10020011000456 (14 digits)"
              value={fssaiNumber}
              onChange={(e) => setFssaiNumber(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-zinc-900 border border-zinc-800 rounded-xl text-white font-mono focus:outline-none focus:border-emerald-500"
            />
          </div>
        </div>

        <div className="space-y-3 pt-3 border-t border-zinc-800">
          <h3 className="font-bold text-zinc-300 uppercase tracking-wider text-[11px]">Owner Account</h3>

          <div>
            <label className="block font-bold text-zinc-400 uppercase mb-1">Owner Full Name</label>
            <input
              type="text"
              placeholder="e.g. Sanjeev Kapoor"
              value={ownerName}
              onChange={(e) => setOwnerName(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-zinc-900 border border-zinc-800 rounded-xl text-white focus:outline-none focus:border-[#FF642D]"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-zinc-400 uppercase mb-1">Email</label>
              <input
                type="email"
                placeholder="owner@restaurant.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-zinc-900 border border-zinc-800 rounded-xl text-white focus:outline-none focus:border-[#FF642D]"
                required
              />
            </div>

            <div>
              <label className="block font-bold text-zinc-400 uppercase mb-1">Phone</label>
              <input
                type="text"
                placeholder="+91 98765 00000"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-zinc-900 border border-zinc-800 rounded-xl text-white focus:outline-none focus:border-[#FF642D]"
              />
            </div>
          </div>

          <div>
            <label className="block font-bold text-zinc-400 uppercase mb-1">Password</label>
            <input
              type="password"
              placeholder="Create strong password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-zinc-900 border border-zinc-800 rounded-xl text-white focus:outline-none focus:border-[#FF642D]"
              required
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-2.5 rounded-lg bg-[#d9531e] hover:bg-[#c24413] text-white font-medium text-xs flex items-center justify-center gap-1.5 transition active:translate-y-px disabled:opacity-50 mt-3"
        >
          <span>{loading ? 'Creating...' : 'Register restaurant'}</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>

        <p className="text-center text-zinc-400 text-xs pt-1">
          Already registered?{' '}
          <Link to="/login" className="text-[#FF8A50] font-bold hover:underline">
            Sign in here
          </Link>
        </p>
      </form>
    </div>
  );
}
