"use client";

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { 
  Search, MapPin, Heart, ShoppingCart, Bell, Menu, X,
  User, Moon, Sun, ChevronDown, Clock, TrendingUp, Store,
  Percent, Trash2
} from 'lucide-react';
import { categoriesService, MainCategory } from '@/services/categoriesService';
import CartIcon from '@/components/common/CartIcon';
import { fastCart, cartEvents } from '@/utils/performance';
import { useTheme } from '@/components/common/useTheme';

interface HeaderProps {
  activeSystem?: string | null;
  onCategorySelect?: (categoryId: string) => void;
  goHome?: () => void;
  onNavigate?: (view: string, params?: any) => void;
  onAuth?: () => void;
  onSystemToggle?: () => void;
  showSystemToggle?: boolean;
  user?: any;
  onLogout?: () => void;
  cart?: any[];
  onCartUpdate?: (cart: any[]) => void;
  favorites?: any[];
  onFavoritesUpdate?: (favorites: any[]) => void;
  notifications?: any[];
  onNotificationsUpdate?: (notifications: any[]) => void;
}

const Header: React.FC<HeaderProps> = ({
  activeSystem,
  onCategorySelect,
  goHome,
  onNavigate,
  onAuth,
  onSystemToggle,
  showSystemToggle = false,
  user,
  onLogout,
  cart = [],
  onCartUpdate,
  favorites = [],
  onFavoritesUpdate,
  notifications = [],
  onNotificationsUpdate
}) => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isCategoriesOpen, setIsCategoriesOpen] = useState(false);
  const [showBackToTop, setShowBackToTop] = useState(false);
  const [cartCount, setCartCount] = useState(0);
  const [categories, setCategories] = useState<MainCategory[]>([]);
  
  const searchRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);
  const notificationsRef = useRef<HTMLDivElement>(null);
  const categoriesRef = useRef<HTMLDivElement>(null);

  const { theme, toggleTheme } = useTheme();

  // Handle scroll effects
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
      setShowBackToTop(window.scrollY > 500);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Handle click outside for dropdowns
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setIsSearchOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(event.target as Node)) {
        setIsProfileOpen(false);
      }
      if (notificationsRef.current && !notificationsRef.current.contains(event.target as Node)) {
        setIsNotificationsOpen(false);
      }
      if (categoriesRef.current && !categoriesRef.current.contains(event.target as Node)) {
        setIsCategoriesOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Cart count effect
  useEffect(() => {
    const totalItems = cart.reduce((sum: number, item: any) => sum + (item.quantity || 1), 0);
    setCartCount(totalItems);
  }, [cart]);

  // Load categories
  useEffect(() => {
    const loadCategories = async () => {
      try {
        const data = await categoriesService.getAllCategories();
        setCategories(data);
      } catch (err) {
        console.error('Failed to load categories in header:', err);
      }
    };
    loadCategories();
  }, []);

  // Search functionality
  const handleSearch = useCallback((query: string) => {
    setSearchQuery(query);
    if (query.length > 2) {
      // Implement search logic here
      console.log('Searching for:', query);
    }
  }, []);

  // Category selection
  const handleCategorySelect = useCallback((categoryId: string) => {
    setIsCategoriesOpen(false);
    setIsMobileMenuOpen(false);
    onCategorySelect?.(categoryId);
  }, [onCategorySelect]);

  // Cart operations
  const handleAddToCart = useCallback((item: any) => {
    const updatedCart = fastCart.addItem(cart, item);
    onCartUpdate?.(updatedCart);
    cartEvents.emit('cart:updated', updatedCart);
  }, [cart, onCartUpdate]);

  const handleRemoveFromCart = useCallback((itemId: string) => {
    const updatedCart = fastCart.removeItem(cart, itemId);
    onCartUpdate?.(updatedCart);
    cartEvents.emit('cart:updated', updatedCart);
  }, [cart, onCartUpdate]);

  const handleClearCart = useCallback(() => {
    onCartUpdate?.([]);
    cartEvents.emit('cart:cleared');
  }, [onCartUpdate]);

  // Favorites operations
  const handleToggleFavorite = useCallback((item: any) => {
    const isFavorited = favorites.some((fav: any) => fav.id === item.id);
    let updatedFavorites;
    
    if (isFavorited) {
      updatedFavorites = favorites.filter((fav: any) => fav.id !== item.id);
    } else {
      updatedFavorites = [...favorites, item];
    }
    
    onFavoritesUpdate?.(updatedFavorites);
  }, [favorites, onFavoritesUpdate]);

  // Notification operations
  const handleMarkNotificationRead = useCallback((notificationId: string) => {
    const updatedNotifications = notifications.map((notif: any) =>
      notif.id === notificationId ? { ...notif, read: true } : notif
    );
    onNotificationsUpdate?.(updatedNotifications);
  }, [notifications, onNotificationsUpdate]);

  const handleClearAllNotifications = useCallback(() => {
    onNotificationsUpdate?.([]);
  }, [onNotificationsUpdate]);

  // Navigation helpers
  const handleNavigate = useCallback((view: string, params?: any) => {
    setIsMobileMenuOpen(false);
    onNavigate?.(view, params);
  }, [onNavigate]);

  const scrollToTop = useCallback(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  return (
    <>
      {/* Main Header */}
      <header className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled 
          ? 'bg-white/95 dark:bg-gray-900/95 backdrop-blur-md shadow-lg border-b border-gray-200/50 dark:border-gray-700/50' 
          : 'bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm border-b border-gray-100/50 dark:border-gray-800/50'
      }`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            
            {/* Logo */}
            <div className="flex items-center gap-4">
              <button
                onClick={goHome}
                className="flex items-center gap-2 group transition-all duration-300 hover:scale-105"
              >
                <div className="w-10 h-10 bg-gradient-to-br from-ray-blue to-ray-purple rounded-xl flex items-center justify-center font-bold text-white shadow-lg group-hover:shadow-xl transition-shadow">
                  R
                </div>
                <span className="font-black text-xl text-gray-900 dark:text-white hidden sm:block">
                  راي
                </span>
              </button>

              {/* Categories Dropdown */}
              <div className="hidden lg:block" ref={categoriesRef}>
                <button
                  onClick={() => setIsCategoriesOpen(!isCategoriesOpen)}
                  className="flex items-center gap-2 px-4 py-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                >
                  <Store className="w-4 h-4" />
                  <span className="font-medium text-gray-700 dark:text-gray-300">الأقسام</span>
                  <ChevronDown className={`w-4 h-4 transition-transform ${isCategoriesOpen ? 'rotate-180' : ''}`} />
                </button>

                {/* Categories Dropdown Menu */}
                {isCategoriesOpen && (
                  <div className="absolute top-full left-0 mt-2 w-96 bg-white dark:bg-gray-800 rounded-xl shadow-2xl border border-gray-200 dark:border-gray-700 overflow-hidden">
                    <div className="p-4">
                      <h3 className="font-bold text-gray-900 dark:text-white mb-4">جميع الأقسام</h3>
                      <div className="grid grid-cols-2 gap-2">
                        {categories.map((category: MainCategory) => (
                          <button
                            key={category.id}
                            onClick={() => handleCategorySelect(category.id)}
                            className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors text-right"
                          >
                            <span className="text-2xl">{category.icon}</span>
                            <div className="text-right">
                              <p className="font-medium text-gray-900 dark:text-white text-sm">
                                {category.name}
                              </p>
                              <p className="text-xs text-gray-500 dark:text-gray-400">
                                {category.subCategories.length} فئة
                              </p>
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Search Bar */}
            <div className="hidden md:flex flex-1 max-w-2xl mx-8" ref={searchRef}>
              <div className="relative w-full">
                <input
                  type="text"
                  placeholder="البحث عن منتجات، متاجر، أو خدمات..."
                  value={searchQuery}
                  onChange={(e) => handleSearch(e.target.value)}
                  onFocus={() => setIsSearchOpen(true)}
                  className="w-full px-4 py-2 pl-10 pr-4 rounded-xl border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-ray-blue focus:border-transparent transition-all"
                />
                <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                
                {/* Search Results Dropdown */}
                {isSearchOpen && searchQuery.length > 2 && (
                  <div className="absolute top-full left-0 right-0 mt-2 bg-white dark:bg-gray-800 rounded-xl shadow-2xl border border-gray-200 dark:border-gray-700 max-h-96 overflow-y-auto">
                    {/* Search results would go here */}
                    <div className="p-4 text-center text-gray-500 dark:text-gray-400">
                      جاري البحث...
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Right Actions */}
            <div className="flex items-center gap-2">
              
              {/* Mobile Search Toggle */}
              <button
                onClick={() => setIsSearchOpen(!isSearchOpen)}
                className="md:hidden p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
              >
                <Search className="w-5 h-5 text-gray-600 dark:text-gray-400" />
              </button>

              {/* Theme Toggle */}
              <button
                onClick={toggleTheme}
                className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
              >
                {theme === 'dark' ? (
                  <Sun className="w-5 h-5 text-gray-600 dark:text-gray-400" />
                ) : (
                  <Moon className="w-5 h-5 text-gray-600 dark:text-gray-400" />
                )}
              </button>

              {/* Notifications */}
              <div className="relative" ref={notificationsRef}>
                <button
                  onClick={() => setIsNotificationsOpen(!isNotificationsOpen)}
                  className="relative p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                >
                  <Bell className="w-5 h-5 text-gray-600 dark:text-gray-400" />
                  {notifications.filter((n: any) => !n.read).length > 0 && (
                    <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
                  )}
                </button>

                {/* Notifications Dropdown */}
                {isNotificationsOpen && (
                  <div className="absolute top-full right-0 mt-2 w-80 bg-white dark:bg-gray-800 rounded-xl shadow-2xl border border-gray-200 dark:border-gray-700 overflow-hidden">
                    <div className="p-4 border-b border-gray-200 dark:border-gray-700">
                      <div className="flex items-center justify-between">
                        <h3 className="font-bold text-gray-900 dark:text-white">الإشعارات</h3>
                        <button
                          onClick={handleClearAllNotifications}
                          className="text-sm text-ray-blue hover:text-ray-blue-600"
                        >
                          مسح الكل
                        </button>
                      </div>
                    </div>
                    <div className="max-h-96 overflow-y-auto">
                      {notifications.length > 0 ? (
                        notifications.map((notification: any) => (
                          <div
                            key={notification.id}
                            className={`p-4 border-b border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700 cursor-pointer ${
                              !notification.read ? 'bg-blue-50 dark:bg-blue-900/20' : ''
                            }`}
                            onClick={() => handleMarkNotificationRead(notification.id)}
                          >
                            <p className="text-sm text-gray-900 dark:text-white">{notification.message}</p>
                            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                              {new Date(notification.createdAt).toLocaleString('ar-EG')}
                            </p>
                          </div>
                        ))
                      ) : (
                        <div className="p-8 text-center text-gray-500 dark:text-gray-400">
                          لا توجد إشعارات
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Favorites */}
              <button
                onClick={() => handleNavigate('favorites')}
                className="relative p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
              >
                <Heart className="w-5 h-5 text-gray-600 dark:text-gray-400" />
                {favorites.length > 0 && (
                  <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
                    {favorites.length}
                  </span>
                )}
              </button>

              {/* Cart */}
              <button
                onClick={() => setIsCartOpen(!isCartOpen)}
                className="relative p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
              >
                <ShoppingCart className="w-5 h-5 text-gray-600 dark:text-gray-400" />
                {cartCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-5 h-5 bg-ray-blue text-white text-xs rounded-full flex items-center justify-center">
                    {cartCount}
                  </span>
                )}
              </button>

              {/* User Profile */}
              {user ? (
                <div className="relative" ref={profileRef}>
                  <button
                    onClick={() => setIsProfileOpen(!isProfileOpen)}
                    className="flex items-center gap-2 p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                  >
                    <div className="w-8 h-8 bg-gradient-to-br from-ray-blue to-ray-purple rounded-full flex items-center justify-center text-white font-bold text-sm">
                      {user.name?.charAt(0) || 'U'}
                    </div>
                    <ChevronDown className={`w-4 h-4 transition-transform ${isProfileOpen ? 'rotate-180' : ''}`} />
                  </button>

                  {/* Profile Dropdown */}
                  {isProfileOpen && (
                    <div className="absolute top-full right-0 mt-2 w-64 bg-white dark:bg-gray-800 rounded-xl shadow-2xl border border-gray-200 dark:border-gray-700 overflow-hidden">
                      <div className="p-4 border-b border-gray-200 dark:border-gray-700">
                        <p className="font-bold text-gray-900 dark:text-white">{user.name}</p>
                        <p className="text-sm text-gray-500 dark:text-gray-400">{user.email}</p>
                      </div>
                      <div className="py-2">
                        <button
                          onClick={() => handleNavigate('profile')}
                          className="w-full px-4 py-2 text-right hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                        >
                          الملف الشخصي
                        </button>
                        <button
                          onClick={() => handleNavigate('orders')}
                          className="w-full px-4 py-2 text-right hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                        >
                          طلباتي
                        </button>
                        <button
                          onClick={() => handleNavigate('settings')}
                          className="w-full px-4 py-2 text-right hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                        >
                          الإعدادات
                        </button>
                        <hr className="my-2 border-gray-200 dark:border-gray-700" />
                        <button
                          onClick={onLogout}
                          className="w-full px-4 py-2 text-right hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors text-red-600 dark:text-red-400"
                        >
                          تسجيل الخروج
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <button
                  onClick={onAuth}
                  className="px-4 py-2 bg-ray-blue text-white rounded-lg hover:bg-ray-blue-600 transition-colors font-medium"
                >
                  تسجيل الدخول
                </button>
              )}

              {/* Mobile Menu Toggle */}
              <button
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="lg:hidden p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
              >
                {isMobileMenuOpen ? (
                  <X className="w-5 h-5 text-gray-600 dark:text-gray-400" />
                ) : (
                  <Menu className="w-5 h-5 text-gray-600 dark:text-gray-400" />
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Search Bar */}
        {isSearchOpen && (
          <div className="md:hidden px-4 pb-4">
            <div className="relative">
              <input
                type="text"
                placeholder="البحث..."
                value={searchQuery}
                onChange={(e) => handleSearch(e.target.value)}
                className="w-full px-4 py-2 pl-10 pr-4 rounded-xl border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-ray-blue focus:border-transparent"
                autoFocus
              />
              <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            </div>
          </div>
        )}
      </header>

      {/* Mobile Menu */}
      {isMobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 top-16 z-40 bg-white dark:bg-gray-900">
          <div className="p-4">
            <nav className="space-y-2">
              {categories.map((category: MainCategory) => (
                <button
                  key={category.id}
                  onClick={() => handleCategorySelect(category.id)}
                  className="w-full flex items-center gap-3 p-3 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                >
                  <span className="text-2xl">{category.icon}</span>
                  <div className="text-right flex-1">
                    <p className="font-medium text-gray-900 dark:text-white">{category.name}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      {category.subCategories.length} فئة
                    </p>
                  </div>
                </button>
              ))}
            </nav>
          </div>
        </div>
      )}

      {/* Back to Top Button */}
      {showBackToTop && (
        <button
          onClick={scrollToTop}
          className="fixed bottom-6 left-6 z-40 w-12 h-12 bg-ray-blue text-white rounded-full shadow-lg hover:bg-ray-blue-600 transition-all duration-300 hover:scale-110 flex items-center justify-center"
        >
          <ChevronDown className="w-6 h-6 rotate-180" />
        </button>
      )}

      {/* Cart Sidebar */}
      <CartSidebar
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cart={cart}
        onAddToCart={handleAddToCart}
        onRemoveFromCart={handleRemoveFromCart}
        onClearCart={handleClearCart}
        onCheckout={() => handleNavigate('checkout')}
      />
    </>
  );
};

// Cart Sidebar Component
const CartSidebar: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  cart: any[];
  onAddToCart: (item: any) => void;
  onRemoveFromCart: (itemId: string) => void;
  onClearCart: () => void;
  onCheckout: () => void;
}> = ({ isOpen, onClose, cart, onAddToCart, onRemoveFromCart, onClearCart, onCheckout }) => {
  const total = cart.reduce((sum: number, item: any) => sum + (item.price * (item.quantity || 1)), 0);

  return (
    <>
      {/* Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40"
          onClick={onClose}
        />
      )}

      {/* Sidebar */}
      <div className={`fixed top-0 right-0 h-full w-96 bg-white dark:bg-gray-900 shadow-2xl z-50 transform transition-transform duration-300 ${
        isOpen ? 'translate-x-0' : 'translate-x-full'
      }`}>
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700">
            <h2 className="font-bold text-gray-900 dark:text-white">السلة</h2>
            <button
              onClick={onClose}
              className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
            >
              <X className="w-5 h-5 text-gray-600 dark:text-gray-400" />
            </button>
          </div>

          {/* Items */}
          <div className="flex-1 overflow-y-auto p-4">
            {cart.length > 0 ? (
              <div className="space-y-4">
                {cart.map((item: any) => (
                  <div key={item.id} className="flex items-center gap-4 p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                    <img
                      src={item.image || '/api/placeholder/80/80'}
                      alt={item.name}
                      className="w-20 h-20 object-cover rounded-lg"
                    />
                    <div className="flex-1">
                      <h3 className="font-medium text-gray-900 dark:text-white">{item.name}</h3>
                      <p className="text-sm text-gray-500 dark:text-gray-400">{item.price} ج.م</p>
                      <div className="flex items-center gap-2 mt-2">
                        <button
                          onClick={() => onRemoveFromCart(item.id)}
                          className="w-8 h-8 rounded-lg bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
                        >
                          -
                        </button>
                        <span className="w-8 text-center">{item.quantity || 1}</span>
                        <button
                          onClick={() => onAddToCart(item)}
                          className="w-8 h-8 rounded-lg bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
                        >
                          +
                        </button>
                      </div>
                    </div>
                    <button
                      onClick={() => onRemoveFromCart(item.id)}
                      className="p-2 rounded-lg hover:bg-red-100 dark:hover:bg-red-900/20 transition-colors text-red-600 dark:text-red-400"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <ShoppingCart className="w-16 h-16 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
                <p className="text-gray-500 dark:text-gray-400">السلة فارغة</p>
              </div>
            )}
          </div>

          {/* Footer */}
          {cart.length > 0 && (
            <div className="border-t border-gray-200 dark:border-gray-700 p-4">
              <div className="flex items-center justify-between mb-4">
                <span className="font-bold text-gray-900 dark:text-white">المجموع:</span>
                <span className="font-bold text-xl text-ray-blue">{total} ج.م</span>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={onClearCart}
                  className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                >
                  تفريغ
                </button>
                <button
                  onClick={onCheckout}
                  className="flex-1 px-4 py-2 bg-ray-blue text-white rounded-lg hover:bg-ray-blue-600 transition-colors"
                >
                  إتمام الطلب
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default Header;
