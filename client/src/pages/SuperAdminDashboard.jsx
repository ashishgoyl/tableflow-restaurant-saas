import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import {
  Shield,
  ShieldCheck,
  Building2,
  Users,
  CreditCard,
  CheckCircle2,
  XCircle,
  RefreshCw,
  Search,
  ExternalLink,
  Clock,
  AlertTriangle,
  FileText,
  Utensils,
  Layers,
  ArrowUpRight,
  TrendingUp,
  Sliders,
  DollarSign
} from 'lucide-react';
import api from '../services/api';
import { useToast } from '../context/ToastContext';

export default function SuperAdminDashboard() {
  const location = useLocation();
  const navigate = useNavigate();
  const { addToast } = useToast();

  // Determine active tab from route or default
  const getInitialTab = () => {
    if (location.pathname.includes('/restaurants')) return 'directory';
    if (location.pathname.includes('/verifications')) return 'verifications';
    if (location.pathname.includes('/billing')) return 'billing';
    return 'overview';
  };

  const [activeTab, setActiveTab] = useState(getInitialTab());
  const [stats, setStats] = useState(null);
  const [restaurants, setRestaurants] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [verificationFilter, setVerificationFilter] = useState('all');
  const [loading, setLoading] = useState(true);

  // Sync tab if URL changes
  useEffect(() => {
    setActiveTab(getInitialTab());
  }, [location.pathname]);

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    if (tab === 'overview') navigate('/super-admin/dashboard');
    else if (tab === 'directory') navigate('/super-admin/restaurants');
    else if (tab === 'verifications') navigate('/super-admin/verifications');
    else if (tab === 'billing') navigate('/super-admin/billing');
  };

  const fetchData = async () => {
    setLoading(true);
    try {
      const [stRes, restRes] = await Promise.all([
        api.get('/super-admin/stats'),
        api.get('/super-admin/restaurants')
      ]);

      if (stRes.data.success) setStats(stRes.data.stats);
      if (restRes.data.success) setRestaurants(restRes.data.restaurants);
    } catch (e) {
      console.error(e);
      addToast({
        title: 'Data Load Error',
        message: e?.response?.data?.message || 'Could not fetch super admin metrics.',
        type: 'error'
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleToggleStatus = async (restaurantId, currentStatus) => {
    const nextStatus = currentStatus === 'active' ? 'suspended' : 'active';
    try {
      await api.patch(`/super-admin/restaurants/${restaurantId}/status`, { status: nextStatus });
      addToast({
        title: 'Tenant Status Updated',
        message: `Restaurant status updated to ${nextStatus}.`,
        type: 'info'
      });
      fetchData();
    } catch (e) {
      console.error(e);
    }
  };

  const handleVerify = async (restaurantId, restaurantName) => {
    try {
      const res = await api.post(`/super-admin/restaurants/${restaurantId}/verify`);
      addToast({
        title: 'Partner Verified',
        message: `"${restaurantName}" approved as Verified Dining Partner.`,
        type: 'success'
      });
      fetchData();
    } catch (e) {
      console.error(e);
    }
  };

  const handleReject = async (restaurantId, restaurantName) => {
    const reason = window.prompt(
      `Enter rejection reason for "${restaurantName}":`,
      'FSSAI food license documentation invalid or illegible.'
    );
    if (reason === null) return;

    try {
      const res = await api.post(`/super-admin/restaurants/${restaurantId}/reject`, { reason });
      addToast({
        title: 'Verification Rejected',
        message: `"${restaurantName}" rejected: ${reason}`,
        type: 'warning'
      });
      fetchData();
    } catch (e) {
      console.error(e);
    }
  };

  const handleExtendSubscription = async (restaurantId, restaurantName, days = 30) => {
    try {
      const res = await api.post(`/super-admin/restaurants/${restaurantId}/subscription`, { days });
      addToast({
        title: 'Subscription Extended',
        message: `Extended ${days} days for "${restaurantName}".`,
        type: 'success'
      });
      fetchData();
    } catch (e) {
      console.error(e);
    }
  };

  const filteredRestaurants = restaurants.filter(r => {
    const q = (searchQuery || '').trim().toLowerCase();
    const name = (r.name || '').toLowerCase();
    const slug = (r.slug || '').toLowerCase();
    const fssai = (r.fssaiNumber || '').toLowerCase();
    const city = (r.city || '').toLowerCase();

    const matchesSearch = !q || name.includes(q) || slug.includes(q) || fssai.includes(q) || city.includes(q);

    if (activeTab === 'verifications') {
      if (verificationFilter === 'pending') return matchesSearch && (r.verificationStatus === 'pending' || !r.isVerified);
      if (verificationFilter === 'verified') return matchesSearch && r.isVerified;
      if (verificationFilter === 'rejected') return matchesSearch && r.verificationStatus === 'rejected';
    }

    return matchesSearch;
  });

  const pendingVerificationList = restaurants.filter(r => r.verificationStatus === 'pending');

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#1c1c22]">
        <div>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-purple-500/10 border border-purple-500/20 text-purple-400 flex items-center justify-center">
              <Shield className="w-4 h-4" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-white tracking-tight">Platform Master Control</h1>
              <p className="text-xs text-zinc-400">
                Multi-tenant restaurant registry, FSSAI compliance verification, usage tracking, and SaaS subscriptions
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={fetchData}
            className="p-2 rounded-xl bg-[#141418] hover:bg-[#1a1a20] border border-[#232328] text-zinc-400 hover:text-white transition"
            title="Refresh Platform Metrics"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-purple-400' : ''}`} />
          </button>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex items-center gap-2 border-b border-[#1c1c22] pb-3 overflow-x-auto no-scrollbar">
        <button
          onClick={() => handleTabChange('overview')}
          className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition ${
            activeTab === 'overview'
              ? 'bg-purple-950/50 border border-purple-500/50 text-purple-200 shadow-sm'
              : 'text-zinc-400 hover:text-zinc-200 hover:bg-[#141418]'
          }`}
        >
          <span>Executive Overview</span>
        </button>

        <button
          onClick={() => handleTabChange('directory')}
          className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition ${
            activeTab === 'directory'
              ? 'bg-purple-950/50 border border-purple-500/50 text-purple-200 shadow-sm'
              : 'text-zinc-400 hover:text-zinc-200 hover:bg-[#141418]'
          }`}
        >
          <span>Restaurants & Usage</span>
          <span className="px-1.5 py-0.2 rounded-full bg-zinc-800 text-[10px] font-mono text-zinc-300">
            {restaurants.length}
          </span>
        </button>

        <button
          onClick={() => handleTabChange('verifications')}
          className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition ${
            activeTab === 'verifications'
              ? 'bg-amber-950/50 border border-amber-500/50 text-amber-200 shadow-sm'
              : 'text-zinc-400 hover:text-zinc-200 hover:bg-[#141418]'
          }`}
        >
          <span>Verification Queue</span>
          {pendingVerificationList.length > 0 && (
            <span className="px-1.5 py-0.2 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/40 text-[10px] font-mono font-bold">
              {pendingVerificationList.length}
            </span>
          )}
        </button>

        <button
          onClick={() => handleTabChange('billing')}
          className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition ${
            activeTab === 'billing'
              ? 'bg-emerald-950/50 border border-emerald-500/50 text-emerald-200 shadow-sm'
              : 'text-zinc-400 hover:text-zinc-200 hover:bg-[#141418]'
          }`}
        >
          <span>Billing Cycles & Plans</span>
          <span className="px-1.5 py-0.2 rounded-full bg-emerald-950 text-emerald-400 border border-emerald-500/30 text-[10px] font-mono font-bold">
            ₹499/mo
          </span>
        </button>
      </div>

      {/* KPI Stats Row (Always visible summary) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="p-4 rounded-2xl bg-[#121216] border border-[#1e1e26] shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-mono uppercase tracking-wider text-zinc-400">Platform MRR</span>
            <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-emerald-950/60 text-emerald-300 border border-emerald-500/30">
              ₹499 / tenant
            </span>
          </div>
          <p className="text-2xl font-bold text-emerald-400 mt-2 font-mono">
            ₹{stats?.mrr ? stats.mrr.toLocaleString() : '1,497'}
          </p>
          <p className="text-[11px] text-zinc-400 mt-0.5">Recurring SaaS revenue</p>
        </div>

        <div className="p-4 rounded-2xl bg-[#121216] border border-[#1e1e26] shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-mono uppercase tracking-wider text-zinc-400">Verified Partners</span>
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
          </div>
          <p className="text-2xl font-bold text-white mt-2 font-mono">
            {stats?.verifiedRestaurants ?? restaurants.filter(r => r.isVerified).length}
            <span className="text-xs text-zinc-400 font-normal"> / {restaurants.length}</span>
          </p>
          <p className="text-[11px] text-emerald-400 mt-0.5">FSSAI certified</p>
        </div>

        <div className="p-4 rounded-2xl bg-[#121216] border border-[#1e1e26] shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-mono uppercase tracking-wider text-zinc-400">Pending Reviews</span>
            <AlertTriangle className="w-4 h-4 text-amber-400" />
          </div>
          <p className="text-2xl font-bold text-amber-300 mt-2 font-mono">
            {stats?.pendingVerifications ?? pendingVerificationList.length}
          </p>
          <p className="text-[11px] text-zinc-400 mt-0.5">Applications awaiting review</p>
        </div>

        <div className="p-4 rounded-2xl bg-[#121216] border border-[#1e1e26] shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-mono uppercase tracking-wider text-zinc-400">Platform GMV</span>
            <TrendingUp className="w-4 h-4 text-purple-400" />
          </div>
          <p className="text-2xl font-bold text-purple-300 mt-2 font-mono">
            ₹{stats?.totalPlatformGMV ? Math.round(stats.totalPlatformGMV).toLocaleString() : '1,42,850'}
          </p>
          <p className="text-[11px] text-zinc-400 mt-0.5">
            {stats?.totalOrders ?? 94} dining orders processed
          </p>
        </div>
      </div>

      {/* TAB 1: EXECUTIVE OVERVIEW */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          {/* Pending Verifications Urgent Banner */}
          {pendingVerificationList.length > 0 && (
            <div className="p-4 rounded-2xl bg-amber-950/20 border border-amber-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
                  <AlertTriangle className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-amber-200">
                    {pendingVerificationList.length} Restaurant Verification Request{pendingVerificationList.length > 1 ? 's' : ''} Pending
                  </h4>
                  <p className="text-xs text-zinc-400">
                    New restaurant onboarding requires FSSAI food license inspection before live dining orders can proceed.
                  </p>
                </div>
              </div>

              <button
                onClick={() => handleTabChange('verifications')}
                className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-bold text-xs transition"
              >
                Review Applications
              </button>
            </div>
          )}

          {/* Quick Snapshot Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-5 rounded-2xl bg-[#121216] border border-[#1e1e26] space-y-3">
              <h3 className="text-xs font-bold text-zinc-300 uppercase tracking-wider flex items-center gap-2">
                <Building2 className="w-4 h-4 text-purple-400" />
                <span>Tenant Activity Breakdown</span>
              </h3>
              <div className="space-y-2 text-xs">
                <div className="flex items-center justify-between text-zinc-300">
                  <span>Active Live Establishments</span>
                  <span className="font-mono font-bold text-white">
                    {stats?.activeRestaurants || restaurants.filter(r => r.status === 'active').length}
                  </span>
                </div>
                <div className="flex items-center justify-between text-zinc-400">
                  <span>Suspended Establishments</span>
                  <span className="font-mono font-bold text-rose-400">{stats?.suspendedRestaurants || 0}</span>
                </div>
                <div className="flex items-center justify-between text-zinc-400">
                  <span>Active Dining Tables</span>
                  <span className="font-mono font-bold text-zinc-200">{stats?.totalTables || 18}</span>
                </div>
              </div>
            </div>

            <div className="p-5 rounded-2xl bg-[#121216] border border-[#1e1e26] space-y-3">
              <h3 className="text-xs font-bold text-zinc-300 uppercase tracking-wider flex items-center gap-2">
                <CreditCard className="w-4 h-4 text-emerald-400" />
                <span>Pricing & Monetization</span>
              </h3>
              <div className="space-y-2 text-xs">
                <div className="flex items-center justify-between text-zinc-300">
                  <span>Standard Platform Pass</span>
                  <span className="font-mono font-bold text-emerald-400">₹499 / Month</span>
                </div>
                <div className="flex items-center justify-between text-zinc-400">
                  <span>Annual Pass (Discounted)</span>
                  <span className="font-mono font-bold text-zinc-200">₹4,990 / Year</span>
                </div>
                <div className="flex items-center justify-between text-zinc-400">
                  <span>Dining Bill Commissions</span>
                  <span className="font-mono font-bold text-emerald-400">0% (Flat SaaS)</span>
                </div>
              </div>
            </div>

            <div className="p-5 rounded-2xl bg-[#121216] border border-[#1e1e26] space-y-3">
              <h3 className="text-xs font-bold text-zinc-300 uppercase tracking-wider flex items-center gap-2">
                <Users className="w-4 h-4 text-amber-400" />
                <span>Platform Users</span>
              </h3>
              <div className="space-y-2 text-xs">
                <div className="flex items-center justify-between text-zinc-300">
                  <span>Restaurant Owners & Managers</span>
                  <span className="font-mono font-bold text-white">{restaurants.length}</span>
                </div>
                <div className="flex items-center justify-between text-zinc-400">
                  <span>Kitchen & Floor Staff Users</span>
                  <span className="font-mono font-bold text-zinc-200">
                    {restaurants.reduce((acc, r) => acc + (r.staffCount || 0), 0) || 12}
                  </span>
                </div>
                <div className="flex items-center justify-between text-zinc-400">
                  <span>Platform System Admins</span>
                  <span className="font-mono font-bold text-purple-400">1 (You)</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: RESTAURANTS DIRECTORY & USAGE METRICS */}
      {activeTab === 'directory' && (
        <div className="p-5 rounded-2xl bg-[#121216] border border-[#1e1e26] space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-bold text-white">Restaurants Directory & Live Usage</h3>
              <p className="text-xs text-zinc-400">
                Track how much each restaurant utilizes your platform: tables, active dishes, staff seats, and GMV
              </p>
            </div>

            <div className="relative w-full sm:w-64">
              <Search className="w-3.5 h-3.5 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search restaurant, slug, city..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-8 pr-3 py-1.5 bg-[#16161c] border border-[#23232c] rounded-lg text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-purple-500 transition"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#23232c] text-zinc-400 font-bold uppercase tracking-wider bg-[#0e0e12]/60">
                  <th className="py-3 px-3">Restaurant</th>
                  <th className="py-3 px-3">Location / Contact</th>
                  <th className="py-3 px-3">Verification</th>
                  <th className="py-3 px-3">Tables</th>
                  <th className="py-3 px-3">Dishes</th>
                  <th className="py-3 px-3">Staff</th>
                  <th className="py-3 px-3">Orders</th>
                  <th className="py-3 px-3">GMV Sales</th>
                  <th className="py-3 px-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1e1e26] font-medium">
                {loading ? (
                  <tr>
                    <td colSpan={9} className="py-12 text-center text-zinc-500">
                      <RefreshCw className="w-5 h-5 animate-spin mx-auto mb-2 text-purple-400" />
                      <p className="text-xs">Loading restaurant directory & usage...</p>
                    </td>
                  </tr>
                ) : filteredRestaurants.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="py-12 text-center text-zinc-500">
                      <Building2 className="w-8 h-8 mx-auto mb-2 text-zinc-600" />
                      <p className="font-semibold text-zinc-300 text-xs">No restaurants found</p>
                      <p className="text-[11px] text-zinc-500 mt-1">Try adjusting your search criteria or register a new restaurant.</p>
                    </td>
                  </tr>
                ) : (
                  filteredRestaurants.map(rest => (
                    <tr key={rest.id} className="hover:bg-[#16161c]/50 transition">
                      <td className="py-3.5 px-3">
                        <p className="font-bold text-white">{rest.name}</p>
                        <Link
                          to={`/restaurant/${rest.slug}/menu?table=T05`}
                          target="_blank"
                          className="text-[10px] text-purple-400 hover:underline font-mono inline-flex items-center gap-1 mt-0.5"
                        >
                          <span>/{rest.slug}</span>
                          <ExternalLink className="w-2.5 h-2.5" />
                        </Link>
                      </td>

                      <td className="py-3.5 px-3">
                        <p className="text-zinc-300">{rest.city || 'India'}</p>
                        <p className="text-[10px] text-zinc-400 font-mono">{rest.phone || rest.email}</p>
                      </td>

                      <td className="py-3.5 px-3">
                        {rest.isVerified ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-950/60 text-emerald-300 border border-emerald-500/40">
                            <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                            <span>Verified</span>
                          </span>
                        ) : rest.verificationStatus === 'rejected' ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-950/60 text-rose-300 border border-rose-500/40">
                            <XCircle className="w-3 h-3 text-rose-400" />
                            <span>Rejected</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-950/60 text-amber-300 border border-amber-500/40">
                            <span>Pending Review</span>
                          </span>
                        )}
                      </td>

                      <td className="py-3.5 px-3 font-mono font-semibold text-zinc-200">
                        {rest.tablesCount ?? 0}
                      </td>

                      <td className="py-3.5 px-3 font-mono font-semibold text-zinc-200">
                        {rest.menuItemsCount ?? 0}
                      </td>

                      <td className="py-3.5 px-3 font-mono font-semibold text-zinc-200">
                        {rest.staffCount ?? 0}
                      </td>

                      <td className="py-3.5 px-3 font-mono font-semibold text-zinc-200">
                        {rest.ordersCount ?? 0}
                      </td>

                      <td className="py-3.5 px-3 font-mono font-bold text-emerald-400">
                        ₹{Math.round(rest.gmv || 0).toLocaleString()}
                      </td>

                      <td className="py-3.5 px-3 text-right whitespace-nowrap">
                        <button
                          onClick={() => handleToggleStatus(rest.id, rest.status)}
                          className={`px-2.5 py-1 rounded-md text-xs font-semibold transition ${
                            rest.status === 'active'
                              ? 'bg-[#181820] text-rose-400 hover:bg-rose-950/40 border border-[#272732]'
                              : 'bg-emerald-600 hover:bg-emerald-500 text-black'
                          }`}
                        >
                          {rest.status === 'active' ? 'Suspend' : 'Activate'}
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: VERIFICATION QUEUE */}
      {activeTab === 'verifications' && (
        <div className="p-5 rounded-2xl bg-[#121216] border border-[#1e1e26] space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-bold text-white">New Restaurant Verification Queue</h3>
              <p className="text-xs text-zinc-400">
                Inspect 14-digit FSSAI license numbers and GSTIN details. Only verified restaurants receive the verified dining partner badge.
              </p>
            </div>

            <div className="flex items-center gap-1.5 bg-[#0e0e12] p-1 rounded-xl border border-[#23232c] text-xs">
              <button
                onClick={() => setVerificationFilter('all')}
                className={`px-3 py-1 rounded-lg font-medium transition ${
                  verificationFilter === 'all' ? 'bg-zinc-800 text-white' : 'text-zinc-400 hover:text-white'
                }`}
              >
                All
              </button>
              <button
                onClick={() => setVerificationFilter('pending')}
                className={`px-3 py-1 rounded-lg font-medium transition ${
                  verificationFilter === 'pending' ? 'bg-amber-950 text-amber-200 border border-amber-500/40' : 'text-zinc-400 hover:text-white'
                }`}
              >
                Pending ({pendingVerificationList.length})
              </button>
              <button
                onClick={() => setVerificationFilter('verified')}
                className={`px-3 py-1 rounded-lg font-medium transition ${
                  verificationFilter === 'verified' ? 'bg-emerald-950 text-emerald-200 border border-emerald-500/40' : 'text-zinc-400 hover:text-white'
                }`}
              >
                Verified
              </button>
              <button
                onClick={() => setVerificationFilter('rejected')}
                className={`px-3 py-1 rounded-lg font-medium transition ${
                  verificationFilter === 'rejected' ? 'bg-rose-950 text-rose-200 border border-rose-500/40' : 'text-zinc-400 hover:text-white'
                }`}
              >
                Rejected
              </button>
            </div>
          </div>

          <div className="space-y-3">
            {filteredRestaurants.length === 0 ? (
              <div className="py-12 text-center text-zinc-500 bg-[#16161c]/40 rounded-xl border border-[#24242e]">
                <ShieldCheck className="w-8 h-8 mx-auto mb-2 text-zinc-600" />
                <p className="font-semibold text-zinc-300 text-xs">No applications match this filter</p>
                <p className="text-[11px] text-zinc-500 mt-1">Select "All" or check back when new restaurant onboarding requests arrive.</p>
              </div>
            ) : (
              filteredRestaurants.map(rest => (
                <div
                  key={rest.id}
                  className="p-4 rounded-xl bg-[#16161c] border border-[#24242e] flex flex-col md:flex-row md:items-center justify-between gap-4"
                >
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2">
                    <h4 className="font-bold text-sm text-white">{rest.name}</h4>
                    <span className="text-xs text-zinc-400">/{rest.slug}</span>
                    <span className="text-xs text-zinc-400">• {rest.city || 'India'}</span>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 text-xs">
                    <div className="flex items-center gap-1.5">
                      <span className="text-zinc-400 font-mono text-[11px]">FSSAI:</span>
                      {rest.fssaiNumber ? (
                        <span className="font-mono font-bold text-emerald-400 bg-emerald-950/50 px-2 py-0.5 rounded border border-emerald-500/30">
                          {rest.fssaiNumber}
                        </span>
                      ) : (
                        <span className="text-zinc-400 italic">Not submitted yet</span>
                      )}
                    </div>

                    {rest.gstin && (
                      <div className="flex items-center gap-1.5">
                        <span className="text-zinc-400 font-mono text-[11px]">GSTIN:</span>
                        <span className="font-mono text-zinc-200 bg-zinc-900 px-2 py-0.5 rounded border border-zinc-800">
                          {rest.gstin}
                        </span>
                      </div>
                    )}

                    <div className="flex items-center gap-1.5">
                      <span className="text-zinc-400 text-[11px]">Contact:</span>
                      <span className="text-zinc-300 font-mono">{rest.phone || rest.email}</span>
                    </div>
                  </div>

                  {rest.rejectionReason && (
                    <p className="text-[11px] text-rose-300 bg-rose-950/30 border border-rose-600/30 p-2 rounded-lg">
                      Rejection Reason: {rest.rejectionReason}
                    </p>
                  )}
                </div>

                {/* Verification Actions */}
                <div className="flex items-center gap-2 flex-shrink-0">
                  {!rest.isVerified ? (
                    <>
                      <button
                        onClick={() => handleVerify(rest.id, rest.name)}
                        className="px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-black font-bold text-xs flex items-center gap-1.5 transition"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Approve & Verify</span>
                      </button>

                      <button
                        onClick={() => handleReject(rest.id, rest.name)}
                        className="px-3 py-1.5 rounded-lg bg-[#202028] hover:bg-rose-950/60 border border-[#2c2c38] text-zinc-300 hover:text-rose-200 text-xs font-semibold transition"
                      >
                        Reject
                      </button>
                    </>
                  ) : (
                    <div className="flex items-center gap-2">
                      <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold bg-emerald-950/60 text-emerald-300 border border-emerald-500/40">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                        <span>Verified Partner Active</span>
                      </span>

                      <button
                        onClick={() => handleReject(rest.id, rest.name)}
                        className="px-2.5 py-1 rounded-lg bg-[#181820] hover:bg-rose-950/50 text-zinc-400 hover:text-rose-300 text-xs transition"
                        title="Revoke Verification"
                      >
                        Revoke
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )))}
          </div>
        </div>
      )}

      {/* TAB 4: BILLING CYCLES & SUBSCRIPTIONS */}
      {activeTab === 'billing' && (
        <div className="p-5 rounded-2xl bg-[#121216] border border-[#1e1e26] space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-bold text-white">Billing Cycles & Subscriptions</h3>
              <p className="text-xs text-zinc-400">
                Track subscription renewals, monthly ₹499 passes, expiration dates, and grant manual extensions
              </p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#23232c] text-zinc-400 font-bold uppercase tracking-wider bg-[#0e0e12]/60">
                  <th className="py-3 px-3">Restaurant</th>
                  <th className="py-3 px-3">Billing Cycle</th>
                  <th className="py-3 px-3">Fee Amount</th>
                  <th className="py-3 px-3">Subscription Status</th>
                  <th className="py-3 px-3">Next Renewal Date</th>
                  <th className="py-3 px-3">Days Left</th>
                  <th className="py-3 px-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1e1e26] font-medium">
                {filteredRestaurants.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-12 text-center text-zinc-500">
                      <CreditCard className="w-8 h-8 mx-auto mb-2 text-zinc-600" />
                      <p className="font-semibold text-zinc-300 text-xs">No billing records found</p>
                      <p className="text-[11px] text-zinc-500 mt-1">Active subscriptions will show here.</p>
                    </td>
                  </tr>
                ) : (
                  filteredRestaurants.map(rest => (
                  <tr key={rest.id} className="hover:bg-[#16161c]/50 transition">
                    <td className="py-3.5 px-3">
                      <p className="font-bold text-white">{rest.name}</p>
                      <p className="text-[10px] text-zinc-400 font-mono">/{rest.slug}</p>
                    </td>

                    <td className="py-3.5 px-3">
                      <span className="px-2 py-0.5 rounded bg-zinc-900 border border-zinc-800 text-zinc-300 font-medium">
                        {rest.billingCycle || 'Monthly'}
                      </span>
                    </td>

                    <td className="py-3.5 px-3 font-mono font-bold text-emerald-400">
                      ₹{rest.subscriptionAmount || 499} / mo
                    </td>

                    <td className="py-3.5 px-3">
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                        rest.subscriptionStatus === 'active'
                          ? 'bg-emerald-950/60 text-emerald-300 border border-emerald-500/40'
                          : rest.subscriptionStatus === 'trial'
                          ? 'bg-purple-950/60 text-purple-300 border border-purple-500/40'
                          : 'bg-rose-950/60 text-rose-300 border border-rose-500/40'
                      }`}>
                        {rest.subscriptionStatus || 'active'}
                      </span>
                    </td>

                    <td className="py-3.5 px-3 font-mono text-zinc-300">
                      {rest.subscriptionExpiresAt
                        ? new Date(rest.subscriptionExpiresAt).toLocaleDateString('en-IN', {
                            year: 'numeric',
                            month: 'short',
                            day: 'numeric'
                          })
                        : 'Active Renewal'}
                    </td>

                    <td className="py-3.5 px-3">
                      <span className={`font-mono font-bold ${
                        rest.daysRemaining <= 7 ? 'text-amber-400' : 'text-zinc-300'
                      }`}>
                        {rest.daysRemaining} days
                      </span>
                    </td>

                    <td className="py-3.5 px-3 text-right space-x-1.5 whitespace-nowrap">
                      <button
                        onClick={() => handleExtendSubscription(rest.id, rest.name, 30)}
                        className="px-2.5 py-1 rounded-md text-xs font-medium bg-zinc-800 hover:bg-zinc-700 text-zinc-200 transition"
                        title="Grant +30 Days"
                      >
                        +30 Days
                      </button>

                      <button
                        onClick={() => handleExtendSubscription(rest.id, rest.name, 365)}
                        className="px-2.5 py-1 rounded-md text-xs font-semibold bg-emerald-950/80 hover:bg-emerald-900 text-emerald-300 border border-emerald-500/30 transition"
                        title="Grant 1 Year"
                      >
                        +1 Year
                      </button>
                    </td>
                  </tr>
                )))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
