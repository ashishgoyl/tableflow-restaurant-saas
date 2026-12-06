import React, { useState, useEffect } from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Building2,
  ShieldCheck,
  CreditCard,
  LogOut,
  ExternalLink,
  ChevronLeft,
  Menu,
  Shield,
  Activity,
  Layers,
  Bell,
  Lock,
  ArrowRight,
  RefreshCw
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

export default function SuperAdminLayout() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [pendingCount, setPendingCount] = useState(0);
  const [authError, setAuthError] = useState('');
  const [isAuthorizing, setIsAuthorizing] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { user, login, logout, loading: authLoading } = useAuth();

  useEffect(() => {
    if (!user || user.role !== 'super_admin') return;

    const fetchPendingCount = async () => {
      try {
        const res = await api.get('/super-admin/stats');
        if (res.data.success && res.data.stats?.pendingVerifications !== undefined) {
          setPendingCount(res.data.stats.pendingVerifications);
        }
      } catch (e) {
        // Safe ignore
      }
    };
    fetchPendingCount();
  }, [location.pathname, user]);

  const navItems = [
    { label: 'Platform Overview', path: '/super-admin/dashboard', icon: LayoutDashboard },
    { label: 'Restaurant Directory', path: '/super-admin/restaurants', icon: Building2 },
    { label: 'Verification Queue', path: '/super-admin/verifications', icon: ShieldCheck, badge: pendingCount > 0 ? pendingCount : null },
    { label: 'Billing & Subscriptions', path: '/super-admin/billing', icon: CreditCard },
  ];

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleQuickSuperAdminLogin = async () => {
    setIsAuthorizing(true);
    setAuthError('');
    try {
      await login('superadmin@tableflow.com', 'password123');
    } catch (err) {
      console.error(err);
      setAuthError('Authentication failed. Check credentials.');
    } finally {
      setIsAuthorizing(false);
    }
  };

  // Auth loading state
  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#0a0a0c] flex items-center justify-center text-zinc-400">
        <RefreshCw className="w-6 h-6 animate-spin text-purple-400" />
      </div>
    );
  }

  // Super Admin security gate
  if (!user || user.role !== 'super_admin') {
    return (
      <div className="min-h-screen bg-[#0a0a0c] flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-[#121216] border border-[#23232c] rounded-2xl p-6 sm:p-8 space-y-6 shadow-2xl text-center">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-purple-500/10 border border-purple-500/30 flex items-center justify-center text-purple-400">
            <Lock className="w-7 h-7" />
          </div>

          <div className="space-y-2">
            <h2 className="text-xl font-bold text-white tracking-tight">Super Admin Access Required</h2>
            <p className="text-xs text-zinc-400 leading-relaxed">
              TableFlow Platform Master Control is strictly isolated for the platform owner to inspect tenant compliance, verify FSSAI licenses, and monitor multi-restaurant usage.
            </p>
          </div>

          <div className="p-3 rounded-xl bg-[#16161c] border border-[#262632] text-xs text-zinc-300 flex items-center justify-between">
            <span className="text-zinc-500">Active Session:</span>
            <span className="font-mono text-zinc-200">
              {user ? `${user.name} (${user.role})` : 'Unauthenticated Guest'}
            </span>
          </div>

          {authError && (
            <div className="p-3 rounded-xl bg-rose-950/40 border border-rose-500/30 text-rose-300 text-xs">
              {authError}
            </div>
          )}

          <div className="space-y-2.5">
            <button
              onClick={handleQuickSuperAdminLogin}
              disabled={isAuthorizing}
              className="w-full py-3 px-4 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-purple-600/20 transition disabled:opacity-50"
            >
              {isAuthorizing ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Authenticating as Super Admin...</span>
                </>
              ) : (
                <>
                  <Shield className="w-4 h-4" />
                  <span>Sign In as Platform Super Admin</span>
                </>
              )}
            </button>

            <div className="flex items-center gap-2 pt-2">
              <button
                onClick={() => navigate('/admin/dashboard')}
                className="flex-1 py-2 px-3 rounded-xl bg-[#16161c] hover:bg-[#1e1e26] border border-[#262632] text-zinc-400 hover:text-white text-xs transition"
              >
                Restaurant Admin
              </button>
              <button
                onClick={() => navigate('/login')}
                className="flex-1 py-2 px-3 rounded-xl bg-[#16161c] hover:bg-[#1e1e26] border border-[#262632] text-zinc-400 hover:text-white text-xs transition"
              >
                Switch Account
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0a0a0c] text-zinc-100 flex flex-col md:flex-row font-sans">
      {/* Mobile Header */}
      <div className="md:hidden flex items-center justify-between p-3.5 bg-[#101014] border-b border-[#1e1e24]">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400">
            <Shield className="w-4 h-4" />
          </div>
          <div>
            <span className="font-semibold text-zinc-100 text-xs">TableFlow Platform HQ</span>
            <span className="block text-[10px] text-zinc-400 font-mono">Super Admin Control</span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-1.5 rounded-lg bg-[#141418] border border-[#232328] text-zinc-300"
          >
            <Menu className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Super Admin Dedicated Sidebar */}
      <aside
        className={`fixed md:sticky top-0 h-screen z-40 bg-[#0e0e12] border-r border-[#1c1c22] flex flex-col transition-all duration-200 ${
          mobileMenuOpen ? 'left-0 w-64' : '-left-64 md:left-0'
        } ${sidebarCollapsed ? 'md:w-16' : 'md:w-64'}`}
      >
        {/* Brand Header */}
        <div className="h-16 px-4 flex items-center justify-between border-b border-[#1c1c22] flex-shrink-0">
          {!sidebarCollapsed && (
            <Link to="/super-admin/dashboard" className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-purple-500/10 border border-purple-500/30 flex items-center justify-center text-purple-400 shadow-sm">
                <Shield className="w-4 h-4" />
              </div>
              <div>
                <h2 className="font-bold text-xs text-white tracking-wide uppercase">TableFlow SaaS</h2>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  <span className="text-[10px] text-zinc-400 font-mono">Platform Admin</span>
                </div>
              </div>
            </Link>
          )}

          {sidebarCollapsed && (
            <div className="w-full flex justify-center">
              <div className="w-8 h-8 rounded-xl bg-purple-500/10 border border-purple-500/30 flex items-center justify-center text-purple-400">
                <Shield className="w-4 h-4" />
              </div>
            </div>
          )}

          <button
            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
            className="hidden md:flex w-6 h-6 rounded-md hover:bg-[#1a1a20] text-zinc-400 hover:text-white items-center justify-center transition"
          >
            <ChevronLeft className={`w-3.5 h-3.5 transition-transform ${sidebarCollapsed ? 'rotate-180' : ''}`} />
          </button>
        </div>

        {/* Navigation Section */}
        <nav className="flex-1 overflow-y-auto p-2.5 space-y-1">
          {!sidebarCollapsed && (
            <p className="px-2 pt-2 pb-1.5 text-[10px] font-mono text-zinc-400 uppercase tracking-wider font-semibold">
              Platform Controls
            </p>
          )}

          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => setMobileMenuOpen(false)}
                className={`flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium transition ${
                  isActive
                    ? 'bg-purple-950/40 text-purple-200 border border-purple-500/40 shadow-sm font-semibold'
                    : 'text-zinc-400 hover:text-zinc-200 hover:bg-[#14141a]'
                }`}
                title={sidebarCollapsed ? item.label : undefined}
              >
                <div className="flex items-center gap-2.5">
                  <Icon className={`w-4 h-4 flex-shrink-0 ${isActive ? 'text-purple-400' : 'text-zinc-400'}`} />
                  {!sidebarCollapsed && <span>{item.label}</span>}
                </div>
                {!sidebarCollapsed && item.badge && (
                  <span className="px-1.5 py-0.2 rounded-full bg-amber-500/20 border border-amber-500/40 text-amber-300 font-mono text-[10px] font-bold">
                    {item.badge}
                  </span>
                )}
              </Link>
            );
          })}

          {!sidebarCollapsed && (
            <div className="pt-6 px-2">
              <p className="text-[10px] font-mono text-zinc-400 uppercase tracking-wider font-semibold mb-2">
                Live Tenant Menus
              </p>
              <div className="space-y-1">
                <Link
                  to="/restaurant/zaika/menu?table=T05"
                  target="_blank"
                  className="flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-[#121217] border border-[#1e1e26] text-[11px] text-zinc-400 hover:text-zinc-200 transition"
                >
                  <span className="truncate">Zaika Royal Menu</span>
                  <ExternalLink className="w-3 h-3 text-zinc-500" />
                </Link>
                <Link
                  to="/restaurant/bella-roma/menu?table=T01"
                  target="_blank"
                  className="flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-[#121217] border border-[#1e1e26] text-[11px] text-zinc-400 hover:text-zinc-200 transition"
                >
                  <span className="truncate">Bella Roma Menu</span>
                  <ExternalLink className="w-3 h-3 text-zinc-500" />
                </Link>
              </div>
            </div>
          )}
        </nav>

        {/* Platform Owner Profile Card & Logout */}
        <div className="p-3 border-t border-[#1c1c22] bg-[#0b0b0e] flex-shrink-0">
          {!sidebarCollapsed ? (
            <div className="space-y-2">
              <div className="flex items-center gap-2.5 p-2 rounded-xl bg-[#121217] border border-[#1e1e26]">
                <div className="w-8 h-8 rounded-lg bg-purple-500/20 text-purple-300 font-bold flex items-center justify-center text-xs">
                  {user?.name ? user.name.charAt(0) : 'S'}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold text-white truncate">{user?.name || 'Platform Owner'}</p>
                  <p className="text-[10px] text-purple-400 font-mono">Super Admin</p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center justify-center p-2 rounded-lg bg-[#141418] hover:bg-rose-950/40 border border-[#232328] hover:border-rose-500/40 text-xs font-medium text-zinc-400 hover:text-rose-300 transition gap-2"
                  title="Sign Out"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Sign Out</span>
                </button>
              </div>
            </div>
          ) : (
            <button
              onClick={handleLogout}
              className="w-full py-2 flex justify-center text-zinc-400 hover:text-rose-400 transition"
              title="Sign Out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          )}
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 min-w-0 overflow-y-auto">
        <Outlet />
      </main>
    </div>
  );
}
