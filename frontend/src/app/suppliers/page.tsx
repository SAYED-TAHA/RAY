"use client";

import React from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { 
  Users, Search, Filter, Star, MapPin, Phone, Mail, 
  ChevronRight, Building2, Package, Truck, Clock, 
  SlidersHorizontal, ArrowUpDown, Check
} from 'lucide-react';
import { suppliersService, Supplier } from '@/services/suppliersService';
import { useAdvancedSearch } from '@/hooks/useAdvancedSearch';
import { searchCache, SimpleCache } from '@/utils/cache';

const categories = [
  { id: 'all', name: 'جميع الفئات' },
  { id: 'electronics', name: 'إلكترونيات' },
  { id: 'food', name: 'مواد غذائية' },
  { id: 'clothing', name: 'ملابس' },
  { id: 'medical', name: 'مستلزمات طبية' },
  { id: 'construction', name: 'مواد بناء' },
  { id: 'furniture', name: 'أثاث' },
  { id: 'cosmetics', name: 'مستحضرات تجميل' },
  { id: 'cleaning', name: 'مواد تنظيف' },
  { id: 'other', name: 'أخرى' }
];

const sortOptions = [
  { id: 'relevance', name: 'الصلة' },
  { id: 'rating', name: 'التقييم' },
  { id: 'newest', name: 'الأحدث' },
  { id: 'name', name: 'الاسم' }
];

export default function SuppliersPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const createdId = searchParams.get('created');
  const [showAdvancedFilters, setShowAdvancedFilters] = React.useState(false);

  // Advanced search with caching
  const {
    filters,
    results: suppliers,
    loading,
    total,
    hasMore,
    updateFilter,
    resetFilters,
    loadMore
  } = useAdvancedSearch<Supplier>({
    searchFunction: async (filters, page) => {
      const cacheKey = SimpleCache.generateKey('suppliers-search', { ...filters, page });
      
      // Try cache first
      const cached = searchCache.get<{ data: Supplier[]; total: number; hasMore: boolean }>(cacheKey);
      if (cached) {
        return cached;
      }

      // Fetch from API
      const response = await suppliersService.getSuppliers();
      const filtered = response.data.filter(supplier => {
        const matchesQuery = !filters.query || 
          supplier.name.toLowerCase().includes(filters.query.toLowerCase()) ||
          supplier.description.toLowerCase().includes(filters.query.toLowerCase());
        const matchesCategory = filters.category === 'all' || supplier.category === filters.category;
        const matchesRating = supplier.rating >= filters.rating;
        const matchesVerified = !filters.verified || supplier.verified === filters.verified;
        const matchesLocation = !filters.location || 
          supplier.location.toLowerCase().includes(filters.location.toLowerCase());

        return matchesQuery && matchesCategory && matchesRating && matchesVerified && matchesLocation;
      });

      // Sort results
      const sorted = [...filtered].sort((a, b) => {
        switch (filters.sortBy) {
          case 'rating':
            return filters.sortOrder === 'desc' ? b.rating - a.rating : a.rating - b.rating;
          case 'name':
            return filters.sortOrder === 'desc' ? 
              b.name.localeCompare(a.name) : a.name.localeCompare(b.name);
          case 'newest':
            const aTime = a.createdAt ? new Date(a.createdAt).getTime() : 0;
            const bTime = b.createdAt ? new Date(b.createdAt).getTime() : 0;
            return filters.sortOrder === 'desc' ? bTime - aTime : aTime - bTime;
          default: // relevance
            return 0;
        }
      });

      const pageSize = 20;
      const startIndex = (page - 1) * pageSize;
      const paginatedData = sorted.slice(startIndex, startIndex + pageSize);

      const result = {
        data: paginatedData,
        total: sorted.length,
        hasMore: startIndex + pageSize < sorted.length
      };

      // Cache result for 2 minutes
      searchCache.set(cacheKey, result, 2 * 60 * 1000);
      return result;
    },
    initialFilters: {
      query: '',
      category: 'all',
      location: '',
      rating: 0,
      verified: false,
      sortBy: 'relevance',
      sortOrder: 'desc'
    },
    debounceMs: 300
  });

  const handleContactSupplier = (supplier: Supplier) => {
    router.push(`/suppliers/${supplier.id}`);
  };

  const handleSortChange = (sortBy: string) => {
    const currentOrder = filters.sortBy === sortBy && filters.sortOrder === 'desc' ? 'asc' : 'desc';
    updateFilter('sortBy', sortBy as any);
    updateFilter('sortOrder', currentOrder as any);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white">
      {/* Header */}
      <header className="bg-white shadow-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-3">
              <button 
                onClick={() => router.push('/systems')}
                className="text-gray-600 hover:text-gray-900 transition"
              >
                ← العودة
              </button>
              <div className="flex items-center gap-2">
                <Building2 className="w-5 h-5 text-blue-600" />
                <h1 className="text-xl font-bold text-gray-900">الموردون</h1>
              </div>
            </div>
            <div className="text-sm text-gray-500">
              {total > 0 && `${total} مورد`}
            </div>
          </div>
        </div>
      </header>

      {/* Success Banner */}
      {createdId && (
        <div className="bg-green-50 border-b border-green-200 px-4 py-3">
          <div className="max-w-7xl mx-auto flex items-center gap-3">
            <div className="w-2 h-2 bg-green-500 rounded-full"></div>
            <p className="text-green-800 font-medium">تم إضافة المورد بنجاح!</p>
          </div>
        </div>
      )}

      {/* Search Section */}
      <section className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="text-center mb-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-2">ابحث عن الموردين</h2>
            <p className="text-gray-600">اكتشف أفضل الموردين لمنتجاتك</p>
          </div>
          
          {/* Search Bar */}
          <div className="max-w-2xl mx-auto mb-6">
            <div className="relative">
              <Search className="absolute right-3 top-3 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="ابحث عن مورد أو منتج..."
                value={filters.query}
                onChange={(e) => updateFilter('query', e.target.value)}
                className="w-full pr-10 pl-4 py-3 rounded-lg text-gray-900 placeholder-gray-500 border border-gray-300 focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
              />
            </div>
          </div>

          {/* Quick Filters */}
          <div className="flex flex-wrap gap-3 justify-center mb-4">
            <select
              value={filters.category}
              onChange={(e) => updateFilter('category', e.target.value)}
              className="px-4 py-2 rounded-lg border border-gray-300 focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
            >
              {categories.map(category => (
                <option key={category.id} value={category.id}>{category.name}</option>
              ))}
            </select>

            <button
              onClick={() => setShowAdvancedFilters(!showAdvancedFilters)}
              className="flex items-center gap-2 px-4 py-2 rounded-lg border border-gray-300 hover:border-gray-400 transition"
            >
              <SlidersHorizontal className="w-4 h-4" />
              <span>فلاتر متقدمة</span>
            </button>

            <select
              value={`${filters.sortBy}-${filters.sortOrder}`}
              onChange={(e) => {
                const [sortBy] = e.target.value.split('-');
                handleSortChange(sortBy);
              }}
              className="px-4 py-2 rounded-lg border border-gray-300 focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
            >
              {sortOptions.map(option => (
                <option key={option.id} value={`${option.id}-${filters.sortOrder}`}>
                  {option.name} {filters.sortOrder === 'desc' ? '↓' : '↑'}
                </option>
              ))}
            </select>

            <button
              onClick={resetFilters}
              className="px-4 py-2 rounded-lg border border-gray-300 hover:border-gray-400 transition"
            >
              إعادة تعيين
            </button>
          </div>

          {/* Advanced Filters */}
          {showAdvancedFilters && (
            <div className="bg-gray-50 rounded-lg p-4 mb-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">الموقع</label>
                  <input
                    type="text"
                    placeholder="المدينة أو المنطقة"
                    value={filters.location}
                    onChange={(e) => updateFilter('location', e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-gray-300 focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">أقل تقييم</label>
                  <select
                    value={filters.rating}
                    onChange={(e) => updateFilter('rating', Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-lg border border-gray-300 focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                  >
                    <option value={0}>الكل</option>
                    <option value={3}>3 نجوم فأكثر</option>
                    <option value={4}>4 نجوم فأكثر</option>
                    <option value={5}>5 نجوم فقط</option>
                  </select>
                </div>

                <div className="flex items-center">
                  <input
                    type="checkbox"
                    id="verified"
                    checked={filters.verified}
                    onChange={(e) => updateFilter('verified', e.target.checked)}
                    className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                  />
                  <label htmlFor="verified" className="mr-2 text-sm font-medium text-gray-700">
                    الموردون الموثقون فقط
                  </label>
                </div>
              </div>
            </div>
          )}

          {/* Results Summary */}
          <div className="text-center text-sm text-gray-600">
            {loading ? 'جاري البحث...' : 
             total > 0 ? `تم العثور على ${total} مورد` : 
             'لم يتم العثور على موردين'}
          </div>
        </div>
      </section>

      {/* Suppliers Grid */}
      <section className="py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {loading && suppliers.length === 0 ? (
            <div className="text-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
              <p className="text-gray-600">جاري تحميل الموردين...</p>
            </div>
          ) : suppliers.length === 0 ? (
            <div className="text-center py-12">
              <Users className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">لا يوجد موردين</h3>
              <p className="text-gray-600 mb-4">لم يتم العثور على موردين يطابقون معايير البحث</p>
              <button
                onClick={resetFilters}
                className="bg-blue-600 text-white px-6 py-2 rounded-lg font-medium hover:bg-blue-700 transition"
              >
                إعادة تعيين الفلاتر
              </button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {suppliers.map((supplier) => (
                  <div
                    key={supplier.id}
                    className={`bg-white rounded-xl border border-gray-200 shadow-sm hover:shadow-lg transition-all duration-200 ${
                      createdId === supplier.id ? 'ring-2 ring-green-500 ring-opacity-50' : ''
                    }`}
                  >
                    <div className="p-6">
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex-1">
                          <h3 className="text-lg font-bold text-gray-900 mb-1">{supplier.name}</h3>
                          <div className="flex items-center gap-2 text-sm text-gray-600">
                            <MapPin className="w-4 h-4" />
                            <span>{supplier.location}</span>
                          </div>
                        </div>
                        <div className="flex items-center gap-1">
                          <Star className="w-4 h-4 text-yellow-400 fill-current" />
                          <span className="text-sm font-medium">{supplier.rating}</span>
                        </div>
                      </div>

                      <p className="text-gray-600 text-sm mb-4 line-clamp-2">{supplier.description}</p>

                      <div className="flex flex-wrap gap-2 mb-4">
                        {supplier.products?.slice(0, 3).map((product: string, index: number) => (
                          <span
                            key={index}
                            className="px-2 py-1 bg-blue-50 text-blue-700 text-xs rounded-full"
                          >
                            {product}
                          </span>
                        ))}
                        {supplier.products && supplier.products.length > 3 && (
                          <span className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded-full">
                            +{supplier.products.length - 3}
                          </span>
                        )}
                      </div>

                      <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                        <div className="flex items-center gap-3 text-sm text-gray-600">
                          <div className="flex items-center gap-1">
                            <Phone className="w-4 h-4" />
                            <span>{supplier.phone}</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <Mail className="w-4 h-4" />
                            <span>{supplier.email}</span>
                          </div>
                        </div>
                        <button
                          onClick={() => handleContactSupplier(supplier)}
                          className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 transition"
                        >
                          <span>تواصل</span>
                          <ChevronRight className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Load More Button */}
              {hasMore && (
                <div className="text-center mt-8">
                  <button
                    onClick={loadMore}
                    disabled={loading}
                    className="bg-blue-600 text-white px-8 py-3 rounded-lg font-medium hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {loading ? 'جاري التحميل...' : 'تحميل المزيد'}
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </section>
    </div>
  );
}
