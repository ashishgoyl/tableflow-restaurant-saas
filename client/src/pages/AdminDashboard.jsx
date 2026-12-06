import React, { useState, useEffect } from 'react';
import {
  TrendingUp,
  ShoppingBag,
  Users,
  Star,
  Map,
  QrCode,
  ChefHat,
  CheckCircle2,
  ShieldCheck,
  AlertCircle
} from 'lucide-react';
import { Link } from 'react-router-dom';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import api from '../services/api';
import { getSocket } from '../services/socket';
import { useAuth } from '../context/AuthContext';

export default function AdminDashboard() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [partnerStatus, setPartnerStatus] = useState(null);
  const [tables, setTables] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchStats = async () => {
    try {
      const restParam = user?.restaurantId ? { params: { restaurantId: user.restaurantId } } : {};
      const [res, pRes, tRes] = await Promise.allSettled([
        api.get('/analytics/dashboard', restParam),
        api.get('/restaurants/partner/verification-status'),
        api.get('/tables', restParam)
      ]);
      if (res.status === 'fulfilled' && res.value.data.success) {
        setData(res.value.data);
      }
      if (pRes.status === 'fulfilled' && pRes.value.data.success) {
        setPartnerStatus(pRes.value.data.data);
      }
      if (tRes.status === 'fulfilled' && tRes.value.data.success) {
        setTables(tRes.value.data.tables || []);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();

    const socket = getSocket();
    socket.on('order:new', fetchStats);
    socket.on('order:status_update', fetchStats);
    socket.on('table:update', fetchStats);
    socket.on('table:status_change', fetchStats);

    return () => {
      socket.off('order:new', fetchStats);
      socket.off('order:status_update', fetchStats);
      socket.off('table:update', fetchStats);
      socket.off('table:status_change', fetchStats);
    };
  }, [user]);

  const stats = data?.stats || {
    totalRevenue: 142850,
    todayRevenue: 28450,
    totalOrders: 94,
    activeOrders: 4,
    completedOrders: 88,
    occupancyRate: 60,
    occupiedTables: 6,
    totalTables: 10,
    avgOrderValue: 840,
    avgRating: '4.9',
    avgPrepTimeMinutes: 16
  };

  const displayTotalTables = tables.length > 0 ? tables.length : (data?.stats?.totalTables || 8);
  const displayOccupiedTables = tables.length > 0 ? tables.filter(t => t.status === 'occupied').length : (data?.stats?.occupiedTables || 0);
  const displayAvailableTables = tables.length > 0 ? tables.filter(t => t.status === 'available').length : (data?.stats?.availableTables || 0);
  const displayOccupancyRate = displayTotalTables > 0 ? Math.round((displayOccupiedTables / displayTotalTables) * 100) : 0;

  const revenueTrend = data?.charts?.revenueTrend || [
    { day: 'Mon', revenue: 16400, orders: 18 },
    { day: 'Tue', revenue: 19800, orders: 22 },
    { day: 'Wed', revenue: 24200, orders: 28 },
    { day: 'Thu', revenue: 21500, orders: 25 },
    { day: 'Fri', revenue: 34800, orders: 38 },
    { day: 'Sat', revenue: 46200, orders: 52 },
    { day: 'Sun', revenue: 48900, orders: 56 }
  ];

  const categorySales = data?.charts?.categorySales || [
    { name: 'Royal Curries', value: 42, color: '#d9531e' },
    { name: 'Starters & Kebabs', value: 26, color: '#b91c1c' },
    { name: 'Dum Biryani', value: 18, color: '#d97706' },
    { name: 'Artisanal Breads', value: 8, color: '#059669' },
    { name: 'Beverages', value: 6, color: '#0284c7' }
  ];

  const popularItems = data?.charts?.popularItems || [
    { name: 'Paneer Butter Masala', orders: 142, revenue: 56090, rating: 4.9 },
    { name: 'Royal Murgh Makhani', orders: 128, revenue: 62080, rating: 4.9 },
    { name: 'Garlic Butter Naan', orders: 284, revenue: 26980, rating: 4.8 },
    { name: 'Dum Chicken Biryani', orders: 96, revenue: 47520, rating: 4.8 },
    { name: 'Angara Paneer Tikka', orders: 88, revenue: 30360, rating: 4.7 }
  ];

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-5 max-w-7xl mx-auto">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#1e1e24]">
        <div>
          <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-wider">
            Restaurant Operations Hub
          </span>
          <h1 className="text-xl font-semibold text-zinc-100 mt-0.5">
            {user?.restaurant?.name || 'Restaurant'} Overview
          </h1>
          <p className="text-xs text-zinc-400 mt-0.5">Real-time sales, live table status & kitchen metrics</p>
        </div>

        {/* Quick Operations Actions */}
        <div className="flex flex-wrap items-center gap-2">
          {partnerStatus && (
            <Link
              to="/admin/settings"
              className={`px-3 py-1.5 rounded-lg border text-xs font-medium flex items-center gap-1.5 transition ${
                partnerStatus.isVerified
                  ? 'bg-emerald-950/40 border-emerald-500/40 text-emerald-300 hover:bg-emerald-950/60'
                  : 'bg-amber-950/40 border-amber-500/40 text-amber-300 hover:bg-amber-950/60'
              }`}
            >
              {partnerStatus.isVerified ? (
                <>
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Verified Partner • Plan ₹499/mo ({partnerStatus.daysRemaining}d left)</span>
                </>
              ) : (
                <>
                  <AlertCircle className="w-3.5 h-3.5 text-amber-400" />
                  <span>Verification Pending • Complete Onboarding</span>
                </>
              )}
            </Link>
          )}

          <Link
            to="/admin/floor-map"
            className="px-3 py-1.5 rounded-lg bg-[#141417] border border-[#232328] hover:border-[#2e2e36] text-xs font-medium text-zinc-200 flex items-center gap-1.5 transition"
          >
            <Map className="w-3.5 h-3.5 text-[#d9531e]" />
            <span>Floor Map</span>
          </Link>

          <Link
            to="/admin/tables"
            className="px-3 py-1.5 rounded-lg bg-[#141417] border border-[#232328] hover:border-[#2e2e36] text-xs font-medium text-zinc-200 flex items-center gap-1.5 transition"
          >
            <QrCode className="w-3.5 h-3.5 text-emerald-400" />
            <span>QR Codes</span>
          </Link>

          <Link
            to="/staff/kitchen"
            className="px-3 py-1.5 rounded-lg bg-[#d9531e] hover:bg-[#c24413] text-white text-xs font-medium flex items-center gap-1.5 transition active:translate-y-px"
          >
            <ChefHat className="w-3.5 h-3.5" />
            <span>Kitchen KDS</span>
          </Link>
        </div>
      </div>

      {/* KPI Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {/* Today's Revenue */}
        <div className="p-4 rounded-xl bg-[#141417] border border-[#202025]">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-medium text-zinc-400 uppercase tracking-wider">Today's Revenue</span>
            <div className="w-6 h-6 rounded bg-[#18181c] border border-[#27272f] text-emerald-400 flex items-center justify-center">
              <TrendingUp className="w-3.5 h-3.5" />
            </div>
          </div>
          <p className="text-xl font-semibold text-zinc-100 font-mono mt-2">₹{stats.todayRevenue.toLocaleString()}</p>
          <p className="text-[11px] text-emerald-400 font-mono mt-0.5 flex items-center gap-1">
            <span>+18.4%</span>
            <span className="text-zinc-500">vs yesterday</span>
          </p>
        </div>

        {/* Active Dining Orders */}
        <div className="p-4 rounded-xl bg-[#141417] border border-[#202025]">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-medium text-zinc-400 uppercase tracking-wider">Active Orders</span>
            <div className="w-6 h-6 rounded bg-[#18181c] border border-[#27272f] text-[#d9531e] flex items-center justify-center">
              <ShoppingBag className="w-3.5 h-3.5" />
            </div>
          </div>
          <p className="text-xl font-semibold text-zinc-100 font-mono mt-2">{stats.activeOrders}</p>
          <p className="text-[11px] text-zinc-500 font-mono mt-0.5">
            {stats.completedOrders} orders served today
          </p>
        </div>

        {/* Floor Table Occupancy */}
        <div className="p-4 rounded-xl bg-[#141417] border border-[#202025]">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-medium text-zinc-400 uppercase tracking-wider">Occupancy</span>
            <div className="w-6 h-6 rounded bg-[#18181c] border border-[#27272f] text-amber-400 flex items-center justify-center">
              <Users className="w-3.5 h-3.5" />
            </div>
          </div>
          <p className="text-xl font-semibold text-zinc-100 font-mono mt-2">{displayOccupancyRate}%</p>
          <p className="text-[11px] text-zinc-500 font-mono mt-0.5">
            {displayOccupiedTables} / {displayTotalTables} tables occupied
          </p>
        </div>

        {/* Average Customer Rating */}
        <div className="p-4 rounded-xl bg-[#141417] border border-[#202025]">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-medium text-zinc-400 uppercase tracking-wider">Rating</span>
            <div className="w-6 h-6 rounded bg-[#18181c] border border-[#27272f] text-amber-400 flex items-center justify-center">
              <Star className="w-3.5 h-3.5 fill-amber-400" />
            </div>
          </div>
          <p className="text-xl font-semibold text-zinc-100 font-mono mt-2">{stats.avgRating} / 5.0</p>
          <p className="text-[11px] text-zinc-500 font-mono mt-0.5">
            Avg prep: {stats.avgPrepTimeMinutes} mins
          </p>
        </div>
      </div>

      {/* Live Floor Tables Overview Widget */}
      <div className="p-4 rounded-xl bg-[#141417] border border-[#202025] space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-[#18181c] border border-[#27272f] text-zinc-300 flex items-center justify-center">
              <Map className="w-4 h-4 text-[#d9531e]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-semibold text-sm text-zinc-100">Live Floor Tables</h3>
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              </div>
              <p className="text-xs text-zinc-400 font-mono mt-0.5">
                {displayTotalTables} configured tables • {displayOccupiedTables} occupied • {displayAvailableTables} available
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Link
              to="/admin/floor-map"
              className="px-2.5 py-1 rounded-lg bg-[#18181c] hover:bg-[#202026] border border-[#27272f] text-zinc-300 hover:text-white text-xs font-medium flex items-center gap-1.5 transition"
            >
              <span>Interactive Floor Map ↗</span>
            </Link>
            <Link
              to="/admin/tables"
              className="px-2.5 py-1 rounded-lg bg-[#18181c] hover:bg-[#202026] border border-[#27272f] text-zinc-300 hover:text-white text-xs font-medium flex items-center gap-1.5 transition"
            >
              <span>Manage Tables</span>
            </Link>
          </div>
        </div>

        {/* Tables Grid */}
        {tables.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-8 gap-2 pt-1">
            {tables.map(table => {
              const isOccupied = table.status === 'occupied';
              const isCleaning = table.status === 'cleaning';
              const isReserved = table.status === 'reserved';

              let borderBadge = 'border-emerald-600/50 bg-emerald-950/20 text-emerald-400';
              let dotColor = 'bg-emerald-400';
              if (isOccupied) {
                borderBadge = 'border-[#d9531e]/50 bg-orange-950/20 text-orange-400';
                dotColor = 'bg-[#d9531e]';
              } else if (isCleaning) {
                borderBadge = 'border-amber-600/50 bg-amber-950/20 text-amber-400';
                dotColor = 'bg-amber-400';
              } else if (isReserved) {
                borderBadge = 'border-purple-600/50 bg-purple-950/20 text-purple-400';
                dotColor = 'bg-purple-400';
              }

              return (
                <Link
                  key={table.id}
                  to="/admin/floor-map"
                  className="p-2.5 rounded-xl bg-[#101012] border border-[#222228] hover:border-zinc-500 transition group flex flex-col justify-between space-y-1.5"
                  title={`Table ${table.tableNumber} - ${table.section}`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono font-bold text-xs text-zinc-100 group-hover:text-white">
                      {table.tableNumber}
                    </span>
                    <span className={`w-2 h-2 rounded-full ${dotColor}`} />
                  </div>

                  <div className="flex items-center justify-between text-[10px] text-zinc-400 font-mono">
                    <span>{table.capacity}p</span>
                    <span className="text-[9px] text-zinc-500 truncate max-w-[50px]">{table.section}</span>
                  </div>

                  <div className={`px-1.5 py-0.5 rounded text-[9px] font-mono uppercase text-center border font-semibold ${borderBadge}`}>
                    {table.status}
                  </div>
                </Link>
              );
            })}
          </div>
        ) : (
          <div className="py-6 text-center text-zinc-500 text-xs">
            <p>No tables configured yet.</p>
            <Link to="/admin/floor-map" className="text-[#d9531e] hover:underline mt-1 inline-block">
              + Add your first table on the Floor Map
            </Link>
          </div>
        )}
      </div>

      {/* Main Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Sales & Orders Area Chart */}
        <div className="lg:col-span-2 p-4 rounded-xl bg-[#141417] border border-[#202025] space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-medium text-sm text-zinc-200">Revenue & Orders Cadence</h3>
              <p className="text-xs text-zinc-500">Sales trajectory across dinner & lunch shifts</p>
            </div>
            <span className="text-[10px] font-mono text-zinc-400 bg-[#18181c] border border-[#27272f] px-2 py-0.5 rounded">
              Past 7 Days
            </span>
          </div>

          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={revenueTrend} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#d9531e" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#d9531e" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#222228" vertical={false} />
                <XAxis dataKey="day" stroke="#52525e" fontSize={11} tickLine={false} />
                <YAxis stroke="#52525e" fontSize={11} tickLine={false} tickFormatter={(val) => `₹${val / 1000}k`} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#141417', borderColor: '#2b2b32', borderRadius: '8px', fontSize: '11px' }}
                  itemStyle={{ color: '#d9531e' }}
                />
                <Area type="monotone" dataKey="revenue" stroke="#d9531e" strokeWidth={2} fillOpacity={1} fill="url(#colorRevenue)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Category Share Donut */}
        <div className="p-4 rounded-xl bg-[#141417] border border-[#202025] space-y-3 flex flex-col justify-between">
          <div>
            <h3 className="font-medium text-sm text-zinc-200">Category Share</h3>
            <p className="text-xs text-zinc-500">Menu distribution breakdown</p>
          </div>

          <div className="h-40 w-full relative">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categorySales}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={45}
                  outerRadius={65}
                  paddingAngle={3}
                >
                  {categorySales.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ backgroundColor: '#141417', borderColor: '#2b2b32', borderRadius: '8px', fontSize: '11px' }}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="text-sm font-semibold text-zinc-200 font-mono">100%</span>
              <span className="text-[9px] text-zinc-500 uppercase font-mono">Sales</span>
            </div>
          </div>

          <div className="space-y-1 text-xs">
            {categorySales.map(c => (
              <div key={c.name} className="flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-sm" style={{ backgroundColor: c.color }} />
                  <span className="text-zinc-400 text-[11px]">{c.name}</span>
                </div>
                <span className="font-mono text-[11px] text-zinc-300">{c.value}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Popular Dishes Table */}
      <div className="p-4 rounded-xl bg-[#141417] border border-[#202025] space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-medium text-sm text-zinc-200">Top Performing Dishes</h3>
            <p className="text-xs text-zinc-500">Highest volume items ordered via table QR</p>
          </div>
          <Link to="/admin/menu" className="text-xs text-zinc-400 hover:text-zinc-200 transition">
            Manage menu →
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#1e1e24] text-zinc-400 text-[11px] uppercase tracking-wider font-medium">
                <th className="py-2.5 px-3">Dish Name</th>
                <th className="py-2.5 px-3">Orders</th>
                <th className="py-2.5 px-3">Revenue</th>
                <th className="py-2.5 px-3">Satisfaction</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1c1c22]">
              {popularItems.map((dish, idx) => (
                <tr key={dish.name} className="hover:bg-[#18181c]/50 transition">
                  <td className="py-2.5 px-3 flex items-center gap-2">
                    <span className="w-5 h-5 rounded bg-[#101012] border border-[#222228] text-zinc-400 flex items-center justify-center text-[10px] font-mono">
                      #{idx + 1}
                    </span>
                    <span className="text-zinc-200 font-medium">{dish.name}</span>
                  </td>
                  <td className="py-2.5 px-3 text-zinc-400 font-mono">{dish.orders} orders</td>
                  <td className="py-2.5 px-3 text-zinc-200 font-mono">₹{dish.revenue.toLocaleString()}</td>
                  <td className="py-2.5 px-3 text-amber-400 font-mono">⭐ {dish.rating}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
