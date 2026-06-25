'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { useCartStore } from '../../store/cartStore';
import { useAuthStore } from '../../store/authStore';
import { apiFetch } from '../../utils/api';
import { 
  ShoppingBag, 
  Trash2, 
  Plus, 
  Minus, 
  ShieldCheck, 
  MapPin, 
  CreditCard,
  ChevronLeft,
  Truck
} from 'lucide-react';
import confetti from 'canvas-confetti';

export default function CartPage() {
  const router = useRouter();
  const cartStore = useCartStore();
  const { user, token } = useAuthStore();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  const totalItems = cartStore.getTotalItems();
  const subtotal = cartStore.getTotalPrice();
  const deliveryFee = subtotal > 300 || subtotal === 0 ? 0 : 30;
  const platformFee = subtotal > 0 ? 10 : 0;
  const gst = Math.round(subtotal * 0.05); // 5% GST
  const grandTotal = subtotal + deliveryFee + platformFee + gst;

  const handlePlaceOrder = async () => {
    if (!token) {
      router.push('/login?redirect=/cart');
      return;
    }

    if (user.role !== 'user') {
      setError('Only customers can place orders. Admin and Owners cannot buy.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const orderItems = cartStore.items.map((i) => ({
        foodItemId: i.foodItemId,
        quantity: i.quantity,
      }));

      const res = await apiFetch('/order', {
        method: 'POST',
        body: JSON.stringify({
          restaurantId: cartStore.restaurantId,
          items: orderItems,
        }),
      });

      if (res.ok) {
        // Trigger celebratory confetti
        confetti({
          particleCount: 150,
          spread: 80,
          origin: { y: 0.6 },
        });

        // Clear cart
        cartStore.clearCart();
        
        // Wait 1.5s for user to appreciate confetti, then redirect
        setTimeout(() => {
          router.push('/orders');
        }, 1500);
      } else {
        const data = await res.json();
        setError(data.message || 'Failed to place order. Please try again.');
      }
    } catch (err) {
      console.error(err);
      setError('A network error occurred. Please check your connection.');
    } finally {
      setLoading(false);
    }
  };

  if (totalItems === 0) {
    return (
      <div className="max-w-md mx-auto px-4 py-16 text-center space-y-6">
        <div className="w-20 h-20 bg-zinc-950 border border-zinc-900 text-zinc-500 rounded-full flex items-center justify-center mx-auto text-3xl">
          🛒
        </div>
        <div className="space-y-2">
          <h2 className="text-base font-bold text-white uppercase tracking-wider">Your Cart is Empty</h2>
          <p className="text-zinc-400 text-xs leading-relaxed">
            Good food is always cooking! Go ahead, browse restaurants and add some delicious meals to your cart.
          </p>
        </div>
        <Link 
          href="/" 
          className="inline-flex items-center space-x-2 bg-zinc-100 text-zinc-950 text-xs font-bold uppercase tracking-wider px-5 py-2.5 rounded-lg hover:bg-zinc-200 transition-colors shadow-sm"
        >
          <ChevronLeft className="h-4 w-4" />
          <span>Browse Kitchens</span>
        </Link>
      </div>
    );
  }

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6"
    >
      
      {/* Back link */}
      <div>
        <Link 
          href={`/restaurant/${cartStore.restaurantId}`}
          className="inline-flex items-center text-[10px] font-bold uppercase tracking-widest text-zinc-400 hover:text-white space-x-1.5 transition-colors"
        >
          <ChevronLeft className="h-4 w-4" />
          <span>Back to {cartStore.restaurantName}</span>
        </Link>
      </div>

      <h1 className="text-xl sm:text-2xl font-black text-white uppercase tracking-tight">Checkout</h1>

      {error && (
        <div className="bg-red-950/20 border border-red-900/30 text-red-400 p-4 rounded-xl text-xs font-semibold">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left column - items list, address & payment */}
        <div className="lg:col-span-2 space-y-5">
          
          {/* Cart items list */}
          <div className="bg-zinc-950 border border-zinc-900 rounded-xl p-5 space-y-4">
            <h2 className="text-xs font-black text-zinc-400 uppercase tracking-widest flex items-center space-x-2">
              <ShoppingBag className="h-4 w-4 text-orange-500" />
              <span>Items from {cartStore.restaurantName}</span>
            </h2>
            <div className="h-[1px] bg-zinc-900"></div>

            <div className="divide-y divide-zinc-900">
              {cartStore.items.map((item) => (
                <div key={item.foodItemId} className="py-3.5 flex items-center justify-between gap-4">
                  {/* Left Detail */}
                  <div className="flex items-center space-x-3 flex-grow truncate">
                    <div className="w-10 h-10 rounded-lg bg-zinc-900 overflow-hidden flex-shrink-0 border border-zinc-800">
                      <img src={item.imageUrl} alt={item.name} className="w-full h-full object-cover" />
                    </div>
                    <div className="truncate">
                      <h4 className="font-bold text-white text-xs truncate leading-snug">{item.name}</h4>
                      <p className="text-[10px] text-orange-500 font-bold mt-0.5">₹{item.price}</p>
                    </div>
                  </div>

                  {/* Quantity Controls */}
                  <div className="flex items-center space-x-2.5 bg-zinc-900 border border-zinc-850 px-2 py-1 rounded-lg">
                    <button
                      onClick={() => cartStore.updateQuantity(item.foodItemId, item.quantity - 1)}
                      className="p-0.5 text-zinc-450 hover:text-white rounded transition-colors"
                    >
                      <Minus className="h-2.5 w-2.5" />
                    </button>
                    <span className="text-[10px] font-bold text-white w-4 text-center">{item.quantity}</span>
                    <button
                      onClick={() => cartStore.updateQuantity(item.foodItemId, item.quantity + 1)}
                      className="p-0.5 text-zinc-450 hover:text-white rounded transition-colors"
                    >
                      <Plus className="h-2.5 w-2.5" />
                    </button>
                  </div>

                  {/* Price Subtotal & delete */}
                  <div className="text-right flex items-center space-x-3.5 pl-2">
                    <span className="text-xs font-black text-white min-w-[45px]">
                      ₹{item.price * item.quantity}
                    </span>
                    <button
                      onClick={() => cartStore.removeFromCart(item.foodItemId)}
                      className="p-1.5 text-zinc-550 hover:text-red-400 rounded transition-colors"
                      title="Remove item"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Delivery Details Card */}
          <div className="bg-zinc-950 border border-zinc-900 rounded-xl p-5 space-y-4">
            <h2 className="text-xs font-black text-zinc-400 uppercase tracking-widest flex items-center space-x-2">
              <MapPin className="h-4 w-4 text-orange-500" />
              <span>Delivery Details</span>
            </h2>
            <div className="h-[1px] bg-zinc-900"></div>
            
            <div className="bg-zinc-900/50 border border-zinc-850 p-4 rounded-xl flex items-start space-x-3">
              <Truck className="h-4 w-4 text-zinc-400 mt-0.5 flex-shrink-0" />
              <div>
                <p className="text-xs font-bold text-white leading-none">{user ? user.name : 'Guest User'}</p>
                <p className="text-[11px] text-zinc-450 mt-1.5 leading-relaxed">
                  Flat 402, Signature Plaza, Salt Lake Sector V, Kolkata, WB - 700091
                </p>
                <span className="inline-block bg-zinc-800 border border-zinc-700 text-[9px] uppercase font-bold tracking-widest px-2 py-0.5 rounded text-zinc-350 mt-2">
                  Home / Office Address
                </span>
              </div>
            </div>
          </div>

          {/* Mock Payment */}
          <div className="bg-zinc-950 border border-zinc-900 rounded-xl p-5 space-y-4">
            <h2 className="text-xs font-black text-zinc-400 uppercase tracking-widest flex items-center space-x-2">
              <CreditCard className="h-4 w-4 text-orange-500" />
              <span>Payment Option</span>
            </h2>
            <div className="h-[1px] bg-zinc-900"></div>
            
            <div className="border border-zinc-900 bg-zinc-900/40 p-4 rounded-xl flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 rounded bg-zinc-800 flex items-center justify-center text-sm">
                  💵
                </div>
                <div>
                  <p className="text-xs font-bold text-white">Cash on Delivery (COD)</p>
                  <p className="text-[10px] text-zinc-400 mt-0.5">Scan QR code or pay cash to deliverer</p>
                </div>
              </div>
              <input type="radio" defaultChecked className="accent-orange-500 h-4 w-4" />
            </div>
          </div>

        </div>

        {/* Right Column - Invoice summary */}
        <div className="bg-zinc-950 border border-zinc-900 rounded-xl p-5 h-fit space-y-5 self-start shadow-md">
          <h2 className="text-xs font-black text-zinc-400 uppercase tracking-widest">Bill Details</h2>
          <div className="h-[1px] bg-zinc-900"></div>

          <div className="space-y-3 text-[11px] text-zinc-450 font-bold">
            <div className="flex justify-between">
              <span>Item Total</span>
              <span className="text-white">₹{subtotal}</span>
            </div>
            <div className="flex justify-between">
              <span>Delivery Fee</span>
              <span className="text-white">{deliveryFee === 0 ? 'FREE' : `₹${deliveryFee}`}</span>
            </div>
            <div className="flex justify-between">
              <span>Platform Fee</span>
              <span className="text-white">₹{platformFee}</span>
            </div>
            <div className="flex justify-between">
              <span>GST & Restaurant Taxes (5%)</span>
              <span className="text-white">₹{gst}</span>
            </div>
          </div>

          <div className="h-[1px] bg-zinc-900"></div>

          <div className="flex justify-between items-center py-0.5">
            <span className="text-xs font-black text-white uppercase tracking-wider">TO PAY</span>
            <span className="text-lg font-black text-orange-500">₹{grandTotal}</span>
          </div>

          <div className="bg-zinc-900 border border-zinc-850 p-3 rounded-lg flex items-center space-x-2 text-[9px] text-zinc-400 leading-normal">
            <ShieldCheck className="h-5 w-5 text-green-500 flex-shrink-0" />
            <span>Secure checkout and hygiene guidelines verified. Pay safely at your door.</span>
          </div>

          <button
            onClick={handlePlaceOrder}
            disabled={loading}
            className={`w-full py-3 bg-zinc-100 hover:bg-zinc-200 text-zinc-950 rounded-lg text-xs font-bold uppercase tracking-wider transition-colors flex items-center justify-center space-x-2 ${
              loading ? 'opacity-50 cursor-not-allowed' : ''
            }`}
          >
            {loading ? (
              <span>Placing Order...</span>
            ) : token ? (
              <span>Place Order (₹{grandTotal})</span>
            ) : (
              <span>Login to Place Order</span>
            )}
          </button>
        </div>

      </div>

    </motion.div>
  );
}
