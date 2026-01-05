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

// Static categories (could be moved to API)
const categories = [
  { id: 'all', name: 'جميع الفئات' },
  { id: 'electronics', name: 'إلكترونيات' },
  { id: 'food', name: 'مواد غذائية' },
  { id: 'clothing', name: 'ملابس' },
  { id: 'furniture', name: 'أثاث' },
  { id: 'construction', name: 'مواد بناء' },
  { id: 'medical', name: 'مستلزمات طبية' },
  { id: 'other', name: 'أخرى' }
];

const sortOptions = [
  { id: 'relevance', name: 'الصلة', icon: ArrowUpDown },
  { id: 'rating', name: 'التقييم', icon: Star },
  { id: 'name', name: 'الاسم', icon: Users },
  { id: 'newest', name: 'الأحدث', icon: Clock }
];


export default function SuppliersPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const createdId = searchParams.get('created');
  const [showAdvancedFilters, setShowAdvancedFilters] = React.useState(false);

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

  const searchTerm = filters.query;
  const setSearchTerm = React.useCallback(
    (value: string) => updateFilter('query', value),
    [updateFilter]
  );

  const handleContactSupplier = (supplier: Supplier) => {
    router.push(`/suppliers/${supplier._id}`);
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
                <Users className="w-6 h-6 text-blue-600" />
                <h1 className="text-xl font-bold text-gray-900">الموردين</h1>
              </div>
            </div>
            <button
              onClick={() => router.push('/suppliers/register')}
              className="bg-blue-600 text-white px-4 py-2 rounded-lg font-bold hover:bg-blue-700 transition"
            >
              سجل كمورد
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="bg-gradient-to-r from-blue-600 to-blue-800 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h2 className="text-3xl font-bold mb-4">منصة الموردين الموثوقين</h2>
            <p className="text-blue-100 text-lg mb-8">
              تواصل مع أفضل الموردين في مصر. أكثر من 500 مورد موثوق في مختلف المجالات
            </p>
            
            {/* Search Bar */}
            <div className="max-w-2xl mx-auto">
              <div className="relative">
                <Search className="absolute right-3 top-3 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  placeholder="ابحث عن مورد أو منتج..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pr-10 pl-4 py-3 rounded-lg text-gray-900 placeholder-gray-500"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Filters Section */}
      <section className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4 overflow-x-auto">
              <Filter className="w-5 h-5 text-gray-600" />
              {categories.map(category => (
                <button
                  key={category.id}
                  onClick={() => updateFilter('category', category.id)}
                  className={`px-4 py-2 rounded-lg font-bold transition whitespace-nowrap ${
                    filters.category === category.id
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {category.name}
                </button>
              ))}
            </div>
            
            <div className="flex items-center gap-2">
              <button
                onClick={() => setShowAdvancedFilters(!showAdvancedFilters)}
                className="flex items-center gap-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition"
              >
                <SlidersHorizontal className="w-4 h-4" />
                فلاتر متقدمة
              </button>
              
              <div className="flex items-center gap-1">
                {sortOptions.map(option => (
                  <button
                    key={option.id}
                    onClick={() => handleSortChange(option.id)}
                    className={`p-2 rounded transition ${
                      filters.sortBy === option.id
                        ? 'bg-blue-100 text-blue-600'
                        : 'text-gray-600 hover:bg-gray-100'
                    }`}
                    title={option.name}
                  >
                    <option.icon className="w-4 h-4" />
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Advanced Filters */}
          {showAdvancedFilters && (
            <div className="mt-4 p-4 bg-gray-50 rounded-lg">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">الموقع</label>
                  <input
                    type="text"
                    placeholder="المدينة أو المنطقة..."
                    value={filters.location}
                    onChange={(e) => updateFilter('location', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    الحد الأدنى للتقييم ({filters.rating})
                  </label>
                  <input
                    type="range"
                    min="0"
                    max="5"
                    step="0.5"
                    value={filters.rating}
                    onChange={(e) => updateFilter('rating', parseFloat(e.target.value))}
                    className="w-full"
                  />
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
                    الموردين الموثوقين فقط
                  </label>
                </div>
              </div>
              
              <div className="mt-4 flex justify-end">
                <button
                  onClick={resetFilters}
                  className="px-4 py-2 text-gray-600 hover:text-gray-900 transition"
                >
                  إعادة تعيين الفلاتر
                </button>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Results Summary */}
      <section className="bg-gray-50 border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-600">
              {loading ? 'جاري البحث...' : `تم العثور على ${total} مورد`}
            </p>
            {total > 0 && (
              <p className="text-sm text-gray-600">
                ترتيب حسب: {sortOptions.find(o => o.id === filters.sortBy)?.name}
              </p>
            )}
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
          ) : (
            <>
              {createdId && (
                <div className="mb-6 bg-green-50 border border-green-200 rounded-lg p-4">
                  <p className="text-green-900 font-bold">تم تسجيل المورد بنجاح</p>
                  <p className="text-green-800 text-sm mt-1">ستجد المورد الجديد مميز باللون الأخضر داخل القائمة.</p>
                </div>
              )}
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {suppliers.map(supplier => (
                  <div
                    key={supplier._id}
                    className={`bg-white rounded-xl shadow-lg hover:shadow-xl transition p-6 ${
                      createdId && supplier._id === createdId ? 'ring-2 ring-green-400 shadow-green-100' : ''
                    }`}
                  >
                    {/* Header */}
                    <div className="flex justify-between items-start mb-4">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                          <Building2 className="w-6 h-6 text-blue-600" />
                        </div>
                        <div>
                          <h3 className="font-bold text-gray-900">{supplier.name}</h3>
                          {supplier.verified && (
                            <span className="inline-flex items-center gap-1 text-xs bg-green-100 text-green-800 px-2 py-1 rounded-full">
                              <Star className="w-3 h-3" />
                              موثوق
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="text-left">
                        <div className="flex items-center gap-1">
                          <Star className="w-4 h-4 text-yellow-500" />
                          <span className="font-bold text-gray-900">{supplier.rating}</span>
                        </div>
                      </div>
                    </div>

                    {/* Description */}
                    <p className="text-gray-600 text-sm mb-4">{supplier.description}</p>

                    {/* Products */}
                    <div className="mb-4">
                      <p className="text-sm font-bold text-gray-700 mb-2">المنتجات:</p>
                      <div className="flex flex-wrap gap-1">
                        {supplier.products.map((product, index) => (
                          <span key={index} className="text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded">
                            {product}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Info */}
                    <div className="space-y-2 text-sm text-gray-600 mb-4">
                      <div className="flex items-center gap-2">
                        <MapPin className="w-4 h-4" />
                        <span>{supplier.location}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Truck className="w-4 h-4" />
                        <span>توصيل خلال {supplier.delivery}</span>
                      </div>
                    </div>

                    {/* Contact Button */}
                    <button
                      onClick={() => handleContactSupplier(supplier)}
                      className="w-full bg-blue-600 text-white py-2 rounded-lg font-bold hover:bg-blue-700 transition flex items-center justify-center gap-2"
                    >
                      تواصل مع المورد
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>

              {/* Load More Button */}
              {hasMore && (
                <div className="mt-8 text-center">
                  <button
                    onClick={loadMore}
                    disabled={loading}
                    className="bg-blue-600 text-white px-6 py-3 rounded-lg font-bold hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {loading ? 'جاري التحميل...' : 'تحميل المزيد'}
                  </button>
                </div>
              )}

              {suppliers.length === 0 && !loading && (
                <div className="text-center py-12">
                  <Users className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                  <h3 className="text-xl font-bold text-gray-900 mb-2">لم يتم العثور على موردين</h3>
                  <p className="text-gray-600">حاول تغيير معايير البحث أو الفئة</p>
                </div>
              )}
            </>
          )}
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-blue-50 py-12">
        <div className="max-w-4xl mx-auto text-center px-4">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">
            هل أنت مورد؟ انضم لمنصتنا
          </h2>
          <p className="text-gray-600 mb-6">
            انضم إلى أكثر من 500 مورد ووصل إلى آلاف التجار في جميع أنحاء مصر
          </p>
          <button
            onClick={() => router.push('/suppliers/register')}
            className="bg-blue-600 text-white px-8 py-3 rounded-lg font-bold hover:bg-blue-700 transition"
          >
            سجل كمورد الآن
          </button>
        </div>
      </section>
    </div>
  );
}
