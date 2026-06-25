'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { useAuthStore } from '../../../store/authStore';
import { apiFetch } from '../../../utils/api';
import { toast } from 'sonner';
import { 
  ChefHat, 
  Plus, 
  Trash2, 
  Edit, 
  Check, 
  X, 
  ShoppingBag, 
  Clock, 
  Utensils, 
  Sliders,
  MapPin
} from 'lucide-react';

export default function OwnerDashboard() {
  const router = useRouter();
  const { user, token } = useAuthStore();

  const [activeTab, setActiveTab] = useState('orders'); // orders, menu, restaurant
  const [restaurant, setRestaurant] = useState(null);
  const [menu, setMenu] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Form states for Restaurant
  const [restName, setRestName] = useState('');
  const [restDesc, setRestDesc] = useState('');
  const [restAddr, setRestAddr] = useState('');
  const [restImage, setRestImage] = useState('');
  const [restTime, setRestTime] = useState(30);

  // Form states for adding/editing Menu Item
  const [showAddMenuForm, setShowAddMenuForm] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [itemName, setItemName] = useState('');
  const [itemDesc, setItemDesc] = useState('');
  const [itemPrice, setItemPrice] = useState('');
  const [itemImage, setItemImage] = useState('');
  const [itemCategory, setItemCategory] = useState('');
  const [itemAvailable, setItemAvailable] = useState(true);
  const [itemVeg, setItemVeg] = useState(true);

  const [uploadingRestImage, setUploadingRestImage] = useState(false);
  const [uploadingItemImage, setUploadingItemImage] = useState(false);
  const [deletingItemId, setDeletingItemId] = useState(null); // track which item is in confirm-delete state

  const loadOwnerData = async () => {
    setLoading(true);
    try {
      // 1. Fetch restaurants (then find which one is ours)
      const resRest = await apiFetch('/restaurants');
      if (resRest.ok) {
        const restaurantsList = await resRest.json();
        const myRest = restaurantsList.find(r => {
          const ownerId = r.owner?._id?.toString() || r.owner?.toString();
          return ownerId === user?.id?.toString();
        });
        if (myRest) {
          setRestaurant(myRest);
          setRestName(myRest.name);
          setRestDesc(myRest.description);
          setRestAddr(myRest.address);
          setRestImage(myRest.imageUrl);
          setRestTime(myRest.deliveryTime);

          // 2. Fetch menu for this restaurant
          const resMenu = await apiFetch(`/restaurants/${myRest._id}`);
          if (resMenu.ok) {
            const menuData = await resMenu.json();
            setMenu(menuData.menu || []);
          }
        }
      }

      // 3. Fetch Orders
      const resOrders = await apiFetch('/order');
      if (resOrders.ok) {
        const ordersData = await resOrders.json();
        setOrders(ordersData);
      }
    } catch (err) {
      console.error(err);
      setError('Failed to load dashboard data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!token || user?.role !== 'owner') {
      router.push('/login?redirect=/dashboard/owner');
      return;
    }
    loadOwnerData();
  }, [token, user]);

  const handleImageUpload = async (file, type) => {
    if (!file) return;

    const formData = new FormData();
    formData.append('image', file);

    if (type === 'restaurant') {
      setUploadingRestImage(true);
    } else {
      setUploadingItemImage(true);
    }

    try {
      const res = await apiFetch('/upload', {
        method: 'POST',
        body: formData,
      });

      if (res.ok) {
        const data = await res.json();
        if (type === 'restaurant') {
          setRestImage(data.imageUrl);
          toast.success('Restaurant image uploaded successfully!');
        } else {
          setItemImage(data.imageUrl);
          toast.success('Food item image uploaded successfully!');
        }
      } else {
        const errData = await res.json().catch(() => ({}));
        toast.error(errData.message || 'Image upload failed.');
      }
    } catch (err) {
      console.error('Upload Error:', err);
      toast.error('Image upload failed due to network error.');
    } finally {
      if (type === 'restaurant') {
        setUploadingRestImage(false);
      } else {
        setUploadingItemImage(false);
      }
    }
  };

  const handleSaveRestaurant = async (e) => {
    e.preventDefault();
    if (!restName || !restDesc || !restAddr) {
      toast.warning('Please fill in name, description, and address.');
      return;
    }

    try {
      const endpoint = restaurant ? `/restaurants/${restaurant._id}` : '/restaurants';
      const method = restaurant ? 'PUT' : 'POST';

      const res = await apiFetch(endpoint, {
        method,
        body: JSON.stringify({
          name: restName,
          description: restDesc,
          address: restAddr,
          imageUrl: restImage || undefined,
          deliveryTime: restTime,
        }),
      });

      if (res.ok) {
        toast.success(restaurant ? 'Restaurant details updated!' : 'Restaurant registered successfully!');
        loadOwnerData();
      } else {
        toast.error('Failed to save restaurant details.');
      }
    } catch (err) {
      console.error(err);
      toast.error('Network error.');
    }
  };

  const handleSaveMenuItem = async (e) => {
    e.preventDefault();
    if (!itemName || !itemPrice || !itemCategory) {
      toast.warning('Please fill in name, price, and category.');
      return;
    }

    if (!restaurant?._id) {
      toast.error('No restaurant found. Please set up your restaurant profile first.');
      return;
    }

    try {
      const body = {
        name: itemName,
        description: itemDesc,
        price: parseFloat(itemPrice),
        imageUrl: itemImage || undefined,
        category: itemCategory,
        isAvailable: itemAvailable,
        isVeg: itemVeg,
        restaurantId: restaurant._id,
      };

      const endpoint = editingItem 
        ? `/food/${editingItem._id}` 
        : `/food?restaurantId=${restaurant._id}`;
      const method = editingItem ? 'PUT' : 'POST';

      console.log(`[SaveMenuItem] method=${method}, endpoint=${endpoint}, body=`, body);

      const res = await apiFetch(endpoint, {
        method,
        body: JSON.stringify(body),
      });

      if (res.ok) {
        toast.success(editingItem ? 'Menu item updated!' : 'Food item created!');
        setShowAddMenuForm(false);
        setEditingItem(null);
        setItemName('');
        setItemDesc('');
        setItemPrice('');
        setItemImage('');
        setItemCategory('');
        setItemAvailable(true);
        setItemVeg(true);
        loadOwnerData();
      } else {
        const errorData = await res.json().catch(() => ({}));
        const message = errorData.message || `Save failed (HTTP ${res.status})`;
        console.error('[SaveMenuItem failed]', res.status, message);
        toast.error(message);
      }
    } catch (err) {
      console.error('[SaveMenuItem network error]', err);
      toast.error('Network error. Please try again.');
    }
  };

  const handleEditItemClick = (item) => {
    setEditingItem(item);
    setItemName(item.name);
    setItemDesc(item.description);
    setItemPrice(item.price);
    setItemImage(item.imageUrl);
    setItemCategory(item.category);
    setItemAvailable(item.isAvailable);
    setItemVeg(item.isVeg);
    setShowAddMenuForm(true);
  };

  const handleDeleteMenuItem = async (foodItemId) => {
    // First click: show confirmation state on button
    if (deletingItemId !== foodItemId) {
      setDeletingItemId(foodItemId);
      // Auto-cancel after 3 seconds if user doesn't confirm
      setTimeout(() => setDeletingItemId(null), 3000);
      return;
    }
    // Second click (confirmed): execute delete
    setDeletingItemId(null);
    try {
      const res = await apiFetch(`/food/${foodItemId}`, {
        method: 'DELETE',
      });
      if (res.ok) {
        toast.success('Menu item deleted successfully.');
        setMenu(prev => prev.filter(item => item._id !== foodItemId));
        loadOwnerData();
      } else {
        const errorData = await res.json().catch(() => ({}));
        const message = errorData.message || `Delete failed (HTTP ${res.status})`;
        toast.error(message);
        console.error('[Delete failed]', res.status, message);
      }
    } catch (err) {
      console.error('[Delete network error]', err);
      toast.error('Network error. Please try again.');
    }
  };

  const handleUpdateOrderStatus = async (orderId, newStatus) => {
    try {
      const res = await apiFetch('/order', {
        method: 'PUT',
        body: JSON.stringify({ orderId, status: newStatus }),
      });
      if (res.ok) {
        toast.success(`Order status updated to "${newStatus}"`);
        loadOwnerData();
      } else {
        const data = await res.json();
        toast.error(data.message || 'Failed to update status.');
      }
    } catch (err) {
      console.error(err);
      toast.error('Network error.');
    }
  };

  if (loading && !restaurant) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8 space-y-6">
        <div className="bg-zinc-950 border border-zinc-900 h-12 w-1/3 rounded animate-pulse"></div>
        <div className="bg-zinc-950 border border-zinc-900 rounded-xl h-96 animate-pulse"></div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
      
      {/* Title Header */}
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
        <div className="space-y-1">
          <h1 className="text-lg font-black tracking-widest text-zinc-400 uppercase flex items-center space-x-2.5">
            <ChefHat className="h-5 w-5 text-orange-500" />
            <span>Partner Dashboard</span>
          </h1>
          {restaurant && (
            <p className="text-zinc-500 text-xs">Managing storefront profile for <strong className="text-zinc-300">{restaurant.name}</strong></p>
          )}
        </div>

        {/* Tab Controls (Capsules) */}
        <div className="flex flex-wrap bg-zinc-900 p-1 rounded-xl border border-zinc-800 self-start gap-1">
          {[
            { id: 'orders', label: 'Orders' },
            { id: 'menu', label: 'Menu' },
            { id: 'restaurant', label: 'Storefront' }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => {
                setActiveTab(tab.id);
                setError('');
              }}
              className={`px-3.5 py-1.5 text-[10px] uppercase font-bold tracking-wider rounded-lg transition-all ${
                activeTab === tab.id 
                  ? 'bg-zinc-100 text-zinc-950 shadow-sm' 
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="bg-red-950/20 border border-red-900/30 text-red-400 p-4 rounded-xl text-xs font-semibold">
          {error}
        </div>
      )}

      {/* Main Tab Render */}
      <motion.div 
        key={activeTab}
        initial={{ opacity: 0, y: 5 }}
        animate={{ opacity: 1, y: 0 }}
        className="space-y-6"
      >
        
        {/* TAB 1: INCOMING ORDERS */}
        {activeTab === 'orders' && (
          <div className="space-y-4">
            <h2 className="text-xs font-black tracking-widest text-zinc-400 uppercase">Incoming Kitchen Pipeline ({orders.length})</h2>
            
            {orders.length === 0 ? (
              <div className="bg-zinc-950 border border-zinc-900 rounded-xl p-12 text-center text-zinc-550">
                <ShoppingBag className="h-6 w-6 mx-auto mb-2 text-zinc-750" />
                <p className="text-xs">No orders placed at your kitchen yet.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {orders.map((order) => (
                  <div 
                    key={order._id} 
                    className="bg-zinc-950 border border-zinc-900 rounded-xl p-5 space-y-4 hover:border-zinc-850 transition-colors"
                  >
                    {/* Header */}
                    <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-3 border-b border-zinc-900 pb-3">
                      <div>
                        <h4 className="font-bold text-white text-sm">Order #{order._id.substring(18)}</h4>
                        <p className="text-[10px] text-zinc-500 font-bold uppercase mt-0.5">
                          Customer: <span className="text-zinc-350">{order.user?.name}</span> ({order.user?.email})
                        </p>
                      </div>
                      <div className="flex items-center space-x-3 sm:text-right">
                        <div>
                          <p className="text-[9px] text-zinc-550 font-bold uppercase">To Collect</p>
                          <p className="text-sm font-black text-orange-500">₹{order.totalPrice}</p>
                        </div>
                        <span className={`px-2 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider ${
                          order.status === 'Delivered' ? 'bg-green-950/40 text-green-400 border border-green-900/20' :
                          order.status === 'Cancelled' ? 'bg-red-950/40 text-red-400 border border-red-900/20' :
                          'bg-zinc-900 text-zinc-300 border border-zinc-800'
                        }`}>
                          {order.status}
                        </span>
                      </div>
                    </div>

                    {/* Items */}
                    <div className="space-y-1.5">
                      <p className="text-[9px] font-black text-zinc-500 uppercase tracking-widest">Dishes Prep Checklist</p>
                      <div className="flex flex-wrap gap-1.5">
                        {order.items.map((item, idx) => (
                          <div 
                            key={idx} 
                            className="bg-zinc-900 border border-zinc-850 px-2.5 py-1 rounded-lg text-[11px] flex items-center space-x-1.5"
                          >
                            <Utensils className="h-2.5 w-2.5 text-zinc-550" />
                            <span className="text-white font-bold">{item.quantity}x</span>
                            <span className="text-zinc-400">{item.name}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Progress Control Actions */}
                    {!['Delivered', 'Cancelled'].includes(order.status) && (
                      <div className="pt-2 border-t border-zinc-900 flex flex-wrap gap-2">
                        {order.status === 'Pending' && (
                          <button
                            onClick={() => handleUpdateOrderStatus(order._id, 'Preparing')}
                            className="px-3 py-1.5 bg-orange-600 hover:bg-orange-500 text-white rounded-lg text-[10px] font-bold uppercase tracking-wider transition-colors"
                          >
                            Accept & Prep
                          </button>
                        )}
                        {order.status === 'Preparing' && (
                          <button
                            onClick={() => handleUpdateOrderStatus(order._id, 'Out for delivery')}
                            className="px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-[10px] font-bold uppercase tracking-wider transition-colors"
                          >
                            Mark Out for Delivery
                          </button>
                        )}
                        {order.status === 'Out for delivery' && (
                          <button
                            onClick={() => handleUpdateOrderStatus(order._id, 'Delivered')}
                            className="px-3 py-1.5 bg-green-600 hover:bg-green-500 text-white rounded-lg text-[10px] font-bold uppercase tracking-wider transition-colors"
                          >
                            Mark Delivered
                          </button>
                        )}
                        
                        {/* Cancel order button */}
                        <button
                          onClick={() => handleUpdateOrderStatus(order._id, 'Cancelled')}
                          className="px-3 py-1.5 bg-zinc-900 hover:bg-red-950/20 text-zinc-450 hover:text-red-400 border border-zinc-800 hover:border-red-900/30 rounded-lg text-[10px] font-bold uppercase tracking-wider transition-all"
                        >
                          Cancel Order
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 2: MENU CONFIGURATION */}
        {activeTab === 'menu' && (
          <div className="space-y-5">
            {!restaurant ? (
              <div className="bg-zinc-950 border border-zinc-900 rounded-xl p-8 text-center text-zinc-550">
                <p className="text-xs">You must register your storefront profile under the **Storefront** tab before adding items.</p>
              </div>
            ) : (
              <div className="space-y-5">
                <div className="flex justify-between items-center">
                  <h2 className="text-xs font-black tracking-widest text-zinc-400 uppercase">Menu Catalog ({menu.length})</h2>
                  <button
                    onClick={() => {
                      setEditingItem(null);
                      setItemName('');
                      setItemDesc('');
                      setItemPrice('');
                      setItemImage('');
                      setItemCategory('');
                      setItemAvailable(true);
                      setShowAddMenuForm(!showAddMenuForm);
                    }}
                    className="px-3 py-1.5 bg-zinc-100 hover:bg-zinc-200 text-zinc-950 text-[10px] font-bold uppercase tracking-wider rounded-lg transition-colors flex items-center space-x-1"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>{showAddMenuForm ? 'Close Form' : 'Add Food Item'}</span>
                  </button>
                </div>

                {/* Add/Edit Drawer Form */}
                {showAddMenuForm && (
                  <form onSubmit={handleSaveMenuItem} className="bg-zinc-950 border border-zinc-900 rounded-xl p-5 grid grid-cols-1 md:grid-cols-2 gap-4">
                    <h3 className="font-bold text-white text-xs uppercase tracking-wider md:col-span-2">
                      {editingItem ? 'Edit Food Item Details' : 'Configure New Menu Item'}
                    </h3>

                    {/* Name */}
                    <div className="space-y-1">
                      <label className="text-[9px] font-black text-zinc-500 uppercase tracking-widest">Item Name</label>
                      <input
                        type="text"
                        required
                        value={itemName}
                        onChange={(e) => setItemName(e.target.value)}
                        placeholder="e.g. Garlic Bread Sticks"
                        className="w-full px-3 py-2 bg-zinc-900 border border-zinc-800 rounded-lg text-white placeholder-zinc-600 text-xs focus:outline-none focus:ring-1 focus:ring-orange-500"
                      />
                    </div>

                    {/* Price */}
                    <div className="space-y-1">
                      <label className="text-[9px] font-black text-zinc-500 uppercase tracking-widest">Price (₹)</label>
                      <input
                        type="number"
                        required
                        value={itemPrice}
                        onChange={(e) => setItemPrice(e.target.value)}
                        placeholder="e.g. 199"
                        className="w-full px-3 py-2 bg-zinc-900 border border-zinc-800 rounded-lg text-white placeholder-zinc-600 text-xs focus:outline-none focus:ring-1 focus:ring-orange-500"
                      />
                    </div>

                    {/* Category */}
                    <div className="space-y-1">
                      <label className="text-[9px] font-black text-zinc-500 uppercase tracking-widest">Category</label>
                      <input
                        type="text"
                        required
                        value={itemCategory}
                        onChange={(e) => setItemCategory(e.target.value)}
                        placeholder="e.g. Pizza, Burger, Desserts"
                        className="w-full px-3 py-2 bg-zinc-900 border border-zinc-800 rounded-lg text-white placeholder-zinc-600 text-xs focus:outline-none focus:ring-1 focus:ring-orange-500"
                      />
                    </div>

                    {/* Image */}
                    <div className="space-y-1">
                      <div className="flex justify-between items-center">
                        <label className="text-[9px] font-black text-zinc-500 uppercase tracking-widest">Image</label>
                        {uploadingItemImage && <span className="text-[10px] text-orange-500 font-medium animate-pulse">Uploading...</span>}
                      </div>
                      <div className="space-y-2">
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => handleImageUpload(e.target.files[0], 'item')}
                          className="w-full text-xs text-zinc-450 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-[10px] file:font-bold file:bg-zinc-900 file:text-zinc-300 hover:file:bg-zinc-850 cursor-pointer file:cursor-pointer border border-zinc-800/80 rounded-lg p-1"
                        />
                        <input
                          type="text"
                          value={itemImage}
                          onChange={(e) => setItemImage(e.target.value)}
                          placeholder="Or paste image URL"
                          className="w-full px-3 py-2 bg-zinc-900 border border-zinc-800 rounded-lg text-white placeholder-zinc-650 text-xs focus:outline-none focus:ring-1 focus:ring-orange-500"
                        />
                      </div>
                    </div>

                    {/* Description */}
                    <div className="space-y-1 md:col-span-2">
                      <label className="text-[9px] font-black text-zinc-500 uppercase tracking-widest">Short Description</label>
                      <textarea
                        value={itemDesc}
                        onChange={(e) => setItemDesc(e.target.value)}
                        placeholder="Ingredients list or taste highlights..."
                        rows="2"
                        className="w-full px-3 py-2 bg-zinc-900 border border-zinc-800 rounded-lg text-white placeholder-zinc-650 text-xs focus:outline-none focus:ring-1 focus:ring-orange-500"
                      />
                    </div>

                    {/* Availability checkbox */}
                    <div className="flex items-center space-x-2 pt-1 md:col-span-2">
                      <input
                        type="checkbox"
                        id="isAvailable"
                        checked={itemAvailable}
                        onChange={(e) => setItemAvailable(e.target.checked)}
                        className="accent-orange-500 h-4 w-4"
                      />
                      <label htmlFor="isAvailable" className="text-[10px] uppercase font-bold text-zinc-400 tracking-wider">
                        Mark as Available (Visible to customers)
                      </label>
                    </div>

                    {/* Veg checkbox */}
                    <div className="flex items-center space-x-2 md:col-span-2">
                      <input
                        type="checkbox"
                        id="isVeg"
                        checked={itemVeg}
                        onChange={(e) => setItemVeg(e.target.checked)}
                        className="accent-green-600 h-4 w-4"
                      />
                      <label htmlFor="isVeg" className="text-[10px] uppercase font-bold text-zinc-450 tracking-wider flex items-center space-x-1">
                        Veg Item
                      </label>
                    </div>

                    <div className="md:col-span-2 flex space-x-3 pt-2">
                      <button
                        type="button"
                        onClick={() => {
                          setShowAddMenuForm(false);
                          setEditingItem(null);
                        }}
                        className="flex-1 py-2 text-xs font-bold uppercase border border-zinc-800 rounded-lg text-zinc-400 hover:text-white"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="flex-1 py-2 text-xs font-bold uppercase bg-orange-600 hover:bg-orange-500 text-white rounded-lg"
                      >
                        Save Item
                      </button>
                    </div>
                  </form>
                )}

                {/* Items Grid */}
                {menu.length === 0 ? (
                  <div className="bg-zinc-950 border border-zinc-900 rounded-xl p-12 text-center text-zinc-550">
                    <Utensils className="h-6 w-6 mx-auto mb-2 text-zinc-750" />
                    <p className="text-xs">No food items added yet.</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {menu.map((item) => (
                      <div 
                        key={item._id} 
                        className="bg-zinc-950 border border-zinc-900 rounded-xl p-4 flex gap-4 hover:border-zinc-850 transition-colors relative"
                      >
                        <div className="w-16 h-16 bg-zinc-900 rounded-lg overflow-hidden flex-shrink-0 border border-zinc-800">
                          <img src={item.imageUrl} alt={item.name} className="w-full h-full object-cover" />
                        </div>

                        <div className="flex-grow space-y-1 truncate pr-16 self-center">
                          <div className="flex items-center space-x-1.5">
                            <span className={`w-2.5 h-2.5 border flex items-center justify-center p-0.5 rounded-[1.5px] ${item.isVeg ? 'border-green-600' : 'border-red-600'}`}>
                              <span className={`w-1 h-1 rounded-full ${item.isVeg ? 'bg-green-600' : 'bg-red-600'}`}></span>
                            </span>
                            <h4 className="font-bold text-white text-xs truncate">{item.name}</h4>
                          </div>
                          <p className="text-[10px] font-bold text-orange-500">₹{item.price}</p>
                          <p className="text-[9px] text-zinc-500 truncate mt-0.5">{item.description}</p>
                        </div>

                        <div className="absolute right-4 top-1/2 -translate-y-1/2 flex space-x-2">
                          <button
                            onClick={() => handleEditItemClick(item)}
                            className="p-1.5 text-zinc-500 hover:text-zinc-200 rounded hover:bg-zinc-900"
                            title="Edit"
                          >
                            <Edit className="h-3.5 w-3.5" />
                          </button>
                          <button
                            onClick={() => handleDeleteMenuItem(item._id)}
                            className={`p-1.5 rounded transition-all duration-200 ${
                              deletingItemId === item._id
                                ? 'bg-red-600 text-white scale-110 animate-pulse'
                                : 'text-zinc-500 hover:text-red-400 hover:bg-zinc-900'
                            }`}
                            title={deletingItemId === item._id ? 'Click again to confirm delete' : 'Delete'}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* TAB 3: RESTAURANT PROFILE */}
        {activeTab === 'restaurant' && (
          <form onSubmit={handleSaveRestaurant} className="bg-zinc-950 border border-zinc-900 rounded-xl p-6 sm:p-8 space-y-5 max-w-xl mx-auto shadow-sm">
            <h2 className="text-xs font-black tracking-widest text-zinc-400 uppercase">Storefront Configuration</h2>
            <p className="text-zinc-400 text-xs leading-relaxed">
              Configure your restaurant profile. These details will be public on the storefront, letting customers search, browse, and checkout.
            </p>

            <div className="h-[1px] bg-zinc-900"></div>

            {/* Name */}
            <div className="space-y-1.5">
              <label className="text-[9px] font-black text-zinc-500 uppercase tracking-widest">Restaurant Name</label>
              <input
                type="text"
                required
                value={restName}
                onChange={(e) => setRestName(e.target.value)}
                placeholder="e.g. Luigi's Pizza Inn"
                className="w-full px-3 py-2 bg-zinc-900 border border-zinc-800 rounded-lg text-white placeholder-zinc-650 text-xs focus:outline-none focus:ring-1 focus:ring-orange-500"
              />
            </div>

            {/* Description */}
            <div className="space-y-1.5">
              <label className="text-[9px] font-black text-zinc-500 uppercase tracking-widest">Description</label>
              <textarea
                required
                value={restDesc}
                onChange={(e) => setRestDesc(e.target.value)}
                placeholder="e.g. Delicious wood-fired thin crust pizzas made with house cheeses"
                rows="3"
                className="w-full px-3 py-2 bg-zinc-900 border border-zinc-800 rounded-lg text-white placeholder-zinc-650 text-xs focus:outline-none focus:ring-1 focus:ring-orange-500"
              />
            </div>

            {/* Address */}
            <div className="space-y-1.5">
              <label className="text-[9px] font-black text-zinc-500 uppercase tracking-widest">Address</label>
              <div className="relative">
                <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-500" />
                <input
                  type="text"
                  required
                  value={restAddr}
                  onChange={(e) => setRestAddr(e.target.value)}
                  placeholder="e.g. Ground Floor, Salt Lake Sector 5, Kolkata"
                  className="w-full pl-9 pr-4 py-2 bg-zinc-900 border border-zinc-800 rounded-lg text-white placeholder-zinc-650 text-xs focus:outline-none focus:ring-1 focus:ring-orange-500"
                />
              </div>
            </div>

            {/* Image */}
            <div className="space-y-1.5">
              <div className="flex justify-between items-center">
                <label className="text-[9px] font-black text-zinc-500 uppercase tracking-widest">Cover Image</label>
                {uploadingRestImage && <span className="text-[10px] text-orange-500 font-medium animate-pulse">Uploading...</span>}
              </div>
              <div className="space-y-2">
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleImageUpload(e.target.files[0], 'restaurant')}
                  className="w-full text-xs text-zinc-450 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-[10px] file:font-bold file:bg-zinc-900 file:text-zinc-300 hover:file:bg-zinc-850 cursor-pointer file:cursor-pointer border border-zinc-800/80 rounded-lg p-1"
                />
                <input
                  type="text"
                  value={restImage}
                  onChange={(e) => setRestImage(e.target.value)}
                  placeholder="Or paste image URL"
                  className="w-full px-3 py-2 bg-zinc-900 border border-zinc-800 rounded-lg text-white placeholder-zinc-650 text-xs focus:outline-none focus:ring-1 focus:ring-orange-500"
                />
              </div>
            </div>

            {/* Delivery Time */}
            <div className="space-y-1.5">
              <label className="text-[9px] font-black text-zinc-500 uppercase tracking-widest">Est. Delivery Time (minutes)</label>
              <input
                type="number"
                required
                value={restTime}
                onChange={(e) => setRestTime(e.target.value)}
                placeholder="30"
                className="w-full px-3 py-2 bg-zinc-900 border border-zinc-800 rounded-lg text-white placeholder-zinc-650 text-xs focus:outline-none focus:ring-1 focus:ring-orange-500"
              />
            </div>

            <button
              type="submit"
              className="w-full py-2.5 bg-zinc-100 hover:bg-zinc-200 text-zinc-950 rounded-lg text-xs font-bold uppercase tracking-wider transition-colors shadow-sm"
            >
              {restaurant ? 'Update Storefront' : 'Register Storefront'}
            </button>
          </form>
        )}

      </motion.div>

    </div>
  );
}
