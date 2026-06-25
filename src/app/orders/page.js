'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { useAuthStore } from '../../store/authStore';
import { useCartStore } from '../../store/cartStore';
import { apiFetch } from '../../utils/api';
import Link from 'next/link';
import { toast } from 'sonner';
import { 
  ShoppingBag, 
  Clock, 
  XCircle, 
  CheckCircle,
  Truck,
  RotateCw,
  Trash2,
  Calendar,
  Utensils
} from 'lucide-react';

const STATUS_STEPS = ['Pending', 'Preparing', 'Out for delivery', 'Delivered'];

const getStepIndex = (status) => {
  return STATUS_STEPS.indexOf(status);
};

export default function OrdersPage() {
  const router = useRouter();
  const { user, token } = useAuthStore();
  const cartStore = useCartStore();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [cancellingId, setCancellingId] = useState(null);

  const handleReorder = (order) => {
    if (cartStore.items.length > 0 && cartStore.restaurantId !== order.restaurant?._id) {
      if (!confirm(`Your cart contains items from another restaurant. Clear it and re-order from ${order.restaurant?.name}?`)) {
        return;
      }
    }

    cartStore.clearCart();

    // Repopulate cart from past order items
    order.items.forEach((item) => {
      const foodItem = {
        foodItemId: item.foodItem,
        name: item.name,
        price: item.price,
        imageUrl: item.imageUrl || 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=500&auto=format&fit=crop&q=60',
      };
      cartStore.addToCart(foodItem, order.restaurant?._id, order.restaurant?.name);
      cartStore.updateQuantity(item.foodItem, item.quantity);
    });

    toast.success(`Successfully loaded items from ${order.restaurant?.name} into your cart!`);
    router.push('/cart');
  };

  const fetchOrders = async () => {
    try {
      const res = await apiFetch('/order');
      if (res.ok) {
        const data = await res.json();
        setOrders(data);
      } else {
        setError('Failed to fetch orders.');
      }
    } catch (err) {
      console.error(err);
      setError('Error connecting to the server.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!token) {
      router.push('/login?redirect=/orders');
      return;
    }
    fetchOrders();
  }, [token]);

  const handleCancelOrder = async (orderId) => {
    if (!confirm('Are you sure you want to cancel this order?')) return;
    setCancellingId(orderId);
    try {
      const res = await apiFetch(`/order?orderId=${orderId}`, {
        method: 'DELETE',
      });
      if (res.ok) {
        toast.success('Order cancelled successfully');
        await fetchOrders();
      } else {
        const data = await res.json();
        toast.error(data.message || 'Could not cancel order.');
      }
    } catch (err) {
      console.error(err);
      toast.error('Network error while cancelling order.');
    } finally {
      setCancellingId(null);
    }
  };

  if (loading) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-8 space-y-6">
        <div className="flex justify-between items-center">
          <div className="bg-zinc-950 border border-zinc-900 w-48 h-8 rounded animate-pulse"></div>
          <div className="bg-zinc-950 border border-zinc-900 w-24 h-8 rounded animate-pulse"></div>
        </div>
        {[1, 2].map((i) => (
          <div key={i} className="bg-zinc-950 border border-zinc-900 rounded-xl h-60 animate-pulse"></div>
        ))}
      </div>
    );
  }

  if (orders.length === 0) {
    return (
      <div className="max-w-md mx-auto px-4 py-16 text-center space-y-6">
        <div className="w-20 h-20 bg-zinc-950 border border-zinc-900 text-zinc-550 rounded-full flex items-center justify-center mx-auto text-3xl">
          🍔
        </div>
        <div className="space-y-2">
          <h2 className="text-base font-bold text-white uppercase tracking-wider">No Orders Yet</h2>
          <p className="text-zinc-400 text-xs leading-relaxed">
            You haven't ordered anything yet! Browse our kitchens and place your first order.
          </p>
        </div>
        <Link 
          href="/" 
          className="inline-flex items-center space-x-2 bg-zinc-100 text-zinc-950 text-xs font-bold uppercase tracking-wider px-5 py-2.5 rounded-lg hover:bg-zinc-200 transition-colors shadow-sm"
        >
          <span>Order Food Now</span>
        </Link>
      </div>
    );
  }

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6"
    >
      
      {/* Title */}
      <div className="flex justify-between items-center">
        <h1 className="text-lg font-black tracking-widest text-zinc-400 uppercase flex items-center space-x-2">
          <ShoppingBag className="h-5 w-5 text-orange-500" />
          <span>My Orders</span>
        </h1>
        <button 
          onClick={fetchOrders}
          className="p-2 bg-zinc-900 hover:bg-zinc-850 border border-zinc-800 text-zinc-400 rounded-xl transition-colors flex items-center space-x-1.5 text-[10px] font-bold uppercase tracking-wider"
        >
          <RotateCw className="h-3.5 w-3.5" />
          <span>Refresh</span>
        </button>
      </div>

      {error && (
        <div className="bg-red-950/20 border border-red-900/30 text-red-400 p-4 rounded-xl text-xs font-semibold">
          {error}
        </div>
      )}

      {/* Orders List */}
      <div className="space-y-5">
        {orders.map((order) => {
          const stepIndex = getStepIndex(order.status);
          const isCancelled = order.status === 'Cancelled';
          
          return (
            <div 
              key={order._id} 
              className="bg-zinc-950 border border-zinc-900 rounded-xl p-5 space-y-5 shadow-sm hover:border-zinc-850 transition-colors"
            >
              {/* Header */}
              <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 border-b border-zinc-900 pb-3.5">
                <div className="space-y-1">
                  <h3 className="font-bold text-white text-sm">
                    {order.restaurant?.name || 'Deleted Kitchen'}
                  </h3>
                  <div className="flex items-center space-x-2.5 text-[10px] text-zinc-450 font-bold uppercase tracking-wider">
                    <span className="flex items-center space-x-1">
                      <Calendar className="h-3 w-3 text-zinc-650" />
                      <span>{new Date(order.createdAt).toLocaleDateString()}</span>
                    </span>
                    <span>•</span>
                    <span>ID: #{order._id.substring(18)}</span>
                  </div>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-4">
                  <div className="text-right">
                    <p className="text-[9px] text-zinc-500 font-bold uppercase tracking-wider">Paid Total</p>
                    <p className="text-sm font-black text-orange-500">₹{order.totalPrice}</p>
                  </div>
                  
                  {/* Cancel */}
                  {order.status === 'Pending' && (
                    <button
                      onClick={() => handleCancelOrder(order._id)}
                      disabled={cancellingId === order._id}
                      className="px-3 py-1.5 bg-red-950/20 hover:bg-red-900/30 text-red-400 border border-red-900/30 rounded-lg text-[10px] font-bold uppercase tracking-wider transition-colors flex items-center space-x-1"
                    >
                      <Trash2 className="h-3 w-3" />
                      <span>{cancellingId === order._id ? 'Wait...' : 'Cancel'}</span>
                    </button>
                  )}

                  {/* Re-order */}
                  {['Delivered', 'Cancelled'].includes(order.status) && (
                    <button
                      onClick={() => handleReorder(order)}
                      className="px-3 py-1.5 bg-zinc-900 hover:bg-zinc-850 border border-zinc-800 text-zinc-300 rounded-lg text-[10px] font-bold uppercase tracking-wider transition-colors flex items-center space-x-1"
                    >
                      <ShoppingBag className="h-3 w-3" />
                      <span>Re-order</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Items List */}
              <div className="space-y-2">
                <p className="text-[9px] font-black text-zinc-500 uppercase tracking-widest">Items Detail</p>
                <div className="flex flex-wrap gap-1.5">
                  {order.items.map((item, idx) => (
                    <div 
                      key={idx} 
                      className="bg-zinc-900 border border-zinc-850 px-2.5 py-1 rounded-lg text-[11px] flex items-center space-x-1.5"
                    >
                      <Utensils className="h-2.5 w-2.5 text-zinc-550" />
                      <span className="text-white font-bold">{item.quantity}x</span>
                      <span className="text-zinc-450">{item.name}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Status Stepper */}
              <div className="space-y-3 pt-1">
                <p className="text-[9px] font-black text-zinc-500 uppercase tracking-widest">Progress Tracker</p>

                {isCancelled ? (
                  <div className="bg-red-950/20 border border-red-900/30 text-red-400 p-3 rounded-lg flex items-center space-x-2 text-[11px] font-semibold">
                    <XCircle className="h-4.5 w-4.5 text-red-500 flex-shrink-0" />
                    <span>This order has been cancelled.</span>
                  </div>
                ) : (
                  <div className="relative py-4 px-2">
                    {/* Background Progress Bar */}
                    <div className="absolute top-1/2 left-4 right-4 h-0.5 bg-zinc-900 -translate-y-1/2 z-0 rounded"></div>
                    <div 
                      className="absolute top-1/2 left-4 h-0.5 bg-orange-500 -translate-y-1/2 z-0 rounded transition-all duration-700 ease-out"
                      style={{ 
                        width: `${stepIndex === 0 ? '0%' : stepIndex === 1 ? '33%' : stepIndex === 2 ? '66%' : '100%'}`
                      }}
                    ></div>

                    {/* Step Dots */}
                    <div className="relative z-10 flex justify-between">
                      {STATUS_STEPS.map((step, idx) => {
                        const isDone = idx <= stepIndex;
                        const isActive = idx === stepIndex;
                        
                        return (
                          <div key={step} className="flex flex-col items-center">
                            {/* Circle Indicator */}
                            <div className={`w-7 h-7 rounded-full flex items-center justify-center border-2 transition-all duration-300 ${
                              isDone 
                                ? 'bg-orange-600 border-orange-600 text-white shadow-sm shadow-orange-500/10 scale-105' 
                                : 'bg-zinc-950 border-zinc-900 text-zinc-600'
                            }`}>
                              {idx === 0 && <ShoppingBag className="h-3 w-3" />}
                              {idx === 1 && <Clock className="h-3 w-3" />}
                              {idx === 2 && <Truck className="h-3 w-3" />}
                              {idx === 3 && <CheckCircle className="h-3 w-3" />}
                            </div>

                            {/* Label */}
                            <span className={`text-[9px] font-black uppercase tracking-wider mt-2 transition-colors ${
                              isActive 
                                ? 'text-orange-500' 
                                : isDone 
                                  ? 'text-zinc-200' 
                                  : 'text-zinc-600'
                            }`}>
                              {step}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

            </div>
          );
        })}
      </div>

    </motion.div>
  );
}
