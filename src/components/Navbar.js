'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import { useAuthStore } from '../store/authStore';
import { useCartStore } from '../store/cartStore';
import { 
  ShoppingBag, 
  User as UserIcon, 
  LogOut, 
  ChefHat, 
  Sliders, 
  History, 
  MapPin, 
  Menu, 
  X
} from 'lucide-react';

export default function Navbar() {
  const router = useRouter();
  const pathname = usePathname();
  const { user, logout } = useAuthStore();
  const { items, getTotalItems, loadCart } = useCartStore();
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [mounted, setMounted] = useState(false);

  // Automatically sync the user's specific cart upon login or user change
  useEffect(() => {
    loadCart(user?.id);
  }, [user?.id, loadCart]);

  useEffect(() => {
    setMounted(true);
    const handleScroll = () => {
      if (window.scrollY > 10) {
        setScrolled(true);
      } else {
        setScrolled(false);
      }
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  if (!mounted) return null;

  const handleLogout = () => {
    logout();
    router.push('/');
  };

  const totalItems = getTotalItems();

  return (
    <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
      scrolled 
        ? 'bg-black/80 backdrop-blur-md border-b border-zinc-900 shadow-md py-2.5' 
        : 'bg-zinc-950/70 backdrop-blur-sm border-b border-zinc-900/50 py-3.5'
    }`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-10">
          
          {/* Logo */}
          <Link href="/" className="flex items-center space-x-2.5 group">
            <div className="bg-orange-500/10 border border-orange-500/20 p-1.5 rounded-xl text-orange-500 transition-transform duration-300 group-hover:rotate-6">
              <ChefHat className="h-5.5 w-5.5" />
            </div>
            <span className="text-lg font-black tracking-tight text-white">
              Bite<span className="text-orange-500">Dash</span>
            </span>
          </Link>

          {/* Location Details (Minimalist) */}
          <div className="hidden md:flex items-center space-x-1.5 text-[11px] text-zinc-400 font-medium pl-4 border-l border-zinc-900">
            <MapPin className="h-3.5 w-3.5 text-zinc-500" />
            <span>Kolkata, WB</span>
          </div>

          {/* Desktop Navigation Links */}
          <div className="hidden md:flex items-center space-x-6">
            <Link 
              href="/" 
              className={`text-xs font-semibold uppercase tracking-wider transition-colors hover:text-white ${
                pathname === '/' ? 'text-orange-500' : 'text-zinc-400'
              }`}
            >
              Browse
            </Link>

            {/* Role-Specific Dashboards */}
            {user && user.role === 'admin' && (
              <Link 
                href="/dashboard/admin" 
                className={`flex items-center space-x-1.5 text-xs font-semibold uppercase tracking-wider transition-colors hover:text-white ${
                  pathname.startsWith('/dashboard/admin') ? 'text-orange-500' : 'text-zinc-400'
                }`}
              >
                <Sliders className="h-3.5 w-3.5" />
                <span>Admin Console</span>
              </Link>
            )}

            {user && user.role === 'owner' && (
              <Link 
                href="/dashboard/owner" 
                className={`flex items-center space-x-1.5 text-xs font-semibold uppercase tracking-wider transition-colors hover:text-white ${
                  pathname.startsWith('/dashboard/owner') ? 'text-orange-500' : 'text-zinc-400'
                }`}
              >
                <ChefHat className="h-3.5 w-3.5" />
                <span>Restaurant Dashboard</span>
              </Link>
            )}

            {user && user.role === 'user' && (
              <Link 
                href="/orders" 
                className={`flex items-center space-x-1.5 text-xs font-semibold uppercase tracking-wider transition-colors hover:text-white ${
                  pathname === '/orders' ? 'text-orange-500' : 'text-zinc-400'
                }`}
              >
                <History className="h-3.5 w-3.5" />
                <span>My Orders</span>
              </Link>
            )}
          </div>

          {/* Right Action Items */}
          <div className="hidden md:flex items-center space-x-4">
            {/* Cart Link (Only for Logged In Customers) */}
            {user && user.role === 'user' && (
              <Link 
                href="/cart" 
                className="relative p-2 rounded-xl bg-zinc-900 border border-zinc-800 text-zinc-300 hover:text-white hover:bg-zinc-850 transition-all"
              >
                <ShoppingBag className="h-4.5 w-4.5" />
                {totalItems > 0 && (
                  <span className="absolute -top-1.5 -right-1.5 bg-orange-600 text-white font-bold rounded-full text-[9px] w-4.5 h-4.5 flex items-center justify-center border border-zinc-950">
                    {totalItems}
                  </span>
                )}
              </Link>
            )}

            {/* Auth Buttons */}
            {user ? (
              <div className="flex items-center space-x-3 bg-zinc-900 pl-3 pr-2 py-1.5 rounded-xl border border-zinc-800">
                <div className="flex flex-col text-right">
                  <span className="text-xs font-semibold text-zinc-200 truncate max-w-[100px]">{user.name}</span>
                  <span className="text-[9px] font-black uppercase text-orange-500 tracking-wider">
                    {user.role}
                  </span>
                </div>
                <div className="w-7 h-7 rounded-lg bg-zinc-800 border border-zinc-700 text-zinc-100 flex items-center justify-center font-bold text-xs uppercase">
                  {user.name.charAt(0)}
                </div>
                <button 
                  onClick={handleLogout}
                  className="p-1.5 text-zinc-500 hover:text-red-400 rounded hover:bg-zinc-800 transition-colors"
                  title="Logout"
                >
                  <LogOut className="h-3.5 w-3.5" />
                </button>
              </div>
            ) : (
              <div className="flex items-center space-x-3">
                <Link 
                  href="/login" 
                  className="text-xs font-bold uppercase tracking-wider text-zinc-400 hover:text-white transition-colors"
                >
                  Sign In
                </Link>
                <Link 
                  href="/register" 
                  className="px-3.5 py-2 bg-orange-600 hover:bg-orange-500 text-white text-xs font-bold uppercase tracking-wider rounded-xl transition-all shadow-sm"
                >
                  Register
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="md:hidden flex items-center space-x-3">
            {user && user.role === 'user' && (
              <Link 
                href="/cart" 
                className="relative p-2 rounded-xl bg-zinc-900 border border-zinc-800 text-zinc-300"
              >
                <ShoppingBag className="h-4.5 w-4.5" />
                {totalItems > 0 && (
                  <span className="absolute -top-1.5 -right-1.5 bg-orange-600 text-white text-[9px] w-4 h-4 rounded-full flex items-center justify-center font-bold">
                    {totalItems}
                  </span>
                )}
              </Link>
            )}
            <button 
              onClick={() => setIsOpen(!isOpen)}
              className="p-2 rounded-xl bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-white"
            >
              {isOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>

        </div>
      </div>

      {/* Mobile Drawer */}
      {isOpen && (
        <div className="md:hidden px-4 pt-2.5 pb-4 bg-zinc-950 border-b border-zinc-900 space-y-2">
          <Link 
            href="/" 
            className="block px-3 py-2 rounded-xl text-sm font-semibold text-zinc-300 hover:bg-zinc-900 hover:text-white"
            onClick={() => setIsOpen(false)}
          >
            Browse Restaurants
          </Link>
          
          {user && user.role === 'admin' && (
            <Link 
              href="/dashboard/admin" 
              className="block px-3 py-2 rounded-xl text-sm font-semibold text-orange-400 hover:bg-zinc-900"
              onClick={() => setIsOpen(false)}
            >
              Admin Dashboard
            </Link>
          )}

          {user && user.role === 'owner' && (
            <Link 
              href="/dashboard/owner" 
              className="block px-3 py-2 rounded-xl text-sm font-semibold text-orange-400 hover:bg-zinc-900"
              onClick={() => setIsOpen(false)}
            >
              Owner Dashboard
            </Link>
          )}

          {user && user.role === 'user' && (
            <Link 
              href="/orders" 
              className="block px-3 py-2 rounded-xl text-sm font-semibold text-zinc-300 hover:bg-zinc-900"
              onClick={() => setIsOpen(false)}
            >
              My Orders
            </Link>
          )}

          {user ? (
            <div className="pt-4 border-t border-zinc-900">
              <div className="flex items-center space-x-3 px-3 mb-3">
                <div className="w-8 h-8 rounded-lg bg-zinc-800 border border-zinc-700 text-white flex items-center justify-center font-bold uppercase">
                  {user.name.charAt(0)}
                </div>
                <div>
                  <p className="text-xs font-semibold text-white leading-none">{user.name}</p>
                  <p className="text-[9px] uppercase font-bold text-orange-500 tracking-wider mt-1">{user.role}</p>
                </div>
              </div>
              <button 
                onClick={() => { setIsOpen(false); handleLogout(); }}
                className="w-full flex items-center justify-center space-x-2 px-3 py-2 rounded-xl text-xs font-bold uppercase bg-red-950/20 border border-red-900/30 text-red-400 hover:bg-red-900/30 transition-colors"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>Logout</span>
              </button>
            </div>
          ) : (
            <div className="pt-4 border-t border-zinc-900 flex flex-col space-y-2">
              <Link 
                href="/login" 
                className="w-full py-2 text-center text-xs font-semibold text-zinc-400 hover:text-white rounded-xl hover:bg-zinc-900 transition-colors border border-transparent"
                onClick={() => setIsOpen(false)}
              >
                Sign In
              </Link>
              <Link 
                href="/register" 
                className="w-full py-2 text-center bg-orange-600 text-white text-xs font-semibold rounded-xl hover:bg-orange-500 transition-colors shadow-sm"
                onClick={() => setIsOpen(false)}
              >
                Register
              </Link>
            </div>
          )}
        </div>
      )}
    </nav>
  );
}
