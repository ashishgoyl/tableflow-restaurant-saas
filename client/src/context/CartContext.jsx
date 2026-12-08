import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';

const CartContext = createContext(null);

export const CartProvider = ({ children }) => {
  const [restaurantSlug, setRestaurantSlug] = useState('zaika');
  const [tableNumber, setTableNumber] = useState('T05');
  const [cartItems, setCartItems] = useState(() => {
    try {
      const saved = localStorage.getItem('tableflow_cart');
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      return [];
    }
  });

  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [taxRate, setTaxRate] = useState(5.0); // 5% GST
  const [serviceChargeRate, setServiceChargeRate] = useState(2.5); // 2.5%
  const [customerName, setCustomerName] = useState(() => localStorage.getItem('tableflow_customer_name') || '');
  const [customerPhone, setCustomerPhone] = useState(() => localStorage.getItem('tableflow_customer_phone') || '');

  // Save to localStorage
  useEffect(() => {
    localStorage.setItem('tableflow_cart', JSON.stringify(cartItems));
  }, [cartItems]);

  useEffect(() => {
    localStorage.setItem('tableflow_customer_name', customerName);
  }, [customerName]);

  useEffect(() => {
    localStorage.setItem('tableflow_customer_phone', customerPhone);
  }, [customerPhone]);

  const addToCart = (item, selectedCustomizations = [], selectedAddons = [], specialInstructions = '', quantity = 1) => {
    // Generate unique signature based on customizations and addons
    const custKey = selectedCustomizations.map(c => `${c.groupName}:${c.optionName}`).sort().join('|');
    const addonKey = selectedAddons.map(a => a.id).sort().join('|');
    const cartItemId = `${item.id}_${custKey}_${addonKey}_${specialInstructions.trim()}`;

    let unitPrice = parseFloat(item.price);
    selectedCustomizations.forEach(c => {
      if (c.priceAdjustment) unitPrice += parseFloat(c.priceAdjustment);
    });

    let addonsTotal = 0;
    selectedAddons.forEach(a => {
      addonsTotal += parseFloat(a.price || 0);
    });

    const itemTotal = (unitPrice + addonsTotal) * quantity;

    setCartItems(prev => {
      const existingIndex = prev.findIndex(ci => ci.cartItemId === cartItemId);
      if (existingIndex > -1) {
        const updated = [...prev];
        const newQty = updated[existingIndex].quantity + quantity;
        updated[existingIndex] = {
          ...updated[existingIndex],
          quantity: newQty,
          totalPrice: (unitPrice + addonsTotal) * newQty
        };
        return updated;
      } else {
        return [
          ...prev,
          {
            cartItemId,
            id: item.id,
            name: item.name,
            imageUrl: item.imageUrl,
            isVeg: item.isVeg,
            spiceLevel: item.spiceLevel,
            unitPrice,
            addonsTotal,
            totalPrice: itemTotal,
            quantity,
            selectedCustomizations,
            selectedAddons,
            specialInstructions
          }
        ];
      }
    });
  };

  const updateQuantity = (cartItemId, delta) => {
    setCartItems(prev => {
      return prev
        .map(ci => {
          if (ci.cartItemId === cartItemId) {
            const newQty = ci.quantity + delta;
            if (newQty <= 0) return null;
            const singleItemCost = (ci.unitPrice + ci.addonsTotal);
            return {
              ...ci,
              quantity: newQty,
              totalPrice: singleItemCost * newQty
            };
          }
          return ci;
        })
        .filter(Boolean);
    });
  };

  const removeFromCart = (cartItemId) => {
    setCartItems(prev => prev.filter(ci => ci.cartItemId !== cartItemId));
  };

  const clearCart = () => {
    setCartItems([]);
    setAppliedCoupon(null);
    localStorage.removeItem('tableflow_cart');
  };

  const applyCoupon = (couponData) => {
    setAppliedCoupon(couponData);
  };

  const removeCoupon = () => {
    setAppliedCoupon(null);
  };

  // Financial calculations
  const subtotal = useMemo(() => {
    return cartItems.reduce((sum, item) => sum + item.totalPrice, 0);
  }, [cartItems]);

  const discountAmount = useMemo(() => {
    if (!appliedCoupon || subtotal <= 0) return 0;
    const minAmt = parseFloat(appliedCoupon.minOrderAmount || 0);
    if (subtotal < minAmt) return 0;

    let d = 0;
    if (appliedCoupon.discountType === 'percentage') {
      d = (subtotal * parseFloat(appliedCoupon.discountValue || 0)) / 100;
      if (appliedCoupon.maxDiscountAmount && d > parseFloat(appliedCoupon.maxDiscountAmount)) {
        d = parseFloat(appliedCoupon.maxDiscountAmount);
      }
    } else {
      d = parseFloat(appliedCoupon.discountValue || 0);
    }
    return Math.round(Math.min(d, subtotal) * 100) / 100;
  }, [subtotal, appliedCoupon]);

  const taxableAmount = Math.max(0, subtotal - discountAmount);
  const taxAmount = useMemo(() => Math.round(((taxableAmount * taxRate) / 100) * 100) / 100, [taxableAmount, taxRate]);
  const serviceChargeAmount = useMemo(() => Math.round(((taxableAmount * serviceChargeRate) / 100) * 100) / 100, [taxableAmount, serviceChargeRate]);
  const grandTotal = useMemo(() => Math.round((taxableAmount + taxAmount + serviceChargeAmount) * 100) / 100, [taxableAmount, taxAmount, serviceChargeAmount]);
  const itemCount = useMemo(() => cartItems.reduce((sum, item) => sum + item.quantity, 0), [cartItems]);

  return (
    <CartContext.Provider
      value={{
        restaurantSlug,
        setRestaurantSlug,
        tableNumber,
        setTableNumber,
        cartItems,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        appliedCoupon,
        applyCoupon,
        removeCoupon,
        subtotal,
        discountAmount,
        taxRate,
        setTaxRate,
        taxAmount,
        serviceChargeRate,
        setServiceChargeRate,
        serviceChargeAmount,
        grandTotal,
        itemCount,
        customerName,
        setCustomerName,
        customerPhone,
        setCustomerPhone
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within CartProvider');
  }
  return context;
};
