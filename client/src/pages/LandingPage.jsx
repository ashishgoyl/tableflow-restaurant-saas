import React from 'react';
import { Link } from 'react-router-dom';
import {
  QrCode,
  ChefHat,
  Bell,
  Map,
  Receipt,
  ArrowRight,
  Smartphone,
  CheckCircle2,
  ShieldCheck,
  Utensils
} from 'lucide-react';

export default function LandingPage() {
  return (
    <div className="space-y-20 py-10 sm:py-16">
      {/* Hero Section */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 text-center space-y-6">
        {/* Pill Badge */}
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#141417] border border-[#232328] text-xs text-zinc-300">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
          <span className="font-mono text-[11px] uppercase tracking-wider text-zinc-400">
            Verified Dining Network • Minimal ₹499/mo Fee
          </span>
        </div>

        {/* Main Headline */}
        <h1 className="text-3xl sm:text-5xl lg:text-6xl font-semibold text-zinc-100 tracking-tight leading-[1.15]">
          Tables, kitchen, and orders — <br />
          <span className="text-[#d9531e]">
            synchronized in real-time.
          </span>
        </h1>

        {/* Subtitle */}
        <p className="text-sm sm:text-base text-zinc-400 max-w-2xl mx-auto leading-relaxed">
          From table QR scanning and allergy-aware ordering to multi-station kitchen preparation, waiter calls, and split billing. Built exclusively for verified dining establishments with a flat minimal maintenance fee of ₹499/mo.
        </p>

        {/* Action CTA Buttons */}
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <Link
            to="/register"
            className="px-6 py-2.5 rounded-lg bg-[#d9531e] hover:bg-[#c24413] text-white font-medium text-xs transition active:translate-y-px flex items-center gap-2 shadow-lg shadow-[#d9531e]/20"
          >
            <span>Register Your Restaurant</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>

          <Link
            to="/login"
            className="px-5 py-2.5 rounded-lg bg-[#141417] border border-[#27272f] hover:bg-[#1a1a20] text-zinc-200 font-medium text-xs transition active:translate-y-px"
          >
            Partner Sign In
          </Link>
        </div>

        {/* Minimal Fee Model Highlight */}
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-[#141417] border border-[#202025] text-zinc-300 text-xs mx-auto shadow-sm">
          <ShieldCheck className="w-4 h-4 text-emerald-400" />
          <span>FSSAI verified restaurants • Zero order commissions • Nominal flat fee of ₹499/mo</span>
        </div>
      </section>

      {/* Feature Showcase Grid */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 space-y-8">
        <div className="text-center space-y-2">
          <span className="text-[11px] font-mono uppercase tracking-wider text-zinc-400">
            System Features
          </span>
          <h2 className="text-2xl sm:text-3xl font-semibold text-zinc-100">
            Designed for real-world restaurant service
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Card 1: QR Ordering */}
          <div className="p-5 rounded-xl bg-[#141417] border border-[#202025] hover:border-[#2e2e36] transition space-y-3">
            <div className="w-9 h-9 rounded-lg bg-[#18181c] border border-[#27272f] text-zinc-200 flex items-center justify-center">
              <QrCode className="w-4 h-4 text-[#d9531e]" />
            </div>
            <h3 className="text-base font-semibold text-zinc-100">Zero-App QR Table Ordering</h3>
            <p className="text-xs text-zinc-400 leading-relaxed">
              Customers scan table QR tents with their mobile camera to view menus with ingredient allergen warnings, customizations, and dietary filters without downloading an app.
            </p>
            <ul className="space-y-1 text-xs text-zinc-400 pt-1">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                <span>Anti-spoofing table binding</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                <span>Allergen alerts & dietary filters</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                <span>Multi-guest simultaneous ordering</span>
              </li>
            </ul>
          </div>

          {/* Card 2: Multi-Station KDS */}
          <div className="p-5 rounded-xl bg-[#141417] border border-[#202025] hover:border-[#2e2e36] transition space-y-3">
            <div className="w-9 h-9 rounded-lg bg-[#18181c] border border-[#27272f] text-zinc-200 flex items-center justify-center">
              <ChefHat className="w-4 h-4 text-emerald-400" />
            </div>
            <h3 className="text-base font-semibold text-zinc-100">Multi-Station Kitchen Routing</h3>
            <p className="text-xs text-zinc-400 leading-relaxed">
              Dishes route directly to their preparation stations (Tandoor, Main Wok, Beverage Bar, Desserts) with item-level status updates and audio order alerts.
            </p>
            <ul className="space-y-1 text-xs text-zinc-400 pt-1">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                <span>Station-specific real-time tickets</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                <span>Cooking notes & allergen highlights</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                <span>Notifies floor staff when dishes are ready</span>
              </li>
            </ul>
          </div>

          {/* Card 3: Waiter & Split Billing */}
          <div className="p-5 rounded-xl bg-[#141417] border border-[#202025] hover:border-[#2e2e36] transition space-y-3">
            <div className="w-9 h-9 rounded-lg bg-[#18181c] border border-[#27272f] text-zinc-200 flex items-center justify-center">
              <Bell className="w-4 h-4 text-amber-400" />
            </div>
            <h3 className="text-base font-semibold text-zinc-100">Waiter Dispatch & Split Bills</h3>
            <p className="text-xs text-zinc-400 leading-relaxed">
              Diners page staff for assistance, water, or cutlery with a single tap. Bills can be split equally or by item, with tip calculation and instant digital receipts.
            </p>
            <ul className="space-y-1 text-xs text-zinc-400 pt-1">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                <span>Equal or custom bill splitting</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                <span>80mm thermal receipt printing mode</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                <span>Interactive table trivia while waiting</span>
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* Floor Map Section */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="p-6 sm:p-8 rounded-xl bg-[#141417] border border-[#202025] flex flex-col lg:flex-row items-center justify-between gap-6">
          <div className="space-y-3 max-w-lg">
            <span className="text-[10px] font-mono uppercase tracking-wider text-zinc-400">
              Floor Plan Management
            </span>
            <h2 className="text-2xl font-semibold text-zinc-100">
              Visual Table Layouts & Real-Time Occupancy
            </h2>
            <p className="text-xs text-zinc-400 leading-relaxed">
              Drag and drop tables into positions that reflect your exact dining room geometry. Check live occupancy, active order totals, and table turnaround status at a glance.
            </p>
            <div className="pt-1">
              <Link
                to="/admin/floor-map"
                className="px-4 py-2 rounded-lg bg-[#18181c] border border-[#27272f] hover:bg-[#232328] text-zinc-200 text-xs font-medium inline-flex items-center gap-1.5 transition"
              >
                <span>Launch floor map</span>
                <ArrowRight className="w-3 h-3" />
              </Link>
            </div>
          </div>

          <div className="w-full lg:w-96 p-3 rounded-lg bg-[#101012] border border-[#1e1e24] space-y-2">
            <div className="flex items-center justify-between text-xs text-zinc-400 pb-1.5 border-b border-[#1c1c22]">
              <span className="font-medium text-zinc-300">Live floor overview</span>
              <span className="font-mono text-emerald-400 text-[11px]">10 Tables</span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {[
                { num: 'T01', status: 'Occupied', color: 'border-[#d9531e]/60 bg-[#191310] text-zinc-200' },
                { num: 'T02', status: 'Occupied', color: 'border-[#d9531e]/60 bg-[#191310] text-zinc-200' },
                { num: 'T03', status: 'Available', color: 'border-emerald-700/50 bg-[#111613] text-zinc-300' },
                { num: 'T04', status: 'Available', color: 'border-emerald-700/50 bg-[#111613] text-zinc-300' },
                { num: 'T05', status: 'Active (You)', color: 'border-zinc-300 bg-[#1e1e24] text-white font-medium' },
                { num: 'T06', status: 'Cleaning', color: 'border-amber-700/50 bg-[#171410] text-zinc-300' }
              ].map(t => (
                <div key={t.num} className={`p-2 rounded-md border text-center ${t.color}`}>
                  <p className="font-mono text-xs font-medium">{t.num}</p>
                  <p className="text-[9px] opacity-75 mt-0.5">{t.status}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
