import React, { useState, useEffect, useMemo } from 'react';
import { X, Flame, Clock, AlertTriangle, Plus, Minus, Check } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';

export default function ItemDetailsModal({ item, isOpen, onClose }) {
  const { addToCart } = useCart();
  const { addToast } = useToast();

  const [quantity, setQuantity] = useState(1);
  const [selectedCustomizations, setSelectedCustomizations] = useState([]);
  const [selectedAddons, setSelectedAddons] = useState([]);
  const [specialInstructions, setSpecialInstructions] = useState('');

  useEffect(() => {
    if (item) {
      setQuantity(1);
      setSpecialInstructions('');
      setSelectedAddons([]);

      // Initialize default customizations
      if (item.customizations && item.customizations.length > 0) {
        const groups = {};
        item.customizations.forEach(c => {
          if (!groups[c.groupName] || c.isDefault) {
            groups[c.groupName] = c;
          }
        });
        setSelectedCustomizations(Object.values(groups));
      } else {
        setSelectedCustomizations([]);
      }
    }
  }, [item]);

  const customizationGroups = useMemo(() => {
    if (!item?.customizations) return {};
    return item.customizations.reduce((acc, c) => {
      acc[c.groupName] = acc[c.groupName] || [];
      acc[c.groupName].push(c);
      return acc;
    }, {});
  }, [item]);

  const unitPrice = useMemo(() => {
    if (!item) return 0;
    let base = parseFloat(item.price);
    selectedCustomizations.forEach(c => {
      if (c.priceAdjustment) base += parseFloat(c.priceAdjustment);
    });
    return base;
  }, [item, selectedCustomizations]);

  const addonsTotal = useMemo(() => {
    return selectedAddons.reduce((sum, a) => sum + parseFloat(a.price || 0), 0);
  }, [selectedAddons]);

  const totalPrice = useMemo(() => {
    return (unitPrice + addonsTotal) * quantity;
  }, [unitPrice, addonsTotal, quantity]);

  if (!isOpen || !item) return null;

  const handleCustomizationSelect = (groupName, option) => {
    setSelectedCustomizations(prev => {
      const filtered = prev.filter(c => c.groupName !== groupName);
      return [...filtered, option];
    });
  };

  const handleAddonToggle = (addon) => {
    setSelectedAddons(prev => {
      const exists = prev.some(a => a.id === addon.id);
      if (exists) {
        return prev.filter(a => a.id !== addon.id);
      } else {
        return [...prev, addon];
      }
    });
  };

  const handleAddToCart = () => {
    addToCart(item, selectedCustomizations, selectedAddons, specialInstructions, quantity);
    addToast({
      title: 'Added to cart',
      message: `${quantity}x ${item.name} added to your table order.`,
      type: 'success'
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/75 backdrop-blur-sm animate-fade-in">
      <div className="w-full sm:max-w-lg max-h-[90vh] flex flex-col bg-[#141417] border border-[#222228] rounded-t-2xl sm:rounded-2xl overflow-hidden shadow-overlay animate-scale-in">
        {/* Item Image Header */}
        <div className="relative h-52 sm:h-56 w-full bg-[#1a1a20] flex-shrink-0">
          <img
            src={item.imageUrl || 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=600&q=80'}
            alt={item.name}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#141417] via-transparent to-black/30" />

          {/* Close Button */}
          <button
            onClick={onClose}
            className="absolute top-3 right-3 w-8 h-8 rounded-full bg-black/60 text-zinc-300 flex items-center justify-center hover:bg-black/80 hover:text-white transition"
          >
            <X className="w-4 h-4" />
          </button>

          {/* Badges on Image */}
          <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <span
                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-medium border ${
                  item.isVeg
                    ? 'bg-emerald-950/70 border-emerald-600/50 text-emerald-300'
                    : 'bg-rose-950/70 border-rose-600/50 text-rose-300'
                }`}
              >
                <span className={`w-1.5 h-1.5 rounded-full ${item.isVeg ? 'bg-emerald-400' : 'bg-rose-400'}`} />
                {item.isVeg ? 'Veg' : 'Non-veg'}
              </span>

              {item.isBestseller && (
                <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-mono font-medium bg-[#1f1f26] text-amber-400 border border-amber-500/30">
                  Popular
                </span>
              )}
            </div>

            <div className="flex items-center gap-1 text-[11px] font-mono text-zinc-300 bg-black/60 px-2 py-0.5 rounded border border-white/10">
              <Clock className="w-3 h-3 text-zinc-400" />
              <span>{item.prepTimeMinutes || 15}m</span>
            </div>
          </div>
        </div>

        {/* Scrollable Content Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-5">
          {/* Title */}
          <div>
            <h2 className="text-lg font-semibold text-zinc-100 leading-tight">{item.name}</h2>
            <p className="text-xs text-zinc-400 mt-1 leading-relaxed">{item.description}</p>
          </div>

          {/* Allergen Warning Banner */}
          {item.allergens && item.allergens.length > 0 && (
            <div className="p-3 rounded-lg bg-amber-950/20 border border-amber-600/30 text-amber-200">
              <div className="flex items-center gap-1.5 mb-1">
                <AlertTriangle className="w-3.5 h-3.5 text-amber-400 flex-shrink-0" />
                <span className="text-[11px] font-medium uppercase tracking-wider text-amber-400">Allergen Notice</span>
              </div>
              <div className="flex flex-wrap gap-1 mt-1">
                {item.allergens.map(a => (
                  <span key={a.id || a.name} className="px-2 py-0.5 rounded bg-amber-900/30 border border-amber-500/30 text-[10px] text-amber-300 font-medium">
                    {a.name}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Ingredients list */}
          {item.ingredients && item.ingredients.length > 0 && (
            <div>
              <h4 className="text-[11px] font-medium uppercase tracking-wider text-zinc-400 mb-1.5">Ingredients</h4>
              <div className="flex flex-wrap gap-1">
                {item.ingredients.map(ing => (
                  <span key={ing.id || ing.ingredientName} className="px-2 py-0.5 rounded bg-[#18181c] border border-[#27272f] text-[11px] text-zinc-300">
                    {ing.ingredientName}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Customizations */}
          {Object.entries(customizationGroups).map(([groupName, options]) => (
            <div key={groupName} className="space-y-1.5">
              <div className="flex items-center justify-between">
                <h4 className="text-[11px] font-medium uppercase tracking-wider text-zinc-400">{groupName}</h4>
                <span className="text-[10px] text-zinc-500">Choose one</span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {options.map(opt => {
                  const isSelected = selectedCustomizations.some(c => c.id === opt.id || (c.groupName === opt.groupName && c.optionName === opt.optionName));
                  return (
                    <button
                      key={opt.id || opt.optionName}
                      type="button"
                      onClick={() => handleCustomizationSelect(groupName, opt)}
                      className={`p-2.5 rounded-lg border text-left text-xs interactive-chip ${
                        isSelected
                          ? 'bg-[#1e1e24] border-zinc-400 text-zinc-100 font-medium'
                          : 'bg-[#151518] border-[#232328] text-zinc-400 hover:text-zinc-200 hover:border-zinc-700'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span>{opt.optionName}</span>
                        {isSelected && <Check className="w-3 h-3 text-zinc-200" />}
                      </div>
                      {parseFloat(opt.priceAdjustment || 0) > 0 && (
                        <span className="text-[10px] text-zinc-400 mt-0.5 block font-mono">
                          +₹{opt.priceAdjustment}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}

          {/* Add-ons */}
          {item.addons && item.addons.length > 0 && (
            <div className="space-y-1.5">
              <h4 className="text-[11px] font-medium uppercase tracking-wider text-zinc-400">Add-ons</h4>
              <div className="space-y-1.5">
                {item.addons.map(addon => {
                  const isChecked = selectedAddons.some(a => a.id === addon.id);
                  return (
                    <div
                      key={addon.id}
                      onClick={() => handleAddonToggle(addon)}
                      className={`flex items-center justify-between p-2.5 rounded-lg border cursor-pointer interactive-chip ${
                        isChecked
                          ? 'bg-[#1a1a20] border-zinc-500 text-zinc-100'
                          : 'bg-[#151518] border-[#232328] text-zinc-400 hover:text-zinc-200 hover:border-zinc-700'
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <div className={`w-4 h-4 rounded border flex items-center justify-center transition ${
                          isChecked ? 'bg-zinc-200 border-zinc-200 text-zinc-900' : 'border-[#33333c] bg-[#1a1a20]'
                        }`}>
                          {isChecked && <Check className="w-3 h-3" />}
                        </div>
                        <span className="text-xs font-medium">{addon.name}</span>
                      </div>
                      <span className="text-xs text-zinc-300 font-mono">
                        +₹{addon.price}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Special Instructions */}
          <div>
            <label className="block text-[11px] font-medium uppercase tracking-wider text-zinc-400 mb-1">
              Kitchen Notes (Optional)
            </label>
            <input
              type="text"
              placeholder="e.g. Less spicy, gravy on the side..."
              value={specialInstructions}
              onChange={(e) => setSpecialInstructions(e.target.value)}
              className="w-full px-3 py-2 bg-[#121215] border border-[#232328] focus:border-zinc-500 rounded-lg text-xs text-zinc-200 placeholder-zinc-500 focus:outline-none transition"
            />
          </div>
        </div>

        {/* Footer with Quantity & Add to Cart */}
        <div className="p-3.5 border-t border-[#1e1e24] bg-[#121215] flex items-center justify-between gap-3 flex-shrink-0">
          {/* Quantity Selector */}
          <div className="flex items-center bg-[#18181c] border border-[#27272f] rounded-lg p-0.5 shadow-sm">
            <button
              onClick={() => setQuantity(Math.max(1, quantity - 1))}
              className="w-8 h-8 rounded-md hover:bg-[#25252c] text-zinc-300 flex items-center justify-center interactive-btn"
            >
              <Minus className="w-3.5 h-3.5" />
            </button>
            <span className="w-7 text-center font-mono font-medium text-zinc-200 text-xs">{quantity}</span>
            <button
              onClick={() => setQuantity(quantity + 1)}
              className="w-8 h-8 rounded-md hover:bg-[#25252c] text-zinc-300 flex items-center justify-center interactive-btn"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Submit Button */}
          <button
            onClick={handleAddToCart}
            className="flex-1 py-2.5 px-4 rounded-lg bg-[#d9531e] hover:bg-[#c24413] text-white font-medium text-xs flex items-center justify-center interactive-btn shadow-sm"
          >
            <span>Add to table order</span>
          </button>
        </div>
      </div>
    </div>
  );
}
