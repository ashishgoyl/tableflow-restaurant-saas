import React from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import { ChefHat, Bell, Receipt, ArrowLeft } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function StaffLayout() {
  const { user } = useAuth();
  const location = useLocation();

  const isKitchen = location.pathname.includes('/kitchen');
  const isWaiter = location.pathname.includes('/waiter');
  const isCashier = location.pathname.includes('/cashier');

  return (
    <div className="min-h-screen bg-[#0e0e10] text-zinc-100 flex flex-col font-sans">
      {/* Top Operations Header */}
      <header className="sticky top-0 z-30 bg-[#0e0e10]/95 backdrop-blur-md border-b border-[#1e1e24] px-4 py-2.5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link
            to="/admin/dashboard"
            className="p-1.5 rounded-lg bg-[#141417] border border-[#232328] text-zinc-400 hover:text-zinc-200 transition flex items-center gap-1.5 text-xs font-medium"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Admin</span>
          </Link>

          <div className="h-4 w-px bg-[#232328]" />

          {/* Role Tabs */}
          <div className="flex items-center gap-1 bg-[#141417] p-0.5 rounded-lg border border-[#232328]">
            <Link
              to="/staff/kitchen"
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium transition ${
                isKitchen
                  ? 'bg-[#1e1e24] text-zinc-100 border border-zinc-600'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              <ChefHat className="w-3 h-3 text-emerald-400" />
              <span>Kitchen (KDS)</span>
            </Link>

            <Link
              to="/staff/waiter"
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium transition ${
                isWaiter
                  ? 'bg-[#1e1e24] text-zinc-100 border border-zinc-600'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              <Bell className="w-3 h-3 text-amber-400" />
              <span>Waiter</span>
            </Link>

            <Link
              to="/staff/cashier"
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium transition ${
                isCashier
                  ? 'bg-[#1e1e24] text-zinc-100 border border-zinc-600'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              <Receipt className="w-3 h-3 text-purple-400" />
              <span>Cashier</span>
            </Link>
          </div>
        </div>

        {/* Live Status indicator */}
        <div className="flex items-center gap-2.5">
          <div className="flex items-center gap-1.5 text-[11px] font-mono text-zinc-400 bg-[#141417] border border-[#232328] px-2 py-0.5 rounded">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            <span className="hidden sm:inline">Live Sync</span>
          </div>

          <Link
            to={`/restaurant/${user?.restaurant?.slug || 'zaika'}/menu?table=T01`}
            target="_blank"
            className="text-[11px] text-zinc-300 bg-[#18181c] border border-[#27272f] px-2.5 py-1 rounded-lg hover:bg-[#22222a] transition"
          >
            Customer QR ↗
          </Link>
        </div>
      </header>

      {/* Main Operations View */}
      <main className="flex-1 p-4 sm:p-5 overflow-y-auto">
        <Outlet />
      </main>
    </div>
  );
}
