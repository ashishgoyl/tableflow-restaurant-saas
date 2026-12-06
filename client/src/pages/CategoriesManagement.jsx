import React, { useState, useEffect } from 'react';
import { FolderTree, Plus, Edit2, Trash2, X, RefreshCw, Utensils } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function CategoriesManagement() {
  const { user } = useAuth();
  const [categories, setCategories] = useState([]);
  const [stations, setStations] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCat, setEditingCat] = useState(null);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [defaultStationId, setDefaultStationId] = useState('');
  const { addToast } = useToast();

  const fetchCats = async () => {
    try {
      const restParam = user?.restaurantId ? { params: { restaurantId: user.restaurantId } } : {};
      const [catRes, stRes] = await Promise.all([
        api.get('/menu', restParam),
        api.get('/kitchen/stations', restParam)
      ]);
      if (catRes.data.success) setCategories(catRes.data.categories);
      if (stRes.data.success) setStations(stRes.data.stations);
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    fetchCats();
  }, [user]);

  const handleOpenModal = (cat = null) => {
    if (cat) {
      setEditingCat(cat);
      setName(cat.name);
      setDescription(cat.description || '');
      setDefaultStationId(cat.defaultStationId || '');
    } else {
      setEditingCat(null);
      setName('');
      setDescription('');
      setDefaultStationId(stations[0]?.id || '');
    }
    setIsModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!name) return;

    try {
      if (editingCat) {
        await api.put(`/menu/categories/${editingCat.id}`, { name, description, defaultStationId });
        addToast({ title: 'Category Updated', message: `${name} updated.`, type: 'success' });
      } else {
        await api.post('/menu/categories', { name, description, defaultStationId });
        addToast({ title: 'Category Created', message: `${name} created.`, type: 'success' });
      }
      setIsModalOpen(false);
      fetchCats();
    } catch (e) {
      console.error(e);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete category?')) return;
    try {
      await api.delete(`/menu/categories/${id}`);
      fetchCats();
      addToast({ title: 'Category Deleted', message: 'Category removed.', type: 'info' });
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-zinc-800">
        <div>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-[#FF642D]/20 text-[#FF642D] flex items-center justify-center">
              <FolderTree className="w-5 h-5" />
            </div>
            <h1 className="text-xl font-black text-white">Menu Categories</h1>
          </div>
          <p className="text-xs text-zinc-400 mt-0.5">Organize food dishes and route default kitchen prep stations</p>
        </div>

        <button
          onClick={() => handleOpenModal()}
          className="px-3.5 py-1.5 rounded-lg bg-[#d9531e] hover:bg-[#c24413] text-white text-xs font-medium flex items-center gap-1.5 transition active:translate-y-px"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Add Category</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {categories.map(cat => (
          <div
            key={cat.id}
            className="p-5 rounded-3xl bg-[#121212] border border-zinc-800/80 shadow-2xl flex flex-col justify-between space-y-4"
          >
            <div>
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold text-[#FF8A50] uppercase tracking-wider">
                  Category
                </span>
                <span className="text-xs font-bold text-zinc-400">
                  {cat.items?.length || 0} Dishes
                </span>
              </div>
              <h3 className="text-lg font-black text-white mt-1">{cat.name}</h3>
              <p className="text-xs text-zinc-400 mt-1 leading-relaxed">{cat.description || 'No description added.'}</p>
            </div>

            <div className="pt-2 border-t border-zinc-800 flex items-center justify-between">
              <span className="text-[11px] text-zinc-500 font-mono">/{cat.slug}</span>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => handleOpenModal(cat)}
                  className="p-1.5 rounded-lg bg-zinc-900 text-zinc-400 hover:text-white"
                >
                  <Edit2 className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => handleDelete(cat.id)}
                  className="p-1.5 rounded-lg bg-zinc-900 text-zinc-400 hover:text-rose-400"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="w-full max-w-sm bg-[#141414] border border-zinc-800 rounded-3xl p-6 shadow-2xl space-y-4 animate-in zoom-in-95">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-white text-base">
                {editingCat ? 'Edit Category' : 'Add Category'}
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="text-zinc-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-zinc-400 uppercase mb-1">Category Name</label>
                <input
                  type="text"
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
                <label className="block font-bold text-zinc-400 uppercase mb-1">Default Kitchen Station</label>
                <select
                  value={defaultStationId}
                  onChange={(e) => setDefaultStationId(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-zinc-900 border border-zinc-800 rounded-xl text-white focus:outline-none focus:border-[#FF642D]"
                >
                  <option value="">None / Manual</option>
                  {stations.map(s => (
                    <option key={s.id} value={s.id}>{s.name}</option>
                  ))}
                </select>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 rounded-lg bg-[#d9531e] hover:bg-[#c24413] text-white font-medium text-xs transition active:translate-y-px mt-2"
              >
                Save Category
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
