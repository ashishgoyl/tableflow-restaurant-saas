import React, { useState } from 'react';
import { Bell, Droplet, UtensilsCrossed, Receipt, MessageSquare, X, CheckCircle2 } from 'lucide-react';
import api from '../services/api';
import { useToast } from '../context/ToastContext';

export default function CallWaiterModal({ isOpen, onClose, restaurantSlug, tableNumber }) {
  const [selectedType, setSelectedType] = useState('water');
  const [customNote, setCustomNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const { addToast } = useToast();

  if (!isOpen) return null;

  const requestOptions = [
    { type: 'water', label: 'Water', icon: Droplet, desc: 'Regular or cold water' },
    { type: 'assistance', label: 'Server assistance', icon: Bell, desc: 'Call staff to table' },
    { type: 'cutlery', label: 'Cutlery & plates', icon: UtensilsCrossed, desc: 'Extra forks or napkins' },
    { type: 'bill', label: 'Request bill', icon: Receipt, desc: 'Ready for check' },
    { type: 'custom', label: 'Custom note', icon: MessageSquare, desc: 'Special instruction' }
  ];

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.post('/waiter/call', {
        restaurantSlug: restaurantSlug || 'zaika',
        tableNumber: tableNumber || 'T01',
        requestType: selectedType,
        notes: customNote
      });

      setSuccess(true);
      addToast({
        title: 'Floor staff notified',
        message: `Request for Table ${tableNumber} sent to waiter.`,
        type: 'waiter',
        sound: 'waiter'
      });

      setTimeout(() => {
        setSuccess(false);
        setCustomNote('');
        onClose();
      }, 1400);
    } catch (err) {
      addToast({
        title: 'Request failed',
        message: err.response?.data?.message || 'Could not send request. Please try again.',
        type: 'error'
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/75 backdrop-blur-sm animate-fade-in">
      <div className="w-full sm:max-w-md bg-[#141417] border border-[#222228] rounded-t-2xl sm:rounded-2xl overflow-hidden shadow-overlay animate-scale-in">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-[#1e1e24] bg-[#121215]">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#18181c] border border-[#27272f] flex items-center justify-center text-zinc-300">
              <Bell className="w-4 h-4 text-[#d9531e]" />
            </div>
            <div>
              <h3 className="font-semibold text-sm text-zinc-100">Call Waiter</h3>
              <p className="text-[11px] text-zinc-400 font-mono">Table {tableNumber}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-7 h-7 rounded-md hover:bg-[#202026] text-zinc-400 hover:text-white flex items-center justify-center transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {success ? (
          <div className="p-8 text-center flex flex-col items-center">
            <div className="w-12 h-12 rounded-full bg-emerald-950/40 border border-emerald-600/40 text-emerald-400 flex items-center justify-center mb-3">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <h4 className="text-base font-semibold text-zinc-100">Staff Notified</h4>
            <p className="text-zinc-400 text-xs mt-0.5">Floor team will attend Table {tableNumber} shortly.</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-4 space-y-3.5">
            <div className="grid grid-cols-2 gap-2">
              {requestOptions.map((opt) => {
                const Icon = opt.icon;
                const isSelected = selectedType === opt.type;
                return (
                  <button
                    key={opt.type}
                    type="button"
                    onClick={() => setSelectedType(opt.type)}
                    className={`flex flex-col text-left p-3 rounded-lg border transition ${
                      isSelected
                        ? 'bg-[#1c1c22] border-zinc-400 text-zinc-100'
                        : 'bg-[#121215] border-[#222228] text-zinc-400 hover:text-zinc-200'
                    }`}
                  >
                    <Icon className={`w-4 h-4 mb-1.5 ${isSelected ? 'text-[#d9531e]' : 'text-zinc-400'}`} />
                    <span className="font-medium text-xs text-zinc-200">{opt.label}</span>
                    <span className="text-[10px] text-zinc-500 mt-0.5 line-clamp-1">{opt.desc}</span>
                  </button>
                );
              })}
            </div>

            {/* Custom Notes */}
            <div>
              <label className="block text-[11px] font-medium uppercase tracking-wider text-zinc-400 mb-1">
                Note (Optional)
              </label>
              <input
                type="text"
                placeholder="e.g. Extra napkins, baby chair"
                value={customNote}
                onChange={(e) => setCustomNote(e.target.value)}
                className="w-full px-3 py-2 bg-[#121215] border border-[#232328] focus:border-zinc-500 rounded-lg text-xs text-zinc-200 placeholder-zinc-500 focus:outline-none transition"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-2.5 px-4 rounded-lg bg-[#d9531e] hover:bg-[#c24413] text-white font-medium text-xs transition active:translate-y-px disabled:opacity-50 flex items-center justify-center gap-1.5"
            >
              <Bell className="w-3.5 h-3.5" />
              <span>{submitting ? 'Sending...' : 'Send Request'}</span>
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
