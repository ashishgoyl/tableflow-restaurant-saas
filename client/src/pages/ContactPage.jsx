import React, { useState } from 'react';
import { Mail, Phone, MapPin, Send, CheckCircle2, ShieldCheck, Clock, MessageSquare } from 'lucide-react';
import { useToast } from '../context/ToastContext';

export default function ContactPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [restaurantName, setRestaurantName] = useState('');
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const { addToast } = useToast();

  const handleSubmit = (e) => {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => {
      setSent(true);
      setLoading(false);
      addToast({
        title: 'Message Received',
        message: 'Thank you for reaching out. Our support team will get back to you shortly.',
        type: 'success'
      });
    }, 400);
  };

  return (
    <div className="py-12 sm:py-20 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
      {/* Header */}
      <div className="text-center space-y-3">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#141417] border border-[#232328] text-xs text-zinc-300">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
          <span className="font-mono text-[11px] uppercase tracking-wider text-zinc-400">
            Support & Partner Concierge
          </span>
        </div>
        <h1 className="text-2xl sm:text-4xl font-bold text-white tracking-tight">
          Contact Our Operations Team
        </h1>
        <p className="text-xs sm:text-sm text-zinc-400 max-w-xl mx-auto leading-relaxed">
          Questions about onboarding your restaurant, FSSAI verification, or the ₹499/mo minimal partner subscription? We are here to help.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Direct Channels */}
        <div className="space-y-4">
          <div className="p-6 rounded-2xl bg-[#131316] border border-[#202025] space-y-5 shadow-sm">
            <h3 className="font-semibold text-white text-sm">Direct Contact Channels</h3>

            <div className="space-y-4 text-xs">
              <div className="flex items-start gap-3 text-zinc-300">
                <div className="w-8 h-8 rounded-lg bg-[#18181c] border border-[#26262f] flex items-center justify-center text-[#d9531e] flex-shrink-0 mt-0.5">
                  <Phone className="w-4 h-4" />
                </div>
                <div>
                  <p className="font-semibold text-white">+91 8529874646</p>
                  <p className="text-[11px] text-zinc-400 mt-0.5">Monday to Saturday, 9:00 AM – 9:00 PM IST</p>
                </div>
              </div>

              <div className="flex items-start gap-3 text-zinc-300">
                <div className="w-8 h-8 rounded-lg bg-[#18181c] border border-[#26262f] flex items-center justify-center text-[#d9531e] flex-shrink-0 mt-0.5">
                  <Mail className="w-4 h-4" />
                </div>
                <div>
                  <p className="font-semibold text-white">ashishgoyal.1k@gmail.com</p>
                  <p className="text-[11px] text-zinc-400 mt-0.5">Partner compliance & operational inquiries</p>
                </div>
              </div>

              <div className="flex items-start gap-3 text-zinc-300">
                <div className="w-8 h-8 rounded-lg bg-[#18181c] border border-[#26262f] flex items-center justify-center text-[#d9531e] flex-shrink-0 mt-0.5">
                  <MapPin className="w-4 h-4" />
                </div>
                <div>
                  <p className="font-semibold text-white">Jagatpura, Jaipur</p>
                  <p className="text-[11px] text-zinc-400 mt-0.5">Jaipur 302017, India</p>
                </div>
              </div>
            </div>
          </div>

          <div className="p-5 rounded-2xl bg-[#131316] border border-[#202025] space-y-3">
            <div className="flex items-center gap-2 text-emerald-400 text-xs font-semibold">
              <ShieldCheck className="w-4 h-4" />
              <span>Verified Partner Network Promise</span>
            </div>
            <p className="text-xs text-zinc-400 leading-relaxed">
              Every verified dining partner receives dedicated assistance configuring menu categories, tax rates, kitchen stations, and QR code print materials.
            </p>
          </div>
        </div>

        {/* Contact Form */}
        <div className="p-6 rounded-2xl bg-[#131316] border border-[#202025] shadow-elevated">
          {sent ? (
            <div className="py-14 text-center space-y-3">
              <div className="w-12 h-12 rounded-full bg-emerald-950/40 border border-emerald-500/40 text-emerald-400 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-white text-base">Inquiry Submitted</h3>
              <p className="text-xs text-zinc-400 max-w-xs mx-auto">
                Thank you, {name}. A member of our operations team will respond to your email within 2 to 4 business hours.
              </p>
              <button
                onClick={() => setSent(false)}
                className="mt-4 px-4 py-1.5 rounded-lg bg-[#18181c] hover:bg-[#232328] border border-[#26262e] text-xs font-medium text-zinc-300 transition"
              >
                Send Another Message
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-3.5 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-zinc-300 text-xs mb-1">Your Name</label>
                  <input
                    type="text"
                    placeholder="e.g. Rajesh Sharma"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-3 py-2 bg-[#0f0f12] border border-[#262630] focus:border-[#d9531e] rounded-xl text-xs text-white placeholder-zinc-500 focus:outline-none transition"
                    required
                  />
                </div>

                <div>
                  <label className="block font-semibold text-zinc-300 text-xs mb-1">Restaurant Name</label>
                  <input
                    type="text"
                    placeholder="e.g. Bukhara Spice Lounge"
                    value={restaurantName}
                    onChange={(e) => setRestaurantName(e.target.value)}
                    className="w-full px-3 py-2 bg-[#0f0f12] border border-[#262630] focus:border-[#d9531e] rounded-xl text-xs text-white placeholder-zinc-500 focus:outline-none transition"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-zinc-300 text-xs mb-1">Email Address</label>
                  <input
                    type="email"
                    placeholder="name@restaurant.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-3 py-2 bg-[#0f0f12] border border-[#262630] focus:border-[#d9531e] rounded-xl text-xs text-white placeholder-zinc-500 focus:outline-none transition"
                    required
                  />
                </div>

                <div>
                  <label className="block font-semibold text-zinc-300 text-xs mb-1">Phone Number</label>
                  <input
                    type="text"
                    placeholder="+91 98765 00000"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full px-3 py-2 bg-[#0f0f12] border border-[#262630] focus:border-[#d9531e] rounded-xl text-xs text-white placeholder-zinc-500 focus:outline-none transition"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-zinc-300 text-xs mb-1">Message</label>
                <textarea
                  rows={4}
                  placeholder="How can we assist you with TableFlow?"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="w-full px-3 py-2 bg-[#0f0f12] border border-[#262630] focus:border-[#d9531e] rounded-xl text-xs text-white placeholder-zinc-500 focus:outline-none transition resize-none"
                  required
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 rounded-xl bg-[#d9531e] hover:bg-[#c24413] text-white font-semibold text-xs flex items-center justify-center gap-1.5 transition active:scale-[0.99] disabled:opacity-50 shadow-sm mt-2"
              >
                <Send className="w-3.5 h-3.5" />
                <span>{loading ? 'Sending...' : 'Send Inquiry'}</span>
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
