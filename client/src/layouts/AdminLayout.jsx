import React, { useState, useEffect } from 'react';
import { Outlet, Link, useLocation, useNavigate, Navigate } from 'react-router-dom';
import {
  LayoutDashboard,
  UtensilsCrossed,
  Layers,
  Map,
  ShoppingBag,
  ChefHat,
  Bell,
  Users,
  Tag,
  Star,
  BarChart3,
  Settings,
  Receipt,
  LogOut,
  Menu,
  X,
  ChevronLeft,
  ExternalLink,
  Utensils,
  CheckCircle2,
  Clock
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import api from '../services/api';
import { getSocket } from '../services/socket';
import { playWaiterBell } from '../utils/soundEffects';

export default function AdminLayout() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [waiterRequests, setWaiterRequests] = useState([]);
  const [isWaiterModalOpen, setIsWaiterModalOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout, loading: authLoading } = useAuth();
  const { addToast } = useToast();

  const currentRestName = user?.restaurant?.name || 'Restaurant Admin';
  const currentRestSlug = user?.restaurant?.slug || 'zaika';

  const fetchWaiterRequests = async () => {
    if (!user) return;
    try {
      const res = await api.get('/waiter/requests');
      if (res.data.success) {
        setWaiterRequests(res.data.requests || []);
      }
    } catch (e) {
      // Safe fallback
    }
  };

  useEffect(() => {
    if (!user) return;
    fetchWaiterRequests();
    const pollInterval = setInterval(fetchWaiterRequests, 8000);

    const socket = getSocket();
    const restId = user?.restaurantId || 'rest_zaika_01';
    socket.emit('join:restaurant', { restaurantId: restId });
    socket.emit('join:role', { restaurantId: restId, role: 'owner' });

    const handleNewWaiterCall = (call) => {
      playWaiterBell();
      addToast({
        title: 'Floor Staff Called!',
        message: `Table ${call.table?.tableNumber || call.tableNumber || 'Floor'} requested: ${call.requestType || 'assistance'}`,
        type: 'waiter',
        sound: 'waiter'
      });
      fetchWaiterRequests();
    };

    const handleCallUpdated = () => {
      fetchWaiterRequests();
    };

    socket.on('waiter:call_new', handleNewWaiterCall);
    socket.on('waiter:new_request', handleNewWaiterCall);
    socket.on('waiter:call_updated', handleCallUpdated);

    return () => {
      clearInterval(pollInterval);
      socket.off('waiter:call_new', handleNewWaiterCall);
      socket.off('waiter:new_request', handleNewWaiterCall);
      socket.off('waiter:call_updated', handleCallUpdated);
    };
  }, [user]);

  const handleResolveWaiterCall = async (requestId) => {
    try {
      // Optimistic update for instant UI feedback
      setWaiterRequests(prev => prev.map(r => r.id === requestId ? { ...r, status: 'completed' } : r));

      try {
        await api.patch(`/waiter/requests/${requestId}/status`, { status: 'completed' });
      } catch (err) {
        await api.patch(`/waiter/requests/${requestId}`, { status: 'completed' });
      }

      addToast({
        title: 'Call Resolved',
        message: 'Table service marked complete.',
        type: 'success'
      });
      fetchWaiterRequests();
    } catch (e) {
      console.error('Error resolving waiter call:', e);
      addToast({
        title: 'Error',
        message: e.response?.data?.message || 'Could not resolve waiter call.',
        type: 'error'
      });
      fetchWaiterRequests();
    }
  };

  const pendingCalls = waiterRequests.filter(r => r.status === 'pending');

  const navItems = [
    { label: 'Overview', path: '/admin/dashboard', icon: LayoutDashboard },
    { label: 'Floor Map', path: '/admin/floor-map', icon: Map },
    { label: 'Live Orders', path: '/admin/orders', icon: ShoppingBag },
    { label: 'Menu & Dishes', path: '/admin/menu', icon: UtensilsCrossed },
    { label: 'Categories', path: '/admin/categories', icon: Layers },
    { label: 'Floor Tables', path: '/admin/tables', icon: Map },
    { label: 'Kitchen Stations', path: '/admin/stations', icon: ChefHat },
    { label: 'Staff Roster', path: '/admin/staff', icon: Users },
    { label: 'Coupons & Promos', path: '/admin/coupons', icon: Tag },
    { label: 'Reviews & Feedback', path: '/admin/reviews', icon: Star },
    { label: 'Analytics & Sales', path: '/admin/analytics', icon: BarChart3 },
    { label: 'Settings', path: '/admin/settings', icon: Settings },
  ];

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#0e0e10] text-zinc-400 flex items-center justify-center text-xs font-mono">
        Verifying session...
      </div>
    );
  }

  if (!user || !['owner', 'manager', 'super_admin'].includes(user.role)) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="min-h-screen bg-[#0e0e10] text-zinc-100 flex flex-col md:flex-row font-sans">
      {/* Mobile Header */}
      <div className="md:hidden flex items-center justify-between p-3.5 bg-[#141417] border-b border-[#1e1e24]">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-[#18181c] border border-[#27272f] flex items-center justify-center text-zinc-200">
            <Utensils className="w-3.5 h-3.5 text-[#d9531e]" />
          </div>
          <div>
            <span className="font-semibold text-zinc-100 text-xs block leading-tight">{currentRestName}</span>
            <span className="text-[10px] text-zinc-500 font-mono">Restaurant Admin</span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {pendingCalls.length > 0 && (
            <button
              onClick={() => setIsWaiterModalOpen(true)}
              className="px-2 py-1 rounded-lg bg-amber-500/20 text-amber-300 border border-amber-500/30 text-xs font-mono font-bold flex items-center gap-1 animate-pulse"
            >
              <Bell className="w-3.5 h-3.5" />
              <span>{pendingCalls.length}</span>
            </button>
          )}

          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-1.5 rounded-lg bg-[#18181c] border border-[#27272f] text-zinc-300"
          >
            <Menu className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Sidebar */}
      <aside
        className={`fixed md:sticky top-0 h-screen z-40 bg-[#111114] border-r border-[#1e1e24] flex flex-col transition-all duration-200 ${
          mobileMenuOpen ? 'left-0 w-60' : '-left-60 md:left-0'
        } ${sidebarCollapsed ? 'md:w-16' : 'md:w-60'}`}
      >
        {/* Brand Header */}
        <div className="h-14 px-3.5 flex items-center justify-between border-b border-[#1e1e24] flex-shrink-0">
          {!sidebarCollapsed && (
            <Link to="/admin/dashboard" className="flex items-center gap-2 min-w-0">
              <div className="w-7 h-7 rounded-lg bg-[#18181c] border border-[#27272f] flex items-center justify-center text-zinc-200 flex-shrink-0">
                <Utensils className="w-3.5 h-3.5 text-[#d9531e]" />
              </div>
              <div className="min-w-0">
                <h2 className="font-semibold text-xs text-zinc-100 leading-tight truncate">{currentRestName}</h2>
                <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-wider block">Restaurant Admin</span>
              </div>
            </Link>
          )}

          {sidebarCollapsed && (
            <div className="w-full flex justify-center">
              <div className="w-7 h-7 rounded-lg bg-[#18181c] border border-[#27272f] flex items-center justify-center text-zinc-200">
                <Utensils className="w-3.5 h-3.5 text-[#d9531e]" />
              </div>
            </div>
          )}

          <button
            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
            className="hidden md:flex w-6 h-6 rounded-md hover:bg-[#18181c] text-zinc-400 hover:text-white items-center justify-center transition"
          >
            <ChevronLeft className={`w-3.5 h-3.5 transition-transform ${sidebarCollapsed ? 'rotate-180' : ''}`} />
          </button>
        </div>

        {/* Quick Operations Direct Jumps */}
        <div className="p-2.5 border-b border-[#1e1e24] bg-[#0e0e10]">
          <div className="flex items-center justify-between mb-1.5 px-1">
            <p className={`text-[10px] font-mono text-zinc-500 uppercase tracking-wider ${sidebarCollapsed ? 'text-center w-full' : ''}`}>
              Terminals
            </p>
            {!sidebarCollapsed && pendingCalls.length > 0 && (
              <button
                onClick={() => setIsWaiterModalOpen(true)}
                className="text-[10px] font-mono px-1.5 py-0.2 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/40 animate-pulse font-bold flex items-center gap-1"
                title="Pending Waiter Calls"
              >
                <Bell className="w-2.5 h-2.5" />
                <span>{pendingCalls.length}</span>
              </button>
            )}
          </div>

          <div className="grid grid-cols-2 gap-1">
            <Link
              to="/staff/kitchen"
              className="p-1.5 rounded-md bg-[#141417] hover:bg-[#1c1c22] border border-[#232328] flex flex-col items-center justify-center text-center transition"
              title="Kitchen KDS"
            >
              <ChefHat className="w-3.5 h-3.5 text-emerald-400" />
              {!sidebarCollapsed && <span className="text-[9px] font-mono text-zinc-400 mt-0.5">KDS</span>}
            </Link>

            <button
              onClick={() => setIsWaiterModalOpen(true)}
              className="p-1.5 rounded-md bg-[#141417] hover:bg-[#1c1c22] border border-[#232328] flex flex-col items-center justify-center text-center transition relative"
              title="Waiter Floor Calls"
            >
              <Bell className="w-3.5 h-3.5 text-amber-400" />
              {pendingCalls.length > 0 && (
                <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-amber-400 animate-ping" />
              )}
              {!sidebarCollapsed && <span className="text-[9px] font-mono text-zinc-400 mt-0.5">Floor</span>}
            </button>
          </div>
        </div>

        {/* Nav Links */}
        <nav className="flex-1 overflow-y-auto p-2 space-y-0.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => setMobileMenuOpen(false)}
                className={`flex items-center gap-2.5 px-2.5 py-1.5 rounded-md text-xs transition ${
                  isActive
                    ? 'bg-[#18181c] text-zinc-100 border border-[#27272f] font-medium'
                    : 'text-zinc-400 hover:text-zinc-200 hover:bg-[#16161a]'
                }`}
                title={sidebarCollapsed ? item.label : undefined}
              >
                <Icon className={`w-3.5 h-3.5 flex-shrink-0 ${isActive ? 'text-[#d9531e]' : 'text-zinc-400'}`} />
                {!sidebarCollapsed && <span>{item.label}</span>}
              </Link>
            );
          })}
        </nav>

        {/* Customer Menu Link & User Footer */}
        <div className="p-2.5 border-t border-[#1e1e24] bg-[#0e0e10] flex-shrink-0 space-y-2">
          {!sidebarCollapsed && (
            <a
              href={`/restaurant/${currentRestSlug}/menu?table=T01`}
              target="_blank"
              rel="noreferrer"
              className="flex items-center justify-between px-2.5 py-1.5 rounded-md bg-[#141417] border border-[#232328] text-[11px] text-zinc-400 hover:text-zinc-200 transition"
            >
              <span className="truncate">Customer QR ({currentRestSlug})</span>
              <ExternalLink className="w-3 h-3 text-[#d9531e] flex-shrink-0" />
            </a>
          )}

          <div className="flex items-center justify-between">
            <div className={`flex items-center gap-2 ${sidebarCollapsed ? 'justify-center w-full' : ''}`}>
              <div className="w-6 h-6 rounded-md bg-[#18181c] border border-[#27272f] flex items-center justify-center text-xs font-mono text-zinc-300">
                {user ? user.name[0] : 'R'}
              </div>
              {!sidebarCollapsed && (
                <div className="min-w-0">
                  <p className="font-medium text-xs text-zinc-200 truncate">{user?.name || 'Restaurant Owner'}</p>
                  <p className="text-[10px] text-zinc-500 font-mono capitalize">{user?.role || 'owner'}</p>
                </div>
              )}
            </div>

            {!sidebarCollapsed && (
              <button
                onClick={handleLogout}
                className="p-1 rounded text-zinc-500 hover:text-rose-400 transition"
                title="Sign out"
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </aside>

      {/* Main Content Pane */}
      <main className="flex-1 overflow-x-hidden min-h-screen bg-[#0e0e10]">
        <Outlet />
      </main>

      {/* Real-time Waiter Calls Modal / Slide-out */}
      {isWaiterModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <div className="w-full max-w-lg bg-[#141418] border border-[#262632] rounded-2xl p-6 space-y-5 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#262632] pb-4">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
                  <Bell className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-bold text-sm text-white">Live Table Waiter Requests</h3>
                  <p className="text-xs text-zinc-400">
                    Real-time diner assistance calls from digital QR menus
                  </p>
                </div>
              </div>

              <button
                onClick={() => setIsWaiterModalOpen(false)}
                className="p-1.5 rounded-lg bg-[#1a1a20] hover:bg-[#23232c] text-zinc-400 hover:text-white transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2.5 max-h-96 overflow-y-auto pr-1">
              {waiterRequests.length === 0 ? (
                <div className="py-12 text-center text-zinc-500">
                  <Bell className="w-8 h-8 mx-auto mb-2 text-zinc-600" />
                  <p className="font-semibold text-zinc-300 text-xs">No active table calls</p>
                  <p className="text-[11px] text-zinc-500 mt-0.5">When customers press "Call Waiter", tickets appear here instantly.</p>
                </div>
              ) : (
                waiterRequests.map(call => (
                  <div
                    key={call.id}
                    className={`p-3.5 rounded-xl border flex items-center justify-between gap-3 transition ${
                      call.status === 'pending'
                        ? 'bg-amber-950/20 border-amber-500/30'
                        : 'bg-[#18181e] border-[#252530] opacity-60'
                    }`}
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-xs text-white bg-zinc-800 px-2 py-0.5 rounded">
                          Table {call.table?.tableNumber || call.tableNumber || 'N/A'}
                        </span>
                        <span className="font-semibold text-xs text-amber-300 capitalize">
                          {call.requestType || 'Assistance'}
                        </span>
                        <span className={`text-[10px] font-mono px-1.5 py-0.2 rounded-full uppercase font-bold ${
                          call.status === 'pending'
                            ? 'bg-amber-500/20 text-amber-300'
                            : 'bg-emerald-500/20 text-emerald-300'
                        }`}>
                          {call.status}
                        </span>
                      </div>

                      {call.notes && (
                        <p className="text-xs text-zinc-300 italic">"{call.notes}"</p>
                      )}

                      <p className="text-[10px] text-zinc-500 font-mono">
                        {new Date(call.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </p>
                    </div>

                    {call.status === 'pending' ? (
                      <button
                        onClick={() => handleResolveWaiterCall(call.id)}
                        className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-black font-bold text-xs flex items-center gap-1.5 transition flex-shrink-0"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Resolve</span>
                      </button>
                    ) : (
                      <span className="text-[11px] font-medium text-emerald-400 flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Completed</span>
                      </span>
                    )}
                  </div>
                ))
              )}
            </div>

            <div className="pt-2 border-t border-[#262632] flex items-center justify-between">
              <span className="text-xs text-zinc-400 font-mono">
                {pendingCalls.length} pending • {waiterRequests.length} total calls today
              </span>
              <button
                onClick={() => setIsWaiterModalOpen(false)}
                className="px-4 py-1.5 rounded-xl bg-[#1c1c22] hover:bg-[#252530] text-zinc-300 text-xs font-medium transition"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
