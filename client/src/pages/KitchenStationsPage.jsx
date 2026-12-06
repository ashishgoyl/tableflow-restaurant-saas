import React, { useState, useEffect } from 'react';
import { Flame, Plus, X, ChefHat, Check } from 'lucide-react';
import api from '../services/api';
import { useToast } from '../context/ToastContext';

export default function KitchenStationsPage() {
  const [stations, setStations] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [displayColor, setDisplayColor] = useState('#FF642D');
  const { addToast } = useToast();

  const fetchStations = async () => {
    try {
      const res = await api.get('/kitchen/stations');
      if (res.data.success) {
        setStations(res.data.stations);
      }
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    fetchStations();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!name) return;

    try {
      const res = await api.post('/kitchen/stations', { name, description, displayColor });
      if (res.data.success) {
        addToast({ title: 'Station Created', message: `${name} added to kitchen network.`, type: 'success' });
        setIsModalOpen(false);
        setName('');
        setDescription('');
        fetchStations();
      }
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-zinc-800">
        <div>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-rose-500/20 text-rose-400 flex items-center justify-center">
              <Flame className="w-5 h-5" />
            </div>
            <h1 className="text-xl font-black text-white">Kitchen Stations (KDS Routing)</h1>
          </div>
          <p className="text-xs text-zinc-400 mt-0.5">Define multi-station prep lines: Tandoor, Gravy Handis, Bar, and Desserts</p>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="px-3.5 py-1.5 rounded-lg bg-[#d9531e] hover:bg-[#c24413] text-white text-xs font-medium flex items-center gap-1.5 transition active:translate-y-px"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Add Station</span>
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stations.map(st => (
          <div
            key={st.id}
            className="p-5 rounded-3xl bg-[#121212] border border-zinc-800/80 shadow-2xl flex flex-col justify-between space-y-4 hover:border-zinc-700 transition"
          >
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="w-3.5 h-3.5 rounded-full" style={{ backgroundColor: st.displayColor }} />
                <span className="text-[10px] font-bold text-zinc-500 uppercase">Station Active</span>
              </div>
              <h3 className="text-base font-black text-white">{st.name}</h3>
              <p className="text-xs text-zinc-400 mt-1 leading-relaxed">{st.description || 'Prepares station-specific items.'}</p>
            </div>

            <div className="pt-2 border-t border-zinc-800 flex items-center justify-between text-xs">
              <span className="text-zinc-500 font-mono">#{st.slug}</span>
              <span className="text-emerald-400 font-bold">Live Stream</span>
            </div>
          </div>
        ))}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="w-full max-w-sm bg-[#141414] border border-zinc-800 rounded-3xl p-6 shadow-2xl space-y-4 animate-in zoom-in-95">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-white text-base">New Kitchen Station</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-zinc-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreate} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-zinc-400 uppercase mb-1">Station Name</label>
                <input
                  type="text"
                  placeholder="e.g. Tandoor Counter, Beverage Bar"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-zinc-900 border border-zinc-800 rounded-xl text-white focus:outline-none focus:border-[#FF642D]"
                  required
                />
              </div>

              <div>
                <label className="block font-bold text-zinc-400 uppercase mb-1">Description</label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-zinc-900 border border-zinc-800 rounded-xl text-white focus:outline-none focus:border-[#FF642D] resize-none"
                />
              </div>

              <div>
                <label className="block font-bold text-zinc-400 uppercase mb-1">Display Color</label>
                <div className="flex items-center gap-2">
                  {['#FF642D', '#E11D48', '#06B6D4', '#EC4899', '#10B981', '#F59E0B'].map(col => (
                    <button
                      key={col}
                      type="button"
                      onClick={() => setDisplayColor(col)}
                      className={`w-7 h-7 rounded-full flex items-center justify-center border-2 ${
                        displayColor === col ? 'border-white scale-110' : 'border-transparent'
                      }`}
                      style={{ backgroundColor: col }}
                    >
                      {displayColor === col && <Check className="w-3.5 h-3.5 text-white" />}
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 rounded-lg bg-[#d9531e] hover:bg-[#c24413] text-white font-medium text-xs transition active:translate-y-px mt-2"
              >
                Create Station
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
