'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { apiFetch } from '../utils/api';
import { 
  Search, 
  Star, 
  Clock, 
  MapPin, 
  SlidersHorizontal,
  ChevronRight,
  Sparkles,
  Utensils
} from 'lucide-react';

const CATEGORY_IMAGES = {
  Pizza: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=150&auto=format&fit=crop&q=60',
  Burger: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=150&auto=format&fit=crop&q=60',
  Chinese: 'https://images.unsplash.com/photo-1585032226651-759b368d7246?w=150&auto=format&fit=crop&q=60',
  Indian: 'https://images.unsplash.com/photo-1585938338392-50a59970d8ee?w=150&auto=format&fit=crop&q=60',
  Desserts: 'https://images.unsplash.com/photo-1551024601-bec78aea704b?w=150&auto=format&fit=crop&q=60',
  Beverages: 'https://images.unsplash.com/photo-1544025162-d76694265947?w=150&auto=format&fit=crop&q=60',
  default: 'https://images.unsplash.com/photo-1498837167922-ddd27525d352?w=150&auto=format&fit=crop&q=60'
};

export default function Home() {
  const [restaurants, setRestaurants] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Search & Filter state
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [minRating, setMinRating] = useState('');
  const [maxDeliveryTime, setMaxDeliveryTime] = useState('');

  // Fetch restaurants
  const fetchRestaurants = async () => {
    setLoading(true);
    try {
      let queryParams = [];
      if (search) queryParams.push(`search=${encodeURIComponent(search)}`);
      if (selectedCategory) queryParams.push(`category=${encodeURIComponent(selectedCategory)}`);
      if (minRating) queryParams.push(`rating=${minRating}`);
      if (maxDeliveryTime) queryParams.push(`deliveryTime=${maxDeliveryTime}`);

      const queryString = queryParams.length > 0 ? `?${queryParams.join('&')}` : '';
      const res = await apiFetch(`/restaurants${queryString}`);
      if (res.ok) {
        const data = await res.json();
        setRestaurants(data);
      }
    } catch (error) {
      console.error('Error fetching restaurants:', error);
    } finally {
      setLoading(false);
    }
  };

  // Fetch categories
  const fetchCategories = async () => {
    try {
      const res = await apiFetch('/categories');
      if (res.ok) {
        const data = await res.json();
        setCategories(data);
      }
    } catch (error) {
      console.error('Error fetching categories:', error);
    }
  };

  // Trigger fetch when filters change
  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      fetchRestaurants();
    }, 300);

    return () => clearTimeout(delayDebounceFn);
  }, [search, selectedCategory, minRating, maxDeliveryTime]);

  // Initial load
  useEffect(() => {
    fetchCategories();
  }, []);

  const handleClearFilters = () => {
    setSearch('');
    setSelectedCategory('');
    setMinRating('');
    setMaxDeliveryTime('');
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.05
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 15 },
    show: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 300, damping: 24 } }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
      
      {/* Vercel-Style Typography Hero Section */}
      <div className="relative rounded-2xl overflow-hidden bg-zinc-950 border border-zinc-900 shadow-xl p-8 sm:p-12 md:p-16 flex flex-col md:flex-row justify-between items-center gap-8">
        <div className="absolute top-0 right-0 w-80 h-80 bg-orange-500/5 rounded-full blur-[80px] pointer-events-none"></div>
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-zinc-800/10 rounded-full blur-[80px] pointer-events-none"></div>
        
        <div className="space-y-6 max-w-xl text-center md:text-left z-10">
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tight text-white leading-none">
            Food Delivery <br className="hidden sm:inline" />
            <span className="bg-gradient-to-r from-orange-500 to-amber-400 bg-clip-text text-transparent">Reimagined.</span>
          </h1>
          <p className="text-zinc-400 text-xs sm:text-sm leading-relaxed max-w-lg">
            Order gourmet dishes and fresh meals from top-rated local kitchens, delivered straight to your door with real-time tracking.
          </p>

          {/* Minimalist Search Bar */}
          <div className="relative max-w-md mx-auto md:mx-0">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-500" />
            <input
              type="text"
              placeholder="Search restaurants or cuisines..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-zinc-100 placeholder-zinc-550 focus:outline-none focus:ring-1 focus:ring-orange-500 focus:border-orange-500 transition-all text-xs"
            />
          </div>
        </div>

        {/* Minimal Hero Visual */}
        <div className="relative w-full max-w-[280px] md:max-w-[340px] aspect-square rounded-xl overflow-hidden shadow-2xl z-10 border border-zinc-900">
          <img 
            src="https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=600&auto=format&fit=crop&q=80" 
            alt="Delicious Dish Spread" 
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/10 to-transparent"></div>
          <div className="absolute bottom-3 left-3 right-3 bg-zinc-950/80 backdrop-blur-md px-3.5 py-2.5 rounded-lg border border-zinc-800 flex items-center justify-between">
            <div>
              <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Trending Kitchen</p>
              <p className="text-xs font-bold text-white mt-0.5">Epicurean Burger Hub</p>
            </div>
            <div className="flex items-center space-x-0.5 bg-orange-500/10 border border-orange-500/20 text-orange-500 px-2 py-0.5 rounded text-[10px] font-bold">
              <Star className="h-3 w-3 fill-orange-500 text-orange-500" />
              <span className="ml-0.5">4.9</span>
            </div>
          </div>
        </div>
      </div>

      {/* Sleek Category Filter Chips */}
      <div className="space-y-4 pt-2">
        <div className="flex items-center justify-between border-b border-zinc-900 pb-2">
          <h2 className="text-xs font-black tracking-widest text-zinc-400 uppercase flex items-center space-x-1.5">
            <Utensils className="h-3.5 w-3.5 text-orange-500" />
            <span>Select Category</span>
          </h2>
        </div>
        <div className="flex items-center space-x-2.5 overflow-x-auto pb-2 scrollbar-thin">
          {['All', ...categories.map(c => c.name), 'Pizza', 'Burger', 'Chinese', 'Indian', 'Desserts', 'Beverages']
            .filter((value, index, self) => self.indexOf(value) === index)
            .map((catName) => {
              const isSelected = selectedCategory === (catName === 'All' ? '' : catName);
              return (
                <button
                  key={catName}
                  onClick={() => setSelectedCategory(catName === 'All' ? '' : catName)}
                  className={`relative px-4 py-2 rounded-xl text-xs font-bold transition-all border ${
                    isSelected 
                      ? 'bg-zinc-100 text-zinc-950 border-zinc-100 shadow-sm' 
                      : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:border-zinc-700 hover:text-zinc-200'
                  }`}
                >
                  {catName}
                </button>
              );
            })}
        </div>
      </div>

      {/* Main Content Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 pt-2">
        
        {/* Left Side: Minimalist Filters Column */}
        <div className="bg-zinc-950 border border-zinc-900 rounded-xl p-5 h-fit space-y-6">
          <div className="flex justify-between items-center">
            <h3 className="text-xs font-black uppercase tracking-widest text-zinc-400 flex items-center space-x-2">
              <SlidersHorizontal className="h-3.5 w-3.5 text-zinc-500" />
              <span>Refine Feed</span>
            </h3>
            {(search || selectedCategory || minRating || maxDeliveryTime) && (
              <button 
                onClick={handleClearFilters}
                className="text-[10px] text-orange-500 hover:text-orange-400 font-bold uppercase tracking-wider"
              >
                Clear
              </button>
            )}
          </div>

          <div className="h-[1px] bg-zinc-900"></div>

          {/* Rating */}
          <div className="space-y-2.5">
            <h4 className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">Minimum Rating</h4>
            <div className="grid grid-cols-4 gap-1.5">
              {[3, 4, 4.2, 4.5].map((stars) => {
                const isActive = minRating === String(stars);
                return (
                  <button
                    key={stars}
                    onClick={() => setMinRating(isActive ? '' : String(stars))}
                    className={`py-1.5 rounded-lg text-xs font-bold border transition-colors flex items-center justify-center space-x-0.5 ${
                      isActive 
                        ? 'bg-orange-500/10 border-orange-500 text-orange-500' 
                        : 'bg-zinc-900 text-zinc-400 border-zinc-800 hover:border-zinc-700 hover:text-zinc-200'
                    }`}
                  >
                    <span>{stars}</span>
                    <Star className="h-2.5 w-2.5 fill-orange-500 text-orange-500" />
                  </button>
                );
              })}
            </div>
          </div>

          {/* Delivery speed */}
          <div className="space-y-2.5">
            <h4 className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">Max Delivery Time</h4>
            <div className="flex flex-col space-y-1.5">
              {[20, 30, 45, 60].map((mins) => {
                const isActive = maxDeliveryTime === String(mins);
                return (
                  <button
                    key={mins}
                    onClick={() => setMaxDeliveryTime(isActive ? '' : String(mins))}
                    className={`py-2 px-3.5 rounded-lg text-xs font-bold border text-left flex justify-between items-center transition-colors ${
                      isActive 
                        ? 'bg-orange-500/10 border-orange-500 text-orange-500' 
                        : 'bg-zinc-900 text-zinc-400 border-zinc-800 hover:border-zinc-700 hover:text-zinc-200'
                    }`}
                  >
                    <span>Under {mins} mins</span>
                    <Clock className="h-3.5 w-3.5 text-zinc-500" />
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Side: Restaurants Feed */}
        <div className="lg:col-span-3 space-y-5">
          <div className="flex justify-between items-center">
            <h2 className="text-lg font-black tracking-tight text-white uppercase">
              {selectedCategory ? `${selectedCategory} Kitchens` : 'Available Kitchens'}
              <span className="text-zinc-500 font-medium text-xs ml-1.5">({restaurants.length})</span>
            </h2>
          </div>

          {/* Loading Indicator */}
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div key={i} className="bg-zinc-950 border border-zinc-900 rounded-xl overflow-hidden h-64 animate-pulse p-4 space-y-3">
                  <div className="bg-zinc-900 w-full h-32 rounded-lg"></div>
                  <div className="bg-zinc-900 w-3/4 h-4 rounded"></div>
                  <div className="bg-zinc-900 w-1/2 h-3.5 rounded"></div>
                </div>
              ))}
            </div>
          ) : restaurants.length === 0 ? (
            /* Empty Feed State */
            <div className="bg-zinc-950 border border-zinc-900 rounded-xl p-12 text-center max-w-md mx-auto space-y-4">
              <span className="text-3xl text-zinc-500 block">🍽️</span>
              <h3 className="text-sm font-bold text-white uppercase">No Kitchens Found</h3>
              <p className="text-zinc-400 text-xs leading-relaxed">
                We couldn't find any matches. Adjust your search or clear your filter criteria.
              </p>
              <button 
                onClick={handleClearFilters}
                className="px-4 py-2 bg-orange-600 hover:bg-orange-500 text-white text-xs font-bold uppercase rounded-lg transition-colors"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            /* Restaurant Grid Feed */
            <motion.div 
              variants={containerVariants}
              initial="hidden"
              animate="show"
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5"
            >
              {restaurants.map((restaurant) => (
                <motion.div key={restaurant._id} variants={itemVariants}>
                  <Link 
                    href={`/restaurant/${restaurant._id}`}
                    className="group flex flex-col h-full bg-zinc-950 border border-zinc-900 hover:border-zinc-800 rounded-xl overflow-hidden transition-all duration-300 relative shadow-sm"
                  >
                    {/* Cover image */}
                    <div className="relative h-36 w-full bg-zinc-900 overflow-hidden">
                      <img 
                        src={restaurant.imageUrl} 
                        alt={restaurant.name} 
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-zinc-950/60 to-transparent"></div>
                      
                      {/* Delivery Speed Badge */}
                      <div className="absolute bottom-2 left-2 bg-zinc-950/90 backdrop-blur-md px-2 py-0.5 rounded border border-zinc-900 flex items-center space-x-1 text-[10px] text-zinc-300 font-bold">
                        <Clock className="h-3 w-3 text-orange-500" />
                        <span>{restaurant.deliveryTime}m</span>
                      </div>

                      {/* Rating Badge */}
                      <div className="absolute top-2 right-2 bg-zinc-950/90 backdrop-blur-md px-1.5 py-0.5 rounded border border-zinc-900 flex items-center space-x-0.5 text-[10px] text-white font-extrabold">
                        <Star className="h-2.5 w-2.5 fill-orange-500 text-orange-500" />
                        <span>{restaurant.rating}</span>
                      </div>
                    </div>

                    {/* Content Details */}
                    <div className="p-4 flex-grow flex flex-col justify-between space-y-3">
                      <div>
                        <h3 className="font-bold text-white text-sm group-hover:text-orange-500 transition-colors truncate">
                          {restaurant.name}
                        </h3>
                        <p className="text-xs text-zinc-450 line-clamp-2 leading-relaxed mt-1">
                          {restaurant.description}
                        </p>
                      </div>

                      <div className="pt-2 border-t border-zinc-900 flex items-center justify-between text-[10px] text-zinc-500 font-semibold">
                        <span className="flex items-center space-x-1 truncate max-w-[140px]">
                          <MapPin className="h-3 w-3 text-zinc-650 flex-shrink-0" />
                          <span className="truncate">{restaurant.address}</span>
                        </span>
                        <span className="text-orange-500 flex items-center">
                          <span>View Menu</span>
                          <ChevronRight className="h-3 w-3 ml-0.5 group-hover:translate-x-0.5 transition-transform" />
                        </span>
                      </div>
                    </div>
                  </Link>
                </motion.div>
              ))}
            </motion.div>
          )}
        </div>

      </div>

    </div>
  );
}
