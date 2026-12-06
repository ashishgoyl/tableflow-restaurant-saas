import React, { useState, useEffect, useRef } from 'react';
import { Plus, Search, Edit2, Trash2, Check, X, Sparkles, Flame, Clock, AlertTriangle, Utensils, Upload, Image as ImageIcon, Loader2 } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function MenuManagement() {
  const { user } = useAuth();
  const [categories, setCategories] = useState([]);
  const [stations, setStations] = useState([]);
  const [allergens, setAllergens] = useState([]);
  const [activeCategory, setActiveCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [imageUploadMode, setImageUploadMode] = useState('upload');
  const fileInputRef = useRef(null);
  const { addToast } = useToast();

  // Form State
  const [name, setName] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [kitchenStationId, setKitchenStationId] = useState('');
  const [price, setPrice] = useState('');
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [isVeg, setIsVeg] = useState(true);
  const [spiceLevel, setSpiceLevel] = useState('medium');
  const [prepTimeMinutes, setPrepTimeMinutes] = useState(15);
  const [calories, setCalories] = useState('');
  const [isBestseller, setIsBestseller] = useState(false);
  const [isRecommended, setIsRecommended] = useState(false);
  const [selectedAllergenIds, setSelectedAllergenIds] = useState([]);
  const [addons, setAddons] = useState([{ name: 'Extra Cheese', price: 30 }]);
  const [customizations, setCustomizations] = useState([
    { groupName: 'Spice Level', optionName: 'Mild', priceAdjustment: 0, isDefault: true },
    { groupName: 'Spice Level', optionName: 'Medium', priceAdjustment: 0, isDefault: false },
    { groupName: 'Spice Level', optionName: 'Hot', priceAdjustment: 0, isDefault: false }
  ]);

  const fetchMenuData = async () => {
    try {
      const restParam = user?.restaurantId ? { params: { restaurantId: user.restaurantId } } : {};
      const [menuRes, stRes, algRes] = await Promise.all([
        api.get('/menu', restParam),
        api.get('/kitchen/stations', restParam),
        api.get('/menu/allergens')
      ]);

      if (menuRes.data.success) setCategories(menuRes.data.categories);
      if (stRes.data.success) setStations(stRes.data.stations);
      if (algRes.data.success) setAllergens(algRes.data.allergens);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMenuData();
  }, [user]);

  const allItems = categories.flatMap(c => (c.items || []).map(i => ({ ...i, categoryName: c.name })));

  const filteredItems = allItems.filter(item => {
    if (activeCategory !== 'all' && item.categoryId !== activeCategory) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return item.name.toLowerCase().includes(q) || item.description?.toLowerCase().includes(q);
    }
    return true;
  });

  const handleOpenModal = (item = null) => {
    if (item) {
      setEditingItem(item);
      setName(item.name);
      setCategoryId(item.categoryId);
      setKitchenStationId(item.kitchenStationId || '');
      setPrice(item.price);
      setDescription(item.description || '');
      setImageUrl(item.imageUrl || '');
      setIsVeg(item.isVeg);
      setSpiceLevel(item.spiceLevel || 'medium');
      setPrepTimeMinutes(item.prepTimeMinutes || 15);
      setCalories(item.calories || '');
      setIsBestseller(item.isBestseller);
      setIsRecommended(item.isRecommended);
      setSelectedAllergenIds(item.allergens?.map(a => a.id) || []);
      setAddons(item.addons?.map(a => ({ name: a.name, price: a.price })) || []);
      setCustomizations(item.customizations || []);
    } else {
      setEditingItem(null);
      setName('');
      setCategoryId(categories[0]?.id || '');
      setKitchenStationId(stations[0]?.id || '');
      setPrice('');
      setDescription('');
      setImageUrl('');
      setIsVeg(true);
      setSpiceLevel('medium');
      setPrepTimeMinutes(15);
      setCalories('');
      setIsBestseller(false);
      setIsRecommended(false);
      setSelectedAllergenIds([]);
      setAddons([{ name: 'Extra Cheese', price: 30 }]);
      setCustomizations([
        { groupName: 'Spice Level', optionName: 'Mild', priceAdjustment: 0, isDefault: true },
        { groupName: 'Spice Level', optionName: 'Medium', priceAdjustment: 0, isDefault: false },
        { groupName: 'Spice Level', optionName: 'Hot', priceAdjustment: 0, isDefault: false }
      ]);
    }
    setIsModalOpen(true);
  };

  const handleImageFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 10 * 1024 * 1024) {
      addToast({
        title: 'File too large',
        message: 'Please choose an image under 10 MB.',
        type: 'error'
      });
      return;
    }

    setUploadingImage(true);
    try {
      const formData = new FormData();
      formData.append('image', file);

      const res = await api.post('/menu/upload-image', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      if (res.data.success) {
        setImageUrl(res.data.imageUrl);
        addToast({
          title: 'Photo Uploaded',
          message: 'Dish image uploaded and linked successfully!',
          type: 'success'
        });
      }
    } catch (err) {
      console.error(err);
      addToast({
        title: 'Upload Failed',
        message: err.response?.data?.message || 'Could not upload image file.',
        type: 'error'
      });
    } finally {
      setUploadingImage(false);
    }
  };

  const handleSaveItem = async (e) => {
    e.preventDefault();
    if (!name || !price || !categoryId) return;

    try {
      const payload = {
        name,
        categoryId,
        kitchenStationId: kitchenStationId || null,
        price: parseFloat(price),
        description,
        imageUrl: imageUrl || 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=600&q=80',
        isVeg,
        spiceLevel,
        prepTimeMinutes: parseInt(prepTimeMinutes) || 15,
        calories: calories ? parseInt(calories) : null,
        isBestseller,
        isRecommended,
        allergenIds: selectedAllergenIds,
        addons,
        customizations
      };

      if (editingItem) {
        await api.put(`/menu/items/${editingItem.id}`, payload);
        addToast({ title: 'Item Updated', message: `${name} has been updated.`, type: 'success' });
      } else {
        await api.post('/menu/items', payload);
        addToast({ title: 'Item Added', message: `${name} added to restaurant menu.`, type: 'success' });
      }

      setIsModalOpen(false);
      fetchMenuData();
    } catch (err) {
      addToast({
        title: 'Error',
        message: err.response?.data?.message || 'Failed to save menu item.',
        type: 'error'
      });
    }
  };

  const handleToggleAvailability = async (itemId) => {
    try {
      const res = await api.patch(`/menu/items/${itemId}/availability`);
      if (res.data.success) {
        addToast({ title: 'Availability Changed', message: res.data.message, type: 'info' });
        fetchMenuData();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleDeleteItem = async (itemId) => {
    if (!window.confirm('Delete this menu item?')) return;
    try {
      await api.delete(`/menu/items/${itemId}`);
      addToast({ title: 'Item Deleted', message: 'Dish removed from menu.', type: 'info' });
      fetchMenuData();
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-zinc-800">
        <div>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-[#FF642D]/20 text-[#FF642D] flex items-center justify-center">
              <Utensils className="w-5 h-5" />
            </div>
            <h1 className="text-xl font-black text-white">Digital Menu Management</h1>
          </div>
          <p className="text-xs text-zinc-400 mt-0.5">Configure food items, ingredients, spice levels, allergens, and kitchen station routing</p>
        </div>

        <button
          onClick={() => handleOpenModal()}
          className="px-3.5 py-1.5 rounded-lg bg-[#d9531e] hover:bg-[#c24413] text-white text-xs font-medium flex items-center gap-1.5 transition active:translate-y-px"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Add Dish</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar w-full sm:w-auto">
          <button
            onClick={() => setActiveCategory('all')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition flex-shrink-0 ${
              activeCategory === 'all'
                ? 'bg-zinc-200 text-zinc-950 font-medium'
                : 'bg-[#141417] border border-[#232328] text-zinc-400 hover:text-zinc-200'
            }`}
          >
            All Items ({allItems.length})
          </button>
          {categories.map(c => (
            <button
              key={c.id}
              onClick={() => setActiveCategory(c.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition flex-shrink-0 ${
                activeCategory === c.id
                  ? 'bg-zinc-200 text-zinc-950 font-medium'
                  : 'bg-[#141417] border border-[#232328] text-zinc-400 hover:text-zinc-200'
              }`}
            >
              {c.name}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search dish..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-zinc-900 border border-zinc-800 rounded-xl text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-[#FF642D]"
          />
        </div>
      </div>

      {/* Items Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredItems.map(dish => (
          <div
            key={dish.id}
            className="p-4 rounded-3xl bg-[#121212] border border-zinc-800/80 shadow-2xl flex flex-col justify-between space-y-3 hover:border-zinc-700 transition"
          >
            <div className="flex gap-3.5">
              <img
                src={dish.imageUrl || 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=300&q=80'}
                alt={dish.name}
                className="w-20 h-20 rounded-2xl object-cover bg-zinc-900 flex-shrink-0"
              />
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1.5 mb-1">
                  <span className={`w-3 h-3 rounded border flex items-center justify-center ${dish.isVeg ? 'border-emerald-500' : 'border-rose-500'}`}>
                    <span className={`w-1 h-1 rounded-full ${dish.isVeg ? 'bg-emerald-500' : 'bg-rose-500'}`} />
                  </span>
                  <span className="text-[10px] font-bold text-zinc-400">{dish.categoryName}</span>
                  {dish.isBestseller && (
                    <span className="text-[9px] font-bold px-1.5 py-0.2 rounded bg-[#FF642D] text-white">Best</span>
                  )}
                </div>

                <h3 className="font-bold text-sm text-white truncate">{dish.name}</h3>
                <p className="text-xs text-zinc-400 line-clamp-2 mt-0.5 leading-relaxed">{dish.description}</p>
                <p className="text-sm font-black text-[#FF8A50] mt-1.5">₹{dish.price}</p>
              </div>
            </div>

            {/* Bottom Controls */}
            <div className="pt-2 border-t border-zinc-800 flex items-center justify-between">
              {/* Availability Toggle */}
              <button
                onClick={() => handleToggleAvailability(dish.id)}
                className={`text-[11px] font-bold px-2.5 py-1 rounded-lg border transition ${
                  dish.isAvailable
                    ? 'bg-emerald-950/60 border-emerald-500/40 text-emerald-400'
                    : 'bg-zinc-800 border-zinc-700 text-zinc-400'
                }`}
              >
                {dish.isAvailable ? '● Available' : '○ Sold Out'}
              </button>

              <div className="flex items-center gap-1">
                <button
                  onClick={() => handleOpenModal(dish)}
                  className="p-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-zinc-400 hover:text-white transition"
                  title="Edit item"
                >
                  <Edit2 className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => handleDeleteItem(dish.id)}
                  className="p-1.5 rounded-lg bg-zinc-900 hover:bg-rose-950/40 text-zinc-400 hover:text-rose-400 transition"
                  title="Delete item"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Add / Edit Dish Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm overflow-y-auto">
          <div className="w-full max-w-xl bg-[#141414] border border-zinc-800 rounded-3xl p-6 shadow-2xl space-y-4 my-8 animate-in zoom-in-95">
            <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
              <h3 className="font-extrabold text-white text-base">
                {editingItem ? 'Edit Dish Details' : 'Add Food Item to Menu'}
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="text-zinc-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveItem} className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-zinc-400 uppercase mb-1">Dish Name</label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-3 py-2 bg-zinc-900 border border-zinc-800 rounded-xl text-white focus:outline-none focus:border-[#FF642D]"
                    required
                  />
                </div>
                <div>
                  <label className="block font-bold text-zinc-400 uppercase mb-1">Price (₹)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    className="w-full px-3 py-2 bg-zinc-900 border border-zinc-800 rounded-xl text-white focus:outline-none focus:border-[#FF642D]"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-zinc-400 uppercase mb-1">Category</label>
                  <select
                    value={categoryId}
                    onChange={(e) => setCategoryId(e.target.value)}
                    className="w-full px-3 py-2 bg-zinc-900 border border-zinc-800 rounded-xl text-white focus:outline-none focus:border-[#FF642D]"
                  >
                    {categories.map(c => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-zinc-400 uppercase mb-1">Kitchen Station</label>
                  <select
                    value={kitchenStationId}
                    onChange={(e) => setKitchenStationId(e.target.value)}
                    className="w-full px-3 py-2 bg-zinc-900 border border-zinc-800 rounded-xl text-white focus:outline-none focus:border-[#FF642D]"
                  >
                    <option value="">Unassigned</option>
                    {stations.map(s => (
                      <option key={s.id} value={s.id}>{s.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-bold text-zinc-400 uppercase mb-1">Description</label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full px-3 py-2 bg-zinc-900 border border-zinc-800 rounded-xl text-white focus:outline-none focus:border-[#FF642D] resize-none"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block font-bold text-zinc-400 uppercase text-xs">
                    Dish Photo & Presentation
                  </label>
                  <div className="flex items-center gap-1 bg-zinc-900 p-0.5 rounded-lg border border-zinc-800 text-[10px]">
                    <button
                      type="button"
                      onClick={() => setImageUploadMode('upload')}
                      className={`px-2 py-0.5 rounded font-medium transition ${
                        imageUploadMode === 'upload' ? 'bg-[#FF642D] text-white' : 'text-zinc-400 hover:text-white'
                      }`}
                    >
                      Upload File
                    </button>
                    <button
                      type="button"
                      onClick={() => setImageUploadMode('url')}
                      className={`px-2 py-0.5 rounded font-medium transition ${
                        imageUploadMode === 'url' ? 'bg-[#FF642D] text-white' : 'text-zinc-400 hover:text-white'
                      }`}
                    >
                      Paste URL
                    </button>
                  </div>
                </div>

                {imageUploadMode === 'upload' ? (
                  <div className="space-y-2">
                    <input
                      type="file"
                      ref={fileInputRef}
                      onChange={handleImageFileChange}
                      accept="image/png, image/jpeg, image/jpg, image/webp, image/gif"
                      className="hidden"
                    />

                    <div className="flex items-center gap-3">
                      {/* Preview thumbnail */}
                      <div className="w-20 h-20 rounded-2xl bg-zinc-900 border border-zinc-800 flex items-center justify-center overflow-hidden flex-shrink-0 relative group">
                        {imageUrl ? (
                          <>
                            <img src={imageUrl} alt="Dish Preview" className="w-full h-full object-cover" />
                            <button
                              type="button"
                              onClick={() => setImageUrl('')}
                              className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex items-center justify-center text-rose-400 transition"
                              title="Remove photo"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </>
                        ) : (
                          <ImageIcon className="w-6 h-6 text-zinc-600" />
                        )}
                      </div>

                      {/* Upload Action Card */}
                      <div className="flex-1">
                        <button
                          type="button"
                          disabled={uploadingImage}
                          onClick={() => fileInputRef.current?.click()}
                          className="w-full py-2.5 px-3 rounded-xl border border-dashed border-zinc-700 hover:border-[#FF642D] bg-zinc-900/60 hover:bg-zinc-900 text-zinc-300 hover:text-white text-xs font-semibold flex items-center justify-center gap-2 transition disabled:opacity-50"
                        >
                          {uploadingImage ? (
                            <>
                              <Loader2 className="w-4 h-4 animate-spin text-[#FF642D]" />
                              <span>Uploading dish photo...</span>
                            </>
                          ) : (
                            <>
                              <Upload className="w-4 h-4 text-[#FF642D]" />
                              <span>{imageUrl ? 'Change Dish Photo' : 'Upload Dish Photo from Device'}</span>
                            </>
                          )}
                        </button>
                        <p className="text-[10px] text-zinc-500 mt-1">
                          PNG, JPG, WebP up to 10MB. Stored in server & database.
                        </p>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-1.5">
                    <input
                      type="text"
                      placeholder="https://..."
                      value={imageUrl}
                      onChange={(e) => setImageUrl(e.target.value)}
                      className="w-full px-3 py-2 bg-zinc-900 border border-zinc-800 rounded-xl text-white text-xs focus:outline-none focus:border-[#FF642D]"
                    />
                    <p className="text-[10px] text-zinc-500">Optional: Paste image link if hosted externally.</p>
                  </div>
                )}
              </div>

              {/* Attributes Row */}
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block font-bold text-zinc-400 uppercase mb-1">Type</label>
                  <select
                    value={isVeg ? 'veg' : 'nonveg'}
                    onChange={(e) => setIsVeg(e.target.value === 'veg')}
                    className="w-full px-3 py-2 bg-zinc-900 border border-zinc-800 rounded-xl text-white"
                  >
                    <option value="veg">Vegetarian</option>
                    <option value="nonveg">Non-Vegetarian</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-zinc-400 uppercase mb-1">Spice Level</label>
                  <select
                    value={spiceLevel}
                    onChange={(e) => setSpiceLevel(e.target.value)}
                    className="w-full px-3 py-2 bg-zinc-900 border border-zinc-800 rounded-xl text-white"
                  >
                    <option value="none">None</option>
                    <option value="mild">Mild</option>
                    <option value="medium">Medium</option>
                    <option value="hot">Hot</option>
                    <option value="extra_hot">Extra Hot</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-zinc-400 uppercase mb-1">Prep Time (mins)</label>
                  <input
                    type="number"
                    value={prepTimeMinutes}
                    onChange={(e) => setPrepTimeMinutes(e.target.value)}
                    className="w-full px-3 py-2 bg-zinc-900 border border-zinc-800 rounded-xl text-white"
                  />
                </div>
              </div>

              {/* Allergen Checkboxes */}
              <div>
                <label className="block font-bold text-zinc-400 uppercase mb-1.5">Allergens Present</label>
                <div className="flex flex-wrap gap-2">
                  {allergens.map(a => {
                    const isChecked = selectedAllergenIds.includes(a.id);
                    return (
                      <button
                        type="button"
                        key={a.id}
                        onClick={() => {
                          setSelectedAllergenIds(prev => 
                            isChecked ? prev.filter(id => id !== a.id) : [...prev, a.id]
                          );
                        }}
                        className={`px-2.5 py-1 rounded-lg border text-xs font-semibold ${
                          isChecked ? 'bg-amber-500/20 border-amber-500 text-amber-300' : 'bg-zinc-900 border-zinc-800 text-zinc-400'
                        }`}
                      >
                        {a.name}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Flags */}
              <div className="flex items-center gap-6 pt-2">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isBestseller}
                    onChange={(e) => setIsBestseller(e.target.checked)}
                    className="rounded bg-zinc-800 border-zinc-700 text-[#FF642D]"
                  />
                  <span className="text-white font-semibold">Mark Bestseller</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isRecommended}
                    onChange={(e) => setIsRecommended(e.target.checked)}
                    className="rounded bg-zinc-800 border-zinc-700 text-[#FF642D]"
                  />
                  <span className="text-white font-semibold">Chef's Recommendation</span>
                </label>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 rounded-lg bg-[#d9531e] hover:bg-[#c24413] text-white font-medium text-xs transition active:translate-y-px mt-2"
              >
                {editingItem ? 'Save Changes' : 'Create Menu Item'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
