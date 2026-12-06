import React, { useState, useEffect } from 'react';
import {
  Settings,
  Save,
  Sparkles,
  Building2,
  Clock,
  DollarSign,
  Shield,
  Palette,
  CheckCircle2,
  AlertCircle,
  ShieldCheck,
  CreditCard,
  FileText,
  BadgeCheck
} from 'lucide-react';
import api from '../services/api';
import { useToast } from '../context/ToastContext';

export default function RestaurantSettingsPage() {
  const [restaurant, setRestaurant] = useState(null);
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const { addToast } = useToast();

  // Profile fields
  const [name, setName] = useState('');
  const [tagline, setTagline] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [taxRate, setTaxRate] = useState(5.0);
  const [serviceChargeRate, setServiceChargeRate] = useState(2.5);

  // Settings fields
  const [openingTime, setOpeningTime] = useState('11:30 AM');
  const [closingTime, setClosingTime] = useState('11:45 PM');
  const [acceptingOrders, setAcceptingOrders] = useState(true);
  const [allowGuestOrdering, setAllowGuestOrdering] = useState(true);
  const [primaryColor, setPrimaryColor] = useState('#FF642D');

  // Partner Verification & Minimal Subscription
  const [partnerStatus, setPartnerStatus] = useState(null);
  const [fssaiNumber, setFssaiNumber] = useState('');
  const [gstin, setGstin] = useState('');
  const [submittingVerification, setSubmittingVerification] = useState(false);
  const [payingFee, setPayingFee] = useState(false);

  const fetchPartnerStatus = async () => {
    try {
      const pRes = await api.get('/restaurants/partner/verification-status');
      if (pRes.data.success) {
        setPartnerStatus(pRes.data.data);
        setFssaiNumber(pRes.data.data.fssaiNumber || '');
        setGstin(pRes.data.data.gstin || '');
      }
    } catch (e) {
      console.error(e);
    }
  };

  const fetchSettings = async () => {
    try {
      const [res] = await Promise.all([
        api.get('/restaurants/zaika'),
        fetchPartnerStatus()
      ]);
      if (res.data.success) {
        const r = res.data.restaurant;
        setRestaurant(r);
        setName(r.name || '');
        setTagline(r.tagline || '');
        setPhone(r.phone || '');
        setEmail(r.email || '');
        setAddress(r.address || '');
        setTaxRate(r.taxRate || 5.0);
        setServiceChargeRate(r.serviceChargeRate || 2.5);

        if (r.settings) {
          setSettings(r.settings);
          setOpeningTime(r.settings.openingTime || '11:30 AM');
          setClosingTime(r.settings.closingTime || '11:45 PM');
          setAcceptingOrders(r.settings.acceptingOrders);
          setAllowGuestOrdering(r.settings.allowGuestOrdering);
          setPrimaryColor(r.settings.primaryColor || '#FF642D');
        }
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  const handleSubmitVerification = async (e) => {
    if (e) e.preventDefault();
    if (!fssaiNumber.trim()) {
      addToast({
        title: 'FSSAI License Required',
        message: 'Please provide your 14-digit FSSAI license number.',
        type: 'error'
      });
      return;
    }

    setSubmittingVerification(true);
    try {
      const res = await api.post('/restaurants/partner/submit-verification', {
        fssaiNumber,
        gstin
      });
      addToast({
        title: 'Verification Submitted',
        message: res.data.message || 'Details submitted for platform verification.',
        type: 'success'
      });
      fetchPartnerStatus();
    } catch (err) {
      addToast({
        title: 'Submission Error',
        message: err.response?.data?.message || 'Could not submit verification.',
        type: 'error'
      });
    } finally {
      setSubmittingVerification(false);
    }
  };

  const handlePayPartnerFee = async (cycle = 'monthly') => {
    setPayingFee(true);
    try {
      const res = await api.post('/restaurants/partner/pay-fee', { cycle });
      addToast({
        title: 'Subscription Active!',
        message: res.data.message,
        type: 'success'
      });
      fetchPartnerStatus();
    } catch (err) {
      addToast({
        title: 'Payment Error',
        message: err.response?.data?.message || 'Could not process payment.',
        type: 'error'
      });
    } finally {
      setPayingFee(false);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.put('/restaurants/profile', {
        name,
        tagline,
        phone,
        email,
        address,
        taxRate: parseFloat(taxRate),
        serviceChargeRate: parseFloat(serviceChargeRate)
      });

      await api.put('/restaurants/settings', {
        openingTime,
        closingTime,
        acceptingOrders,
        allowGuestOrdering,
        primaryColor
      });

      addToast({
        title: 'Settings Saved',
        message: 'Restaurant configuration updated successfully.',
        type: 'success'
      });
    } catch (err) {
      addToast({
        title: 'Error',
        message: err.response?.data?.message || 'Could not save settings.',
        type: 'error'
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-4xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-zinc-800">
        <div>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-[#FF642D]/20 text-[#FF642D] flex items-center justify-center">
              <Settings className="w-5 h-5" />
            </div>
            <h1 className="text-xl font-black text-white">Restaurant Settings & Configuration</h1>
          </div>
          <p className="text-xs text-zinc-400 mt-0.5">Control operational hours, QR dining rules, taxes, and brand styling</p>
        </div>

        <button
          onClick={handleSave}
          disabled={saving}
          className="px-3.5 py-1.5 rounded-lg bg-[#d9531e] hover:bg-[#c24413] text-white text-xs font-medium flex items-center gap-1.5 transition active:translate-y-px disabled:opacity-50"
        >
          <Save className="w-4 h-4" />
          <span>{saving ? 'Saving...' : 'Save Configuration'}</span>
        </button>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        {/* Verified Restaurant Partner & Minimal Subscription Card */}
        <div className="p-6 rounded-3xl bg-[#121212] border border-zinc-800 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-zinc-800/80">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-extrabold text-sm text-white uppercase tracking-wider">
                  Verified Partner Program & Subscription
                </h3>
                <p className="text-xs text-zinc-400">Compliance credentials & minimal flat platform maintenance fee</p>
              </div>
            </div>

            <div>
              {partnerStatus?.isVerified ? (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-950/60 border border-emerald-500/40 text-emerald-300 text-xs font-semibold">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Verified Dining Partner</span>
                </span>
              ) : partnerStatus?.verificationStatus === 'rejected' ? (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-950/60 border border-rose-500/40 text-rose-300 text-xs font-semibold">
                  <AlertCircle className="w-3.5 h-3.5 text-rose-400" />
                  <span>Verification Rejected</span>
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-950/60 border border-amber-500/40 text-amber-300 text-xs font-semibold">
                  <Clock className="w-3.5 h-3.5 text-amber-400" />
                  <span>Verification Pending Review</span>
                </span>
              )}
            </div>
          </div>

          {/* Verification Details Form */}
          <div className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="block font-bold text-zinc-400 uppercase mb-1">
                  FSSAI License / Registration Number (14 Digits)
                </label>
                <input
                  type="text"
                  placeholder="e.g. 10020011000456"
                  value={fssaiNumber}
                  onChange={(e) => setFssaiNumber(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-zinc-900 border border-zinc-800 rounded-xl text-white font-mono focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block font-bold text-zinc-400 uppercase mb-1">
                  GSTIN / Business Registration (15 Characters)
                </label>
                <input
                  type="text"
                  placeholder="e.g. 07AAAAA0000A1Z5"
                  value={gstin}
                  onChange={(e) => setGstin(e.target.value.toUpperCase())}
                  className="w-full px-3.5 py-2.5 bg-zinc-900 border border-zinc-800 rounded-xl text-white font-mono focus:outline-none focus:border-emerald-500"
                />
              </div>
            </div>

            <div className="flex items-center justify-between pt-1">
              <p className="text-[11px] text-zinc-400">
                {partnerStatus?.isVerified
                  ? '✓ Verified badge is publicly displayed to dining guests on table QR menus.'
                  : 'Submit your FSSAI food license for swift verification by the platform admin team.'}
              </p>
              <button
                type="button"
                onClick={handleSubmitVerification}
                disabled={submittingVerification}
                className="px-3 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-white text-xs font-medium transition disabled:opacity-50"
              >
                {submittingVerification ? 'Submitting...' : 'Submit / Update FSSAI Details'}
              </button>
            </div>
          </div>

          {/* Minimal Subscription Fee Box */}
          <div className="p-4 rounded-2xl bg-zinc-900/60 border border-zinc-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-zinc-300 uppercase tracking-wide">
                  Minimal Partner Maintenance Pass
                </span>
                <span className="px-2 py-0.5 rounded bg-zinc-800 text-[10px] font-mono text-emerald-400 font-bold">
                  ₹499 / month
                </span>
              </div>
              <p className="text-xs text-zinc-400 max-w-xl leading-relaxed">
                Flat minimal fee for verified restaurants. Unlocks table QR ordering, real-time Kitchen Display System (KDS), waiter calling, floor mapping, and cashier billing with zero revenue commissions.
              </p>
              <p className="text-[11px] text-zinc-500 font-mono mt-1">
                Status:{' '}
                <span className={partnerStatus?.isSubscriptionValid ? 'text-emerald-400 font-semibold' : 'text-amber-400 font-semibold'}>
                  {partnerStatus?.subscriptionStatus ? partnerStatus.subscriptionStatus.toUpperCase() : 'ACTIVE'}
                </span>
                {' • '}
                Expires:{' '}
                <span className="text-zinc-300">
                  {partnerStatus?.subscriptionExpiresAt ? new Date(partnerStatus.subscriptionExpiresAt).toLocaleDateString() : 'Active'}
                </span>
                {partnerStatus?.daysRemaining !== undefined && (
                  <span className="text-zinc-400"> ({partnerStatus.daysRemaining} days remaining)</span>
                )}
              </p>
            </div>

            <div className="flex sm:flex-col gap-2 flex-shrink-0">
              <button
                type="button"
                onClick={() => handlePayPartnerFee('monthly')}
                disabled={payingFee}
                className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-black font-bold text-xs transition active:translate-y-px disabled:opacity-50 flex items-center justify-center gap-1.5"
              >
                <CreditCard className="w-3.5 h-3.5" />
                <span>{payingFee ? 'Processing...' : 'Pay ₹499 / Month'}</span>
              </button>

              <button
                type="button"
                onClick={() => handlePayPartnerFee('yearly')}
                disabled={payingFee}
                className="px-3 py-1 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-300 hover:text-white text-[11px] font-medium transition text-center"
              >
                Pay Yearly (₹4,990 - 2 Mo Free)
              </button>
            </div>
          </div>
        </div>

        {/* Profile Card */}
        <div className="p-6 rounded-3xl bg-[#121212] border border-zinc-800 space-y-4">
          <h3 className="font-extrabold text-sm text-white uppercase tracking-wider flex items-center gap-2">
            <Building2 className="w-4 h-4 text-[#FF642D]" />
            <span>Restaurant Profile</span>
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block font-bold text-zinc-400 uppercase mb-1">Restaurant Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-zinc-900 border border-zinc-800 rounded-xl text-white focus:outline-none focus:border-[#FF642D]"
              />
            </div>

            <div>
              <label className="block font-bold text-zinc-400 uppercase mb-1">Tagline</label>
              <input
                type="text"
                value={tagline}
                onChange={(e) => setTagline(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-zinc-900 border border-zinc-800 rounded-xl text-white focus:outline-none focus:border-[#FF642D]"
              />
            </div>

            <div>
              <label className="block font-bold text-zinc-400 uppercase mb-1">Phone Number</label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-zinc-900 border border-zinc-800 rounded-xl text-white focus:outline-none focus:border-[#FF642D]"
              />
            </div>

            <div>
              <label className="block font-bold text-zinc-400 uppercase mb-1">Official Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-zinc-900 border border-zinc-800 rounded-xl text-white focus:outline-none focus:border-[#FF642D]"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block font-bold text-zinc-400 uppercase mb-1">Address</label>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-zinc-900 border border-zinc-800 rounded-xl text-white focus:outline-none focus:border-[#FF642D]"
              />
            </div>
          </div>
        </div>

        {/* Operating Hours & Ordering */}
        <div className="p-6 rounded-3xl bg-[#121212] border border-zinc-800 space-y-4">
          <h3 className="font-extrabold text-sm text-white uppercase tracking-wider flex items-center gap-2">
            <Clock className="w-4 h-4 text-emerald-400" />
            <span>Operating Hours & Ordering Control</span>
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block font-bold text-zinc-400 uppercase mb-1">Opening Time</label>
              <input
                type="text"
                value={openingTime}
                onChange={(e) => setOpeningTime(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-zinc-900 border border-zinc-800 rounded-xl text-white focus:outline-none focus:border-[#FF642D]"
              />
            </div>

            <div>
              <label className="block font-bold text-zinc-400 uppercase mb-1">Closing Time</label>
              <input
                type="text"
                value={closingTime}
                onChange={(e) => setClosingTime(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-zinc-900 border border-zinc-800 rounded-xl text-white focus:outline-none focus:border-[#FF642D]"
              />
            </div>

            <div className="flex items-center gap-3 pt-2">
              <input
                type="checkbox"
                id="ordersAcc"
                checked={acceptingOrders}
                onChange={(e) => setAcceptingOrders(e.target.checked)}
                className="w-4 h-4 rounded bg-zinc-800 border-zinc-700 text-[#FF642D]"
              />
              <label htmlFor="ordersAcc" className="cursor-pointer text-xs font-bold text-white">
                Accepting Online & QR Orders
              </label>
            </div>

            <div className="flex items-center gap-3 pt-2">
              <input
                type="checkbox"
                id="guestAcc"
                checked={allowGuestOrdering}
                onChange={(e) => setAllowGuestOrdering(e.target.checked)}
                className="w-4 h-4 rounded bg-zinc-800 border-zinc-700 text-[#FF642D]"
              />
              <label htmlFor="guestAcc" className="cursor-pointer text-xs font-bold text-white">
                Allow Instant Guest Ordering (No App Install)
              </label>
            </div>
          </div>
        </div>

        {/* Taxes & Financials */}
        <div className="p-6 rounded-3xl bg-[#121212] border border-zinc-800 space-y-4">
          <h3 className="font-extrabold text-sm text-white uppercase tracking-wider flex items-center gap-2">
            <DollarSign className="w-4 h-4 text-amber-400" />
            <span>Taxes & Service Charge</span>
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block font-bold text-zinc-400 uppercase mb-1">GST Tax Rate (CGST + SGST %)</label>
              <input
                type="number"
                step="0.1"
                value={taxRate}
                onChange={(e) => setTaxRate(parseFloat(e.target.value))}
                className="w-full px-3.5 py-2.5 bg-zinc-900 border border-zinc-800 rounded-xl text-white focus:outline-none focus:border-[#FF642D]"
              />
            </div>

            <div>
              <label className="block font-bold text-zinc-400 uppercase mb-1">Service Charge Rate (%)</label>
              <input
                type="number"
                step="0.1"
                value={serviceChargeRate}
                onChange={(e) => setServiceChargeRate(parseFloat(e.target.value))}
                className="w-full px-3.5 py-2.5 bg-zinc-900 border border-zinc-800 rounded-xl text-white focus:outline-none focus:border-[#FF642D]"
              />
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
