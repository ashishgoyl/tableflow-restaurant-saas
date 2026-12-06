import React from 'react';
import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import { Utensils, ShieldCheck, LogIn, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function PublicLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const getDashboardRoute = () => {
    if (!user) return '/login';
    if (user.role === 'super_admin') return '/super-admin/dashboard';
    if (user.role === 'owner' || user.role === 'manager') return '/admin/dashboard';
    if (user.role === 'kitchen') return '/staff/kitchen';
    if (user.role === 'waiter') return '/staff/waiter';
    if (user.role === 'cashier') return '/staff/cashier';
    return '/admin/dashboard';
  };

  return (
    <div className="min-h-screen bg-[#0e0e10] text-zinc-100 flex flex-col font-sans">
      {/* Top Announcement Bar */}
      <div className="bg-[#121215] border-b border-[#1c1c22] px-4 py-1.5 text-center text-xs text-zinc-400 flex items-center justify-center gap-2">
        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
        <span>Verified Restaurant Network • Flat Minimal Maintenance Fee ₹499/mo • 0% Commissions</span>
      </div>

      {/* Main Navigation Header */}
      <header className="sticky top-0 z-40 bg-[#0e0e10]/95 backdrop-blur-md border-b border-[#1e1e24]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2.5 group">
            <div className="w-8 h-8 rounded-lg bg-[#18181c] border border-[#27272f] flex items-center justify-center text-zinc-200">
              <Utensils className="w-4 h-4 text-[#d9531e]" />
            </div>
            <div>
              <span className="text-base font-semibold tracking-tight text-zinc-100">
                Table<span className="text-[#d9531e]">Flow</span>
              </span>
              <span className="hidden sm:inline-block ml-2 text-[10px] font-mono uppercase tracking-wider px-1.5 py-0.2 rounded bg-[#18181c] border border-[#27272f] text-zinc-400">
                SaaS
              </span>
            </div>
          </Link>

          {/* Nav Links */}
          <nav className="hidden md:flex items-center gap-6 text-xs font-medium text-zinc-400">
            <Link to="/" className={`hover:text-zinc-200 transition ${location.pathname === '/' ? 'text-zinc-100' : ''}`}>
              Overview
            </Link>
            <Link to="/about" className={`hover:text-zinc-200 transition ${location.pathname === '/about' ? 'text-zinc-100' : ''}`}>
              About
            </Link>
            <Link to="/contact" className={`hover:text-zinc-200 transition ${location.pathname === '/contact' ? 'text-zinc-100' : ''}`}>
              Contact
            </Link>
          </nav>

          {/* Action Header Buttons */}
          <div className="flex items-center gap-2.5">
            {user ? (
              <div className="flex items-center gap-2">
                <Link
                  to={getDashboardRoute()}
                  className="px-3.5 py-1.5 rounded-lg bg-[#18181c] border border-[#27272f] text-zinc-200 text-xs font-medium hover:bg-[#232328] transition"
                >
                  Go to Dashboard
                </Link>
                <button
                  onClick={logout}
                  className="text-xs text-zinc-500 hover:text-zinc-300 transition px-2 py-1"
                >
                  Sign Out
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  to="/login"
                  className="px-3.5 py-1.5 rounded-lg bg-[#141417] border border-[#232328] hover:border-zinc-700 text-zinc-300 hover:text-white text-xs font-medium transition"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="px-3.5 py-1.5 rounded-lg bg-[#d9531e] hover:bg-[#c24413] text-white text-xs font-medium transition active:scale-[0.98] shadow-sm flex items-center gap-1.5"
                >
                  <span>Register Restaurant</span>
                  <ArrowRight className="w-3 h-3" />
                </Link>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Main Public Content */}
      <main className="flex-1">
        <Outlet />
      </main>

      {/* Clean Footer */}
      <footer className="border-t border-[#1e1e24] bg-[#0c0c0e] py-8 text-xs text-zinc-500">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Utensils className="w-4 h-4 text-[#d9531e]" />
            <span className="font-semibold text-zinc-300">TableFlow</span>
            <span className="text-zinc-600">•</span>
            <span>Smart Restaurant Management SaaS</span>
          </div>
          <div className="flex items-center gap-6">
            <Link to="/about" className="hover:text-zinc-300 transition">About</Link>
            <Link to="/contact" className="hover:text-zinc-300 transition">Contact</Link>
            <Link to="/login" className="hover:text-zinc-300 transition">Staff Portal</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
