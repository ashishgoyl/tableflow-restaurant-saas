import React from 'react';
import { Utensils, Shield, Award, Users, Sparkles } from 'lucide-react';

export default function AboutPage() {
  return (
    <div className="py-12 sm:py-20 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
      <div className="text-center space-y-3">
        <span className="text-xs font-black uppercase tracking-widest text-[#FF642D]">
          Our Mission & Hospitality Philosophy
        </span>
        <h1 className="text-3xl sm:text-5xl font-black text-white font-display">
          Reinventing Restaurant Dining Through Intuitive Technology
        </h1>
        <p className="text-sm text-zinc-400 leading-relaxed max-w-2xl mx-auto">
          TableFlow was designed from real restaurant kitchen rushes and fine dining floors to remove order latency, eliminate communication bottlenecks, and delight diners.
        </p>
      </div>

      <div className="p-8 rounded-3xl bg-[#121212] border border-zinc-800 shadow-2xl space-y-6 text-sm text-zinc-300 leading-relaxed">
        <h3 className="text-xl font-bold text-white">Why We Built TableFlow</h3>
        <p>
          Traditional dining often leaves guests waiting for menus, waiting for waitstaff to notice them, and waiting for the bill. In the kitchen, handwritten chits and chaotic paper slips create missed allergen warnings and delayed station coordination.
        </p>
        <p>
          TableFlow bridges the diner, the floor team, and the kitchen stations with a single real-time data spine. With instantaneous mobile browser QR ordering, guests enjoy rich dish descriptions, customization options, and allergy alerts without installing bulky applications.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-5 rounded-2xl bg-[#121212] border border-zinc-800 text-center space-y-2">
          <div className="w-10 h-10 rounded-xl bg-[#FF642D]/20 text-[#FF642D] flex items-center justify-center mx-auto">
            <Sparkles className="w-5 h-5" />
          </div>
          <h4 className="font-bold text-white text-sm">Frictionless Dining</h4>
          <p className="text-xs text-zinc-400">Zero apps, zero logins for guests, instant order dispatch.</p>
        </div>

        <div className="p-5 rounded-2xl bg-[#121212] border border-zinc-800 text-center space-y-2">
          <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center mx-auto">
            <Utensils className="w-5 h-5" />
          </div>
          <h4 className="font-bold text-white text-sm">Kitchen Orchestration</h4>
          <p className="text-xs text-zinc-400">Multi-station routing (Tandoor, Handis, Bar, Desserts).</p>
        </div>

        <div className="p-5 rounded-2xl bg-[#121212] border border-zinc-800 text-center space-y-2">
          <div className="w-10 h-10 rounded-xl bg-purple-500/20 text-purple-400 flex items-center justify-center mx-auto">
            <Shield className="w-5 h-5" />
          </div>
          <h4 className="font-bold text-white text-sm">Enterprise Multi-Tenant</h4>
          <p className="text-xs text-zinc-400">Strict data isolation with role-based access control.</p>
        </div>
      </div>
    </div>
  );
}
