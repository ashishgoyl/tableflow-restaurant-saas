import React, { useState, useEffect, useMemo } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { Search, Flame, Plus, Check, Clock, Utensils, AlertTriangle, CheckCircle2 } from 'lucide-react';
import api from '../services/api';
import { useCart } from '../context/CartContext';
import ItemDetailsModal from '../components/ItemDetailsModal';
import AllergyFilterBar from '../components/AllergyFilterBar';

export default function CustomerMenu() {
  const { restaurantSlug } = useParams();
  const [searchParams] = useSearchParams();
  const tableParam = searchParams.get('table');

  const { cartItems, tableNumber, setTableNumber } = useCart();

  const [restaurant, setRestaurant] = useState(null);
  const [categories, setCategories] = useState([]);
  const [allergens, setAllergens] = useState([]);
  const [activeCategory, setActiveCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [vegOnly, setVegOnly] = useState(false);
  const [selectedAllergies, setSelectedAllergies] = useState([]);
  const [selectedItem, setSelectedItem] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (tableParam) {
      setTableNumber(tableParam);
    }
  }, [tableParam]);

  useEffect(() => {
    const fetchRestaurantData = async () => {
      try {
        setLoading(true);
        const slug = restaurantSlug || 'zaika';
        const res = await api.get(`/restaurants/${slug}`);
        if (res.data.success) {
          setRestaurant(res.data.restaurant);
          if (res.data.restaurant.categories) {
            setCategories(res.data.restaurant.categories);
          }
        }

        const algRes = await api.get('/menu/allergens');
        if (algRes.data.success) {
          setAllergens(algRes.data.allergens);
        }
      } catch (err) {
        console.error('Failed to load restaurant menu:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchRestaurantData();
  }, [restaurantSlug]);

  const handleToggleAllergy = (allergyKey) => {
    setSelectedAllergies(prev => {
      if (prev.includes(allergyKey)) {
        return prev.filter(k => k !== allergyKey);
      } else {
        return [...prev, allergyKey];
      }
    });
  };

  // Flatten all items from categories
  const allItems = useMemo(() => {
    const list = [];
    categories.forEach(cat => {
      if (cat.items && Array.isArray(cat.items)) {
        cat.items.forEach(item => {
          list.push({ ...item, categoryName: cat.name, categorySlug: cat.slug });
        });
      }
    });
    return list;
  }, [categories]);

  // Filter items based on Category, Search, Veg filter, and Allergens
  const filteredItems = useMemo(() => {
    return allItems.filter(item => {
      if (activeCategory !== 'all' && item.categoryId !== activeCategory) {
        return false;
      }
      if (vegOnly && !item.isVeg) {
        return false;
      }
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        const matchName = item.name.toLowerCase().includes(query);
        const matchDesc = item.description?.toLowerCase().includes(query);
        if (!matchName && !matchDesc) return false;
      }
      return true;
    });
  }, [allItems, activeCategory, vegOnly, searchQuery]);

  if (loading) {
    return (
      <div className="p-4 space-y-3">
        <div className="h-40 rounded-xl bg-[#151518] animate-pulse" />
        <div className="h-9 rounded-lg bg-[#151518] animate-pulse" />
        <div className="h-9 rounded-lg bg-[#151518] animate-pulse" />
        <div className="grid grid-cols-1 gap-3 pt-2">
          {[1, 2, 3].map(i => (
            <div key={i} className="h-24 rounded-xl bg-[#151518] animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Restaurant Header Banner */}
      <div className="relative h-40 sm:h-44 w-full overflow-hidden border-b border-[#1e1e24]">
        <img
          src={restaurant?.bannerUrl || 'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=1200&q=80'}
          alt={restaurant?.name}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0e0e10] via-[#0e0e10]/60 to-black/20" />

        <div className="absolute bottom-3 left-4 right-4">
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2 py-0.5 rounded bg-[#1f1f26] border border-[#2e2e3a] text-zinc-300 text-[10px] font-mono uppercase tracking-wider">
              {restaurant?.cuisineType || 'North Indian'}
            </span>
            <span className="text-zinc-400 text-xs font-medium">
              4.9 (1.2k+ reviews)
            </span>
          </div>
          <h2 className="text-xl font-semibold text-white tracking-tight leading-tight">
            {restaurant?.name || 'Zaika Royal Dining'}
          </h2>
          <p className="text-xs text-zinc-400 mt-0.5 line-clamp-1">
            {restaurant?.tagline || 'Authentic Charcoal Tandoor & Mughlai Delicacies'}
          </p>

          <div className="flex flex-wrap items-center gap-1.5 mt-2">
            {restaurant?.isVerified ? (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-950/70 border border-emerald-500/40 text-emerald-400 text-[10px] font-medium">
                <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                <span>Verified Dining Partner</span>
                {restaurant?.fssaiNumber && <span className="text-emerald-500/80 font-mono">• FSSAI: {restaurant.fssaiNumber}</span>}
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-950/60 border border-amber-500/30 text-amber-400 text-[10px] font-medium">
                <span>Verification Onboarding in Progress</span>
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Verification Onboarding Notice if not verified */}
      {!restaurant?.isVerified && (
        <div className="mx-4 p-3 rounded-lg bg-amber-950/20 border border-amber-800/40 text-amber-300 text-xs flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 flex-shrink-0 text-amber-400" />
          <span>This establishment is completing verified partner onboarding. Digital ordering will be live once verified.</span>
        </div>
      )}

      {/* Live Search & Veg Filter */}
      <div className="px-4 space-y-2.5">
        <div className="flex items-center gap-2">
          <div className="relative flex-1">
            <Search className="w-3.5 h-3.5 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search menu items..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-8 pr-3 py-2 bg-[#141417] border border-[#232328] focus:border-zinc-500 rounded-lg text-xs text-zinc-200 placeholder-zinc-500 focus:outline-none transition"
            />
          </div>

          {/* Veg Only Toggle Button */}
          <button
            onClick={() => setVegOnly(!vegOnly)}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-lg border text-xs font-medium interactive-chip flex-shrink-0 ${
              vegOnly
                ? 'bg-emerald-950/40 border-emerald-500/60 text-emerald-400'
                : 'bg-[#141417] border-[#232328] text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <span className={`w-2 h-2 rounded-full ${vegOnly ? 'bg-emerald-500' : 'bg-zinc-600'}`} />
            <span>Veg only</span>
          </button>
        </div>

        {/* Allergy Filter Bar */}
        <AllergyFilterBar
          allergens={allergens}
          selectedAllergies={selectedAllergies}
          onToggleAllergy={handleToggleAllergy}
        />
      </div>

      {/* Category Tabs */}
      <div className="px-4">
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
          <button
            onClick={() => setActiveCategory('all')}
            className={`flex-shrink-0 px-3 py-1.5 rounded-lg text-xs font-medium interactive-chip ${
              activeCategory === 'all'
                ? 'bg-zinc-200 text-zinc-950 shadow-sm'
                : 'bg-[#141417] border border-[#232328] text-zinc-400 hover:text-zinc-200 hover:border-zinc-700'
            }`}
          >
            All ({allItems.length})
          </button>

          {categories.map((cat) => {
            const count = cat.items ? cat.items.length : 0;
            const isActive = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id)}
                className={`flex-shrink-0 px-3 py-1.5 rounded-lg text-xs font-medium interactive-chip ${
                  isActive
                    ? 'bg-zinc-200 text-zinc-950 shadow-sm'
                    : 'bg-[#141417] border border-[#232328] text-zinc-400 hover:text-zinc-200 hover:border-zinc-700'
                }`}
              >
                <span>{cat.name}</span>
                <span className="ml-1 text-[10px] text-zinc-500 font-mono">({count})</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Food Items List */}
      <div className="px-4 space-y-2.5 pt-1">
        {filteredItems.length === 0 ? (
          <div className="py-12 text-center bg-[#141417] border border-[#232328] rounded-xl p-6">
            <Utensils className="w-8 h-8 text-zinc-600 mx-auto mb-2" />
            <h4 className="text-zinc-300 font-medium text-sm">No items match your filter</h4>
            <p className="text-zinc-500 text-xs mt-0.5">Try searching for a different dish or reset dietary filters.</p>
          </div>
        ) : (
          filteredItems.map((dish) => {
            const triggersAllergy = selectedAllergies.length > 0 && dish.allergens?.some(a => 
              selectedAllergies.includes(a.id) || selectedAllergies.includes(a.name)
            );

            const inCart = cartItems.filter(ci => ci.id === dish.id);
            const totalQtyInCart = inCart.reduce((sum, i) => sum + i.quantity, 0);

            return (
              <div
                key={dish.id}
                onClick={() => setSelectedItem(dish)}
                className={`flex gap-3 p-3 rounded-xl interactive-card relative overflow-hidden group cursor-pointer ${
                  triggersAllergy ? 'border-amber-600/40 bg-amber-950/10' : ''
                }`}
              >
                {/* Dish Thumbnail */}
                <div className="relative w-20 h-20 sm:w-24 sm:h-24 rounded-lg overflow-hidden bg-[#1a1a20] flex-shrink-0">
                  <img
                    src={dish.imageUrl || 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=400&q=80'}
                    alt={dish.name}
                    className="w-full h-full object-cover transition-transform duration-300 ease-out group-hover:scale-105"
                    loading="lazy"
                  />
                  {dish.isBestseller && (
                    <span className="absolute top-1 left-1 px-1.5 py-0.5 rounded bg-zinc-900/90 text-[9px] font-mono text-amber-400 font-medium border border-amber-500/30 shadow-sm">
                      Popular
                    </span>
                  )}
                </div>

                {/* Dish Info */}
                <div className="flex-1 min-w-0 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center gap-1.5 mb-1">
                      {/* Veg / Non-Veg Icon */}
                      <span
                        className={`w-3.5 h-3.5 rounded-sm border flex items-center justify-center ${
                          dish.isVeg ? 'border-emerald-600' : 'border-rose-600'
                        }`}
                        title={dish.isVeg ? 'Vegetarian' : 'Non-Vegetarian'}
                      >
                        <span className={`w-1.5 h-1.5 rounded-full ${dish.isVeg ? 'bg-emerald-500' : 'bg-rose-500'}`} />
                      </span>

                      {/* Spice indicator */}
                      {dish.spiceLevel && dish.spiceLevel !== 'none' && (
                        <span className="flex items-center text-[10px] text-zinc-400 capitalize">
                          <Flame className="w-2.5 h-2.5 text-[#d9531e] mr-0.5" />
                          {dish.spiceLevel}
                        </span>
                      )}

                      <span className="text-[10px] text-zinc-500 ml-auto flex items-center gap-0.5 font-mono">
                        <Clock className="w-2.5 h-2.5" /> {dish.prepTimeMinutes || 15}m
                      </span>
                    </div>

                    <h3 className="font-medium text-sm text-zinc-100 leading-tight">
                      {dish.name}
                    </h3>
                    <p className="text-xs text-zinc-400 mt-0.5 line-clamp-2 leading-relaxed">
                      {dish.description}
                    </p>

                    {/* Allergy Trigger Banner */}
                    {triggersAllergy && (
                      <div className="mt-1 flex items-center gap-1 text-[10px] font-medium text-amber-400 bg-amber-950/30 border border-amber-600/30 px-1.5 py-0.5 rounded">
                        <AlertTriangle className="w-2.5 h-2.5 flex-shrink-0" />
                        <span>Contains selected allergen</span>
                      </div>
                    )}
                  </div>

                  {/* Price & Add Button */}
                  <div className="flex items-center justify-between pt-2">
                    <span className="font-semibold text-sm text-zinc-200 font-mono">
                      ₹{dish.price}
                    </span>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedItem(dish);
                      }}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 interactive-btn shadow-sm ${
                        totalQtyInCart > 0
                          ? 'bg-emerald-950/60 text-emerald-300 border border-emerald-600/50'
                          : 'bg-[#18181c] text-zinc-200 border border-[#2e2e36] hover:bg-[#232328] hover:border-zinc-600'
                      }`}
                    >
                      {totalQtyInCart > 0 ? (
                        <>
                          <Check className="w-3 h-3" />
                          <span>{totalQtyInCart} in Cart</span>
                        </>
                      ) : (
                        <>
                          <Plus className="w-3 h-3" />
                          <span>Add</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Item Customization Modal */}
      <ItemDetailsModal
        item={selectedItem}
        isOpen={!!selectedItem}
        onClose={() => setSelectedItem(null)}
      />
    </div>
  );
}
