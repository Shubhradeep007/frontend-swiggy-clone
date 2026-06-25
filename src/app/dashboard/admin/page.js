'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { useAuthStore } from '../../../store/authStore';
import { apiFetch } from '../../../utils/api';
import { toast } from 'sonner';
import { 
  Sliders, 
  Users as UsersIcon, 
  Store, 
  ShoppingBag, 
  TrendingUp, 
  ShieldAlert, 
  Trash2, 
  Ban, 
  Check, 
  Plus,
  FolderOpen,
  Edit,
  X
} from 'lucide-react';

export default function AdminDashboard() {
  const router = useRouter();
  const { user, token } = useAuthStore();

  const [activeTab, setActiveTab] = useState('analytics'); // analytics, users, restaurants, categories, orders
  const [analytics, setAnalytics] = useState(null);
  const [usersList, setUsersList] = useState([]);
  const [restaurantsList, setRestaurantsList] = useState([]);
  const [categoriesList, setCategoriesList] = useState([]);
  const [ordersList, setOrdersList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Category creation states
  const [newCatName, setNewCatName] = useState('');
  const [editingCategory, setEditingCategory] = useState(null);
  const [editCatName, setEditCatName] = useState('');

  const loadAdminData = async () => {
    setLoading(true);
    setError('');
    try {
      if (activeTab === 'analytics') {
        const res = await apiFetch('/admin/analytics');
        if (res.ok) {
          const data = await res.json();
          setAnalytics(data);
        } else {
          const data = await res.json();
          setError(data.message || 'Unauthorized admin access.');
        }
      }

      if (activeTab === 'users') {
        const res = await apiFetch('/admin/users');
        if (res.ok) {
          const data = await res.json();
          setUsersList(data);
        } else {
          setError('Failed to load platform users.');
        }
      }

      if (activeTab === 'restaurants') {
        const res = await apiFetch('/restaurants');
        if (res.ok) {
          const data = await res.json();
          setRestaurantsList(data);
        } else {
          setError('Failed to load restaurants.');
        }
      }

      if (activeTab === 'categories') {
        const res = await apiFetch('/categories');
        if (res.ok) {
          const data = await res.json();
          setCategoriesList(data);
        } else {
          setError('Failed to load food categories.');
        }
      }

      if (activeTab === 'orders') {
        const res = await apiFetch('/order');
        if (res.ok) {
          const data = await res.json();
          setOrdersList(data);
        } else {
          setError('Failed to load orders.');
        }
      }
    } catch (err) {
      console.error(err);
      setError('Connection failed. Make sure server is running.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!token || user?.role !== 'admin') {
      router.push('/login?redirect=/dashboard/admin');
      return;
    }
    loadAdminData();
  }, [token, user, activeTab]);

  const handleToggleUserBlock = async (targetUser) => {
    const newStatus = targetUser.status === 'active' ? 'blocked' : 'active';
    try {
      const res = await apiFetch(`/admin/users/${targetUser._id}/block`, {
        method: 'PUT',
        body: JSON.stringify({ status: newStatus }),
      });
      if (res.ok) {
        toast.success(`User status changed to ${newStatus}`);
        loadAdminData();
      } else {
        const data = await res.json();
        toast.error(data.message || 'Failed to modify user status.');
      }
    } catch (err) {
      console.error(err);
      toast.error('Network error.');
    }
  };

  const handleChangeUserRole = async (targetUserId, newRole) => {
    try {
      const res = await apiFetch(`/admin/users/${targetUserId}/role`, {
        method: 'PUT',
        body: JSON.stringify({ role: newRole }),
      });
      if (res.ok) {
        toast.success(`User role successfully changed to ${newRole}`);
        loadAdminData();
      } else {
        const data = await res.json();
        toast.error(data.message || 'Failed to modify user role.');
      }
    } catch (err) {
      console.error(err);
      toast.error('Network error.');
    }
  };

  const handleDeleteRestaurant = async (restaurantId) => {
    if (!confirm('Are you sure you want to deactivate/delete this restaurant?')) return;
    try {
      const res = await apiFetch(`/restaurants/${restaurantId}`, {
        method: 'DELETE',
      });
      if (res.ok) {
        toast.success('Restaurant soft deleted successfully.');
        loadAdminData();
      } else {
        const data = await res.json();
        toast.error(data.message || 'Failed to delete restaurant.');
      }
    } catch (err) {
      console.error(err);
      toast.error('Network error.');
    }
  };

  const handleCreateCategory = async (e) => {
    e.preventDefault();
    if (!newCatName) return;

    try {
      const res = await apiFetch('/categories', {
        method: 'POST',
        body: JSON.stringify({ name: newCatName }),
      });
      if (res.ok) {
        setNewCatName('');
        toast.success('Category created!');
        loadAdminData();
      } else {
        const data = await res.json();
        toast.error(data.message || 'Failed to create category.');
      }
    } catch (err) {
      console.error(err);
      toast.error('Error.');
    }
  };

  const handleUpdateCategory = async (catId) => {
    if (!editCatName) return;
    try {
      const res = await apiFetch(`/categories/${catId}`, {
        method: 'PUT',
        body: JSON.stringify({ name: editCatName }),
      });
      if (res.ok) {
        setEditingCategory(null);
        setEditCatName('');
        toast.success('Category updated!');
        loadAdminData();
      } else {
        const data = await res.json();
        toast.error(data.message || 'Failed to update category.');
      }
    } catch (err) {
      console.error(err);
      toast.error('Error.');
    }
  };

  const handleDeleteCategory = async (catId) => {
    if (!confirm('Delete this category?')) return;
    try {
      const res = await apiFetch(`/categories/${catId}`, {
        method: 'DELETE',
      });
      if (res.ok) {
        toast.success('Category deleted.');
        loadAdminData();
      }
    } catch (err) {
      console.error(err);
      toast.error('Error.');
    }
  };

  const handleDeleteOrder = async (orderId) => {
    if (!confirm('Are you sure you want to permanently delete this order from database?')) return;
    try {
      const res = await apiFetch(`/order?orderId=${orderId}`, {
        method: 'DELETE',
      });
      if (res.ok) {
        toast.success('Order deleted successfully.');
        loadAdminData();
      } else {
        const data = await res.json();
        toast.error(data.message || 'Failed to delete order.');
      }
    } catch (err) {
      console.error(err);
      toast.error('Error.');
    }
  };

  if (loading && !analytics && usersList.length === 0 && restaurantsList.length === 0) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-8 space-y-6">
        <div className="bg-zinc-950 border border-zinc-900 h-12 w-1/3 rounded animate-pulse"></div>
        <div className="bg-zinc-950 border border-zinc-900 rounded-xl h-96 animate-pulse"></div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
      
      {/* Title Header */}
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
        <h1 className="text-lg font-black tracking-widest text-zinc-400 uppercase flex items-center space-x-2.5">
          <Sliders className="h-5 w-5 text-orange-500" />
          <span>Admin Control Console</span>
        </h1>

        {/* Tab Controls (Capsule style) */}
        <div className="flex flex-wrap bg-zinc-900 p-1 rounded-xl border border-zinc-800 self-start gap-1">
          {[
            { id: 'analytics', label: 'Analytics' },
            { id: 'users', label: 'Users' },
            { id: 'restaurants', label: 'Restaurants' },
            { id: 'categories', label: 'Categories' },
            { id: 'orders', label: 'Orders' }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => {
                setActiveTab(tab.id);
                setError('');
              }}
              className={`px-3 py-1.5 text-[10px] uppercase font-bold tracking-wider rounded-lg transition-all ${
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
        <div className="bg-red-950/20 border border-red-900/30 text-red-400 p-4 rounded-xl text-xs font-semibold flex items-center space-x-2">
          <ShieldAlert className="h-4 w-4 flex-shrink-0 text-red-500" />
          <span>{error}</span>
        </div>
      )}

      {/* Main Tab Rendering with simple anims */}
      <motion.div 
        key={activeTab}
        initial={{ opacity: 0, y: 5 }}
        animate={{ opacity: 1, y: 0 }}
        className="space-y-6"
      >
        
        {/* 1. ANALYTICS TAB */}
        {activeTab === 'analytics' && analytics && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              
              {/* Total Revenue */}
              <div className="bg-zinc-950 border border-zinc-900 rounded-xl p-5 flex items-center space-x-4">
                <div className="p-2.5 bg-green-500/10 rounded-lg text-green-500 border border-green-500/20">
                  <TrendingUp className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-[9px] uppercase font-bold tracking-wider text-zinc-500">Delivered Revenue</p>
                  <p className="text-lg font-black text-white mt-0.5">₹{analytics.totalRevenue}</p>
                </div>
              </div>

              {/* Total Orders */}
              <div className="bg-zinc-950 border border-zinc-900 rounded-xl p-5 flex items-center space-x-4">
                <div className="p-2.5 bg-orange-500/10 rounded-lg text-orange-500 border border-orange-500/20">
                  <ShoppingBag className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-[9px] uppercase font-bold tracking-wider text-zinc-500">Total Orders</p>
                  <p className="text-lg font-black text-white mt-0.5">{analytics.totalOrders}</p>
                </div>
              </div>

              {/* Total Restaurants */}
              <div className="bg-zinc-950 border border-zinc-900 rounded-xl p-5 flex items-center space-x-4">
                <div className="p-2.5 bg-blue-500/10 rounded-lg text-blue-500 border border-blue-500/20">
                  <Store className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-[9px] uppercase font-bold tracking-wider text-zinc-500">Restaurants</p>
                  <p className="text-lg font-black text-white mt-0.5">{analytics.totalRestaurants}</p>
                </div>
              </div>

              {/* Total Users */}
              <div className="bg-zinc-950 border border-zinc-900 rounded-xl p-5 flex items-center space-x-4">
                <div className="p-2.5 bg-purple-500/10 rounded-lg text-purple-400 border border-purple-500/20">
                  <UsersIcon className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-[9px] uppercase font-bold tracking-wider text-zinc-500">Total Users</p>
                  <p className="text-lg font-black text-white mt-0.5">{analytics.totalUsers}</p>
                </div>
              </div>

            </div>

            {/* Status Breakdown Grid */}
            <div className="bg-zinc-950 border border-zinc-900 rounded-xl p-5 space-y-4">
              <h3 className="font-bold text-white text-xs uppercase tracking-wider">Orders Status Breakdown</h3>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                {Object.entries(analytics.statusBreakdown || {}).map(([key, value]) => (
                  <div key={key} className="bg-zinc-900/40 p-4 rounded-lg border border-zinc-900 text-center">
                    <p className="text-[9px] font-bold uppercase tracking-wider text-zinc-400">{key}</p>
                    <p className="text-xl font-black text-white mt-0.5">{value}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* 2. USERS MANAGEMENT TAB */}
        {activeTab === 'users' && (
          <div className="bg-zinc-950 border border-zinc-900 rounded-xl overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-zinc-900 bg-zinc-900/30 text-[9px] uppercase font-bold text-zinc-400 tracking-wider">
                    <th className="px-5 py-3">Name</th>
                    <th className="px-5 py-3">Email</th>
                    <th className="px-5 py-3">Role</th>
                    <th className="px-5 py-3">Status</th>
                    <th className="px-5 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-900 text-[11px] text-zinc-350">
                  {usersList.map((usr) => (
                    <tr key={usr._id} className="hover:bg-zinc-900/25 transition-colors">
                      <td className="px-5 py-3.5 font-bold text-white">{usr.name}</td>
                      <td className="px-5 py-3.5">{usr.email}</td>
                      <td className="px-5 py-3.5">
                        <select
                          value={usr.role}
                          onChange={(e) => handleChangeUserRole(usr._id, e.target.value)}
                          disabled={usr._id === user?.id} // Cannot demote oneself
                          className="bg-zinc-900 border border-zinc-800 text-zinc-350 text-[10px] font-bold uppercase tracking-wider rounded px-2 py-1 focus:outline-none focus:ring-1 focus:ring-orange-500 cursor-pointer"
                        >
                          <option value="user">USER</option>
                          <option value="owner">OWNER</option>
                          <option value="admin">ADMIN</option>
                        </select>
                      </td>
                      <td className="px-5 py-3.5">
                        <span className={`px-2 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider ${
                          usr.status === 'active' ? 'bg-green-950/40 text-green-400 border border-green-900/20' : 'bg-red-950/40 text-red-400 border border-red-900/20'
                        }`}>
                          {usr.status}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        {usr.role !== 'admin' && (
                          <button
                            onClick={() => handleToggleUserBlock(usr)}
                            className={`px-3 py-1 rounded text-[10px] font-bold uppercase tracking-wider transition-colors inline-flex items-center space-x-1.5 ${
                              usr.status === 'active' 
                                ? 'bg-red-950/20 text-red-400 border border-red-900/30 hover:bg-red-900/20' 
                                : 'bg-green-950/20 text-green-400 border border-green-900/30 hover:bg-green-900/20'
                            }`}
                          >
                            <Ban className="h-3 w-3" />
                            <span>{usr.status === 'active' ? 'Block' : 'Unblock'}</span>
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* 3. RESTAURANTS TAB */}
        {activeTab === 'restaurants' && (
          <div className="bg-zinc-950 border border-zinc-900 rounded-xl overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-zinc-900 bg-zinc-900/30 text-[9px] uppercase font-bold text-zinc-400 tracking-wider">
                    <th className="px-5 py-3">Restaurant</th>
                    <th className="px-5 py-3">Owner</th>
                    <th className="px-5 py-3">Rating</th>
                    <th className="px-5 py-3">Delivery</th>
                    <th className="px-5 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-900 text-[11px] text-zinc-350">
                  {restaurantsList.map((restaurant) => (
                    <tr key={restaurant._id} className="hover:bg-zinc-900/25 transition-colors">
                      <td className="px-5 py-3 font-bold text-white flex items-center space-x-3">
                        <div className="w-8 h-8 rounded overflow-hidden bg-zinc-900 border border-zinc-800 flex-shrink-0">
                          <img src={restaurant.imageUrl} alt={restaurant.name} className="w-full h-full object-cover" />
                        </div>
                        <span>{restaurant.name}</span>
                      </td>
                      <td className="px-5 py-3">
                        <div className="flex flex-col">
                          <span className="font-bold text-zinc-200">{restaurant.owner?.name || 'Owner'}</span>
                          <span className="text-[9px] text-zinc-550 lowercase tracking-tight">{restaurant.owner?.email}</span>
                        </div>
                      </td>
                      <td className="px-5 py-3 font-bold text-white">⭐ {restaurant.rating}</td>
                      <td className="px-5 py-3">{restaurant.deliveryTime}m</td>
                      <td className="px-5 py-3 text-right">
                        <button
                          onClick={() => handleDeleteRestaurant(restaurant._id)}
                          className="p-1.5 text-zinc-500 hover:text-red-400 rounded hover:bg-zinc-900"
                          title="Deactivate/Delete restaurant"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* 4. CATEGORIES TAB */}
        {activeTab === 'categories' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            {/* Create Category Form */}
            <div className="bg-zinc-950 border border-zinc-900 rounded-xl p-5 h-fit space-y-4">
              <h3 className="font-bold text-white text-xs uppercase tracking-wider">New Category</h3>
              <form onSubmit={handleCreateCategory} className="space-y-3.5">
                <input
                  type="text"
                  required
                  value={newCatName}
                  onChange={(e) => setNewCatName(e.target.value)}
                  placeholder="e.g. Pizza, Indian, Desserts"
                  className="w-full px-3 py-2 bg-zinc-900 border border-zinc-800 rounded-lg text-white placeholder-zinc-600 text-xs focus:outline-none focus:ring-1 focus:ring-orange-500"
                />
                <button
                  type="submit"
                  className="w-full py-2 bg-zinc-100 hover:bg-zinc-200 text-zinc-950 text-xs font-bold uppercase tracking-wider rounded-lg flex items-center justify-center space-x-1.5 transition-colors"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Create</span>
                </button>
              </form>
            </div>

            {/* Categories List */}
            <div className="md:col-span-2 bg-zinc-950 border border-zinc-900 rounded-xl p-5 space-y-4">
              <h3 className="font-bold text-white text-xs uppercase tracking-wider">Platform Categories ({categoriesList.length})</h3>
              
              {categoriesList.length === 0 ? (
                <div className="text-center py-10 text-zinc-500 text-xs">
                  <FolderOpen className="h-6 w-6 mx-auto mb-1.5 text-zinc-700" />
                  <p>No categories configured yet.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {categoriesList.map((cat) => (
                    <div 
                      key={cat._id} 
                      className="border border-zinc-900 bg-zinc-900/30 px-3.5 py-2.5 rounded-xl flex items-center justify-between gap-4"
                    >
                      {editingCategory === cat._id ? (
                        <div className="flex items-center gap-1.5 flex-grow">
                          <input
                            type="text"
                            value={editCatName}
                            onChange={(e) => setEditCatName(e.target.value)}
                            className="bg-zinc-950 text-xs text-white px-2 py-1 border border-zinc-800 rounded focus:outline-none focus:ring-1 focus:ring-orange-500 w-full"
                          />
                          <button
                            onClick={() => handleUpdateCategory(cat._id)}
                            className="p-1 text-green-450 hover:bg-zinc-800 rounded"
                          >
                            <Check className="h-3.5 w-3.5" />
                          </button>
                          <button
                            onClick={() => { setEditingCategory(null); setEditCatName(''); }}
                            className="p-1 text-red-450 hover:bg-zinc-800 rounded"
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      ) : (
                        <>
                          <div className="truncate">
                            <p className="font-bold text-white text-xs truncate leading-snug">{cat.name}</p>
                            <p className="text-[9px] text-zinc-550 lowercase tracking-tight mt-0.5">Author: {cat.createdBy?.name || 'Admin'}</p>
                          </div>
                          
                          <div className="flex space-x-1">
                            <button
                              onClick={() => { setEditingCategory(cat._id); setEditCatName(cat.name); }}
                              className="p-1 text-zinc-500 hover:text-zinc-200 rounded hover:bg-zinc-800"
                              title="Edit"
                            >
                              <Edit className="h-3.5 w-3.5" />
                            </button>
                            <button
                              onClick={() => handleDeleteCategory(cat._id)}
                              className="p-1 text-zinc-500 hover:text-red-450 rounded hover:bg-zinc-800"
                              title="Delete"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

          </div>
        )}

        {/* 5. ORDERS TAB */}
        {activeTab === 'orders' && (
          <div className="bg-zinc-950 border border-zinc-900 rounded-xl overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-zinc-900 bg-zinc-900/30 text-[9px] uppercase font-bold text-zinc-400 tracking-wider">
                    <th className="px-5 py-3">Order ID</th>
                    <th className="px-5 py-3">Customer</th>
                    <th className="px-5 py-3">Restaurant</th>
                    <th className="px-5 py-3">Status</th>
                    <th className="px-5 py-3">Price</th>
                    <th className="px-5 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-900 text-[11px] text-zinc-350">
                  {ordersList.map((order) => (
                    <tr key={order._id} className="hover:bg-zinc-900/25 transition-colors">
                      <td className="px-5 py-3.5 font-bold text-white">#{order._id.substring(18)}</td>
                      <td className="px-5 py-3.5">
                        <div className="flex flex-col">
                          <span className="font-bold text-zinc-200">{order.user?.name || 'Customer'}</span>
                          <span className="text-[9px] text-zinc-550 lowercase tracking-tight">{order.user?.email}</span>
                        </div>
                      </td>
                      <td className="px-5 py-3.5 font-bold text-zinc-200">{order.restaurant?.name || 'Deleted Restaurant'}</td>
                      <td className="px-5 py-3.5">
                        <span className={`px-2 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider ${
                          order.status === 'Delivered' ? 'bg-green-950/40 text-green-400 border border-green-900/20' :
                          order.status === 'Cancelled' ? 'bg-red-950/40 text-red-400 border border-red-900/20' :
                          'bg-yellow-950/40 text-yellow-450 border border-yellow-900/20'
                        }`}>
                          {order.status}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 font-black text-orange-500">₹{order.totalPrice}</td>
                      <td className="px-5 py-3.5 text-right">
                        <button
                          onClick={() => handleDeleteOrder(order._id)}
                          className="p-1.5 text-zinc-500 hover:text-red-400 rounded hover:bg-zinc-900"
                          title="Permanently delete order from DB"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

      </motion.div>

    </div>
  );
}
