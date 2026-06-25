'use client';

import React, { useState, useEffect, use } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { apiFetch } from '../../../utils/api';
import { useCartStore } from '../../../store/cartStore';
import { useAuthStore } from '../../../store/authStore';
import Link from 'next/link';
import { toast } from 'sonner';
import { 
  Star, 
  Clock, 
  MapPin, 
  Search, 
  Plus, 
  Minus, 
  ShoppingBag,
  Info,
  AlertTriangle,
  ChevronRight
} from 'lucide-react';

export default function RestaurantDetails({ params }) {
  const router = useRouter();
  
  // Safe resolve of route params across Next.js versions
  const resolvedParams = use(params);
  const restaurantId = resolvedParams.id;

  const [restaurant, setRestaurant] = useState(null);
  const [menu, setMenu] = useState([]);
  const [loading, setLoading] = useState(true);
  const [menuSearch, setMenuSearch] = useState('');
  const [vegOnly, setVegOnly] = useState(false);
  
  // Cart state integration
  const cartStore = useCartStore();
  const { user } = useAuthStore();

  // Clear cart prompt state
  const [showClearCartModal, setShowClearCartModal] = useState(false);
  const [pendingItemToAdd, setPendingItemToAdd] = useState(null);

  const fetchRestaurantDetails = async () => {
    try {
      const res = await apiFetch(`/restaurants/${restaurantId}`);
      if (res.ok) {
        const data = await res.json();
        setRestaurant(data.restaurant);
        setMenu(data.menu);
      }
    } catch (error) {
      console.error('Error fetching restaurant details:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRestaurantDetails();
  }, [restaurantId]);

  // Handle adding item to cart
  const handleAddToCart = (foodItem) => {
    if (!user) {
      router.push(`/login?redirect=/restaurant/${restaurantId}`);
      return;
    }

    // Only allow customer role to place items in cart
    if (user.role !== 'user') {
      toast.error('Only customers can add items to cart and place orders.');
      return;
    }

    const result = cartStore.addToCart(foodItem, restaurantId, restaurant.name);
    if (result.success) {
      toast.success(`Added ${foodItem.name} to cart`);
    } else if (result.clearRequired) {
      setPendingItemToAdd(foodItem);
      setShowClearCartModal(true);
    }
  };

  const handleConfirmClearCart = () => {
    cartStore.clearCart();
    if (pendingItemToAdd) {
      cartStore.addToCart(pendingItemToAdd, restaurantId, restaurant.name);
    }
    setShowClearCartModal(false);
    setPendingItemToAdd(null);
  };

  // Group food items by category
  const filteredMenu = menu.filter((item) => {
    const matchesSearch = item.name.toLowerCase().includes(menuSearch.toLowerCase()) ||
                          item.category.toLowerCase().includes(menuSearch.toLowerCase());
    const matchesVeg = vegOnly ? item.isVeg === true : true;
    return matchesSearch && matchesVeg;
  });

  const categories = [...new Set(filteredMenu.map((item) => item.category))];

  const getCartItemQty = (foodItemId) => {
    const item = cartStore.items.find((i) => i.foodItemId === foodItemId);
    return item ? item.quantity : 0;
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        <div className="bg-zinc-950 border border-zinc-900 rounded-xl h-48 animate-pulse"></div>
        <div className="bg-zinc-950 border border-zinc-900 rounded-xl h-96 animate-pulse p-6 space-y-4">
          <div className="bg-zinc-900 h-8 w-1/3 rounded"></div>
          <div className="bg-zinc-900 h-[1px] w-full"></div>
          <div className="bg-zinc-900 h-20 w-full rounded"></div>
        </div>
      </div>
    );
  }

  if (!restaurant) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center space-y-4">
        <span className="text-3xl block">⚠️</span>
        <h2 className="text-sm font-bold text-white uppercase">Restaurant Not Found</h2>
        <p className="text-zinc-400 text-xs">The kitchen you are trying to view does not exist or has been deleted.</p>
        <Link href="/" className="inline-block text-orange-500 hover:text-orange-400 text-xs font-bold uppercase tracking-wider">
          Return to Browse
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
      
      {/* Restaurant Header */}
      <div className="relative rounded-2xl overflow-hidden bg-zinc-950 border border-zinc-900 p-6 flex flex-col sm:flex-row gap-6 shadow-sm">
        <div className="absolute top-0 right-0 w-64 h-64 bg-orange-500/5 rounded-full blur-[60px] pointer-events-none"></div>

        {/* Banner Cover */}
        <div className="w-full sm:w-36 h-32 rounded-xl overflow-hidden bg-zinc-900 flex-shrink-0 border border-zinc-800 self-center">
          <img src={restaurant.imageUrl} alt={restaurant.name} className="w-full h-full object-cover" />
        </div>

        {/* Info */}
        <div className="flex-grow flex flex-col justify-between py-1">
          <div className="space-y-1.5">
            <h1 className="text-xl sm:text-2xl font-black text-white leading-none">{restaurant.name}</h1>
            <p className="text-zinc-400 text-xs leading-relaxed">{restaurant.description}</p>
          </div>

          <div className="flex flex-wrap gap-2 text-[10px] text-zinc-450 font-bold uppercase tracking-wider mt-4">
            <div className="flex items-center space-x-1 bg-zinc-900 px-2.5 py-1.5 rounded-lg border border-zinc-800">
              <Star className="h-3.5 w-3.5 fill-orange-500 text-orange-500" />
              <span className="text-white font-extrabold">{restaurant.rating}</span>
            </div>

            <div className="flex items-center space-x-1 bg-zinc-900 px-2.5 py-1.5 rounded-lg border border-zinc-800">
              <Clock className="h-3.5 w-3.5 text-zinc-500" />
              <span>{restaurant.deliveryTime} mins delivery</span>
            </div>

            <div className="flex items-center space-x-1 bg-zinc-900 px-2.5 py-1.5 rounded-lg border border-zinc-800">
              <MapPin className="h-3.5 w-3.5 text-zinc-550" />
              <span className="truncate max-w-[150px]">{restaurant.address}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Search and Filters Drawer */}
      <div className="flex flex-col sm:flex-row gap-3">
        {/* Search */}
        <div className="relative flex-grow">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-500" />
          <input
            type="text"
            placeholder="Search items..."
            value={menuSearch}
            onChange={(e) => setMenuSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-zinc-900 border border-zinc-800 rounded-xl text-zinc-100 placeholder-zinc-550 focus:outline-none focus:ring-1 focus:ring-orange-500 text-xs"
          />
        </div>

        {/* Veg Only custom slider toggle */}
        <button 
          onClick={() => setVegOnly(!vegOnly)}
          className="flex items-center justify-between px-3.5 py-2 bg-zinc-900 border border-zinc-800 rounded-xl hover:border-zinc-700 transition-colors"
        >
          <div className="flex items-center space-x-2.5">
            <div className={`w-8 h-4.5 rounded-full p-0.5 transition-colors duration-200 flex items-center ${vegOnly ? 'bg-green-600' : 'bg-zinc-800'}`}>
              <div className={`w-3.5 h-3.5 rounded-full bg-white shadow-sm transition-transform duration-200 ${vegOnly ? 'translate-x-3.5' : 'translate-x-0'}`}></div>
            </div>
            <span className="text-[10px] uppercase font-bold text-zinc-300">Veg Only</span>
          </div>
        </button>
      </div>

      {/* Menu Categories */}
      {filteredMenu.length === 0 ? (
        <div className="bg-zinc-950 border border-zinc-900 rounded-xl p-10 text-center text-zinc-500">
          <Info className="h-6 w-6 mx-auto mb-2 text-zinc-750" />
          <p className="text-xs">No matching items found in the menu.</p>
        </div>
      ) : (
        <div className="space-y-8">
          {categories.map((cat) => (
            <div key={cat} className="space-y-3">
              <h2 className="text-xs font-black tracking-widest text-zinc-400 uppercase border-l-2 border-orange-500 pl-2">
                {cat}
              </h2>
              
              <div className="bg-zinc-950 border border-zinc-900 rounded-xl divide-y divide-zinc-900 overflow-hidden shadow-sm">
                {filteredMenu
                  .filter((item) => item.category === cat)
                  .map((item) => {
                    const qty = getCartItemQty(item._id);
                    return (
                      <div key={item._id} className="p-4 sm:p-5 flex justify-between gap-6 hover:bg-zinc-900/30 transition-colors">
                        
                        {/* Food detail column */}
                        <div className="flex-grow space-y-1.5 self-center">
                          <div className="space-y-0.5">
                            <div className="flex items-center space-x-2">
                              {/* Veg / Non-veg indicator box */}
                              <div className={`w-3 h-3 border flex items-center justify-center p-0.5 rounded-[2px] ${item.isVeg ? 'border-green-600' : 'border-red-600'}`}>
                                <div className={`w-1 h-1 rounded-full ${item.isVeg ? 'bg-green-600' : 'bg-red-600'}`}></div>
                              </div>
                              <h3 className="font-bold text-white text-sm">{item.name}</h3>
                            </div>
                            <p className="text-xs font-black text-orange-500">₹{item.price}</p>
                          </div>
                          <p className="text-[11px] text-zinc-400 leading-relaxed max-w-lg">{item.description}</p>
                        </div>

                        {/* Image & Button column */}
                        <div className="relative w-20 h-20 sm:w-24 sm:h-24 rounded-lg overflow-hidden bg-zinc-900 border border-zinc-800 flex-shrink-0 self-center">
                          <img src={item.imageUrl} alt={item.name} className="w-full h-full object-cover" />
                          
                          {/* Controller overlay */}
                          <div className="absolute bottom-1 left-1/2 -translate-x-1/2 w-[90%]">
                            {qty > 0 ? (
                              <div className="flex justify-between items-center bg-orange-600 text-white rounded px-1 py-0.5 text-[10px] font-black shadow-md">
                                <button 
                                  onClick={() => cartStore.updateQuantity(item._id, qty - 1)}
                                  className="p-0.5 hover:bg-orange-700 rounded transition-colors"
                                >
                                  <Minus className="h-2.5 w-2.5" />
                                </button>
                                <span>{qty}</span>
                                <button 
                                  onClick={() => cartStore.updateQuantity(item._id, qty + 1)}
                                  className="p-0.5 hover:bg-orange-700 rounded transition-colors"
                                >
                                  <Plus className="h-2.5 w-2.5" />
                                </button>
                              </div>
                            ) : (
                              <button
                                onClick={() => handleAddToCart(item)}
                                className="w-full bg-zinc-950 hover:bg-orange-600 text-orange-500 hover:text-white rounded py-1 border border-orange-500/40 hover:border-orange-600 text-[10px] font-extrabold uppercase transition-all flex items-center justify-center space-x-0.5"
                              >
                                <Plus className="h-3 w-3" />
                                <span>ADD</span>
                              </button>
                            )}
                          </div>
                        </div>

                      </div>
                    );
                  })}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Floating Bottom Cart (Framer Motion Drawer) */}
      <AnimatePresence>
        {cartStore.items.length > 0 && user && user.role === 'user' && (
          <motion.div 
            initial={{ y: 80, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 80, opacity: 0 }}
            className="fixed bottom-6 left-4 right-4 sm:left-1/2 sm:-translate-x-1/2 sm:right-auto sm:w-full sm:max-w-xl bg-zinc-950/80 backdrop-blur-md text-white px-5 py-3 rounded-xl shadow-xl flex items-center justify-between border border-zinc-800 z-40"
          >
            <div className="flex items-center space-x-3.5">
              <div className="p-2 bg-orange-500/10 border border-orange-500/20 text-orange-500 rounded-lg">
                <ShoppingBag className="h-4.5 w-4.5" />
              </div>
              <div>
                <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">{cartStore.getTotalItems()} items added</p>
                <p className="text-xs font-black text-white mt-0.5">₹{cartStore.getTotalPrice()} | From {cartStore.restaurantName}</p>
              </div>
            </div>
            <Link 
              href="/cart"
              className="flex items-center space-x-1.5 text-[10px] font-bold uppercase tracking-wider bg-orange-600 text-white px-3.5 py-2 rounded-lg hover:bg-orange-500 transition-colors"
            >
              <span>Checkout</span>
              <ChevronRight className="h-3.5 w-3.5" />
            </Link>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Clear Cart Warning Modal */}
      <AnimatePresence>
        {showClearCartModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm" 
              onClick={() => setShowClearCartModal(false)}
            ></motion.div>
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="relative bg-zinc-950 border border-zinc-900 rounded-xl p-5 max-w-sm w-full space-y-4 shadow-2xl z-10"
            >
              <div className="flex items-center space-x-2 text-orange-500">
                <AlertTriangle className="h-5 w-5" />
                <h3 className="font-extrabold text-white text-base uppercase tracking-tight">Replace Cart?</h3>
              </div>
              <p className="text-xs text-zinc-300 leading-relaxed">
                Your cart contains food items from <span className="text-orange-400 font-bold">"{cartStore.restaurantName}"</span>. 
                Would you like to clear your cart and start a new order at <span className="text-orange-400 font-bold">"{restaurant.name}"</span>?
              </p>
              <div className="flex space-x-3 pt-2">
                <button
                  onClick={() => setShowClearCartModal(false)}
                  className="flex-1 py-2 text-xs font-bold uppercase border border-zinc-800 rounded-lg text-zinc-400 hover:text-white transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleConfirmClearCart}
                  className="flex-1 py-2 text-xs font-bold uppercase bg-orange-600 hover:bg-orange-500 text-white rounded-lg transition-colors"
                >
                  Clear & Add
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
