
"use client";

import React, { useState, useEffect } from 'react';
import { categoriesService, MainCategory, SubCategory } from '@/services/categoriesService';
import EmptyState from '@/components/common/EmptyState';
import { LayoutGrid } from 'lucide-react';

const CategoriesPage = () => {
  const [categories, setCategories] = useState<MainCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        setLoading(true);
        setError(null);
        const data = await categoriesService.getAllCategories();
        setCategories(data);
      } catch (err) {
        setError('Failed to load categories');
        console.error('Error fetching categories:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchCategories();
  }, []);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading categories...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center py-12">
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-4">
            <p className="text-red-800">{error}</p>
          </div>
          <button
            onClick={() => window.location.reload()}
            className="bg-blue-600 text-white px-6 py-2 rounded-lg font-bold hover:bg-blue-700 transition"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 animate-in fade-in duration-500">
      <div className="text-center mb-12">
        <h1 className="text-3xl md:text-4xl font-black text-ray-black dark:text-white mb-4">جميع الأقسام</h1>
        <p className="text-gray-500 dark:text-gray-400 max-w-2xl mx-auto">
            استكشف جميع الفئات والأنشطة المتاحة على منصة راي.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {categories.map((cat: MainCategory) => (
        <div key={cat.id} className="bg-white dark:bg-gray-800 rounded-3xl p-6 border border-gray-100 dark:border-gray-700 shadow-sm hover:shadow-lg transition-all group">
            <div className="flex items-center gap-4 mb-6">
                <div className={`w-16 h-16 ${cat.color} dark:bg-opacity-20 rounded-2xl flex items-center justify-center group-hover:scale-110 transition duration-300`}>
                    <span className="text-2xl">{cat.icon}</span>
                </div>
                <div>
                    <h3 className="text-xl font-bold text-gray-900 dark:text-white group-hover:text-ray-blue dark:group-hover:text-ray-gold transition">{cat.name}</h3>
                    <p className="text-sm text-gray-500 dark:text-gray-400">{cat.subCategories.length} تخصصات</p>
                </div>
            </div>
            
            <div className="space-y-2">
                {cat.subCategories.map((sub: SubCategory) => (
                    <button 
                        key={sub.id} 
                        onClick={() => {/* Navigate to search */}}
                        className="block w-full text-right px-4 py-2 rounded-xl text-sm font-medium text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 hover:text-ray-blue dark:hover:text-ray-gold transition"
                    >
                        {sub.name}
                    </button>
                ))}
            </div>
        </div>
        ))}
      </div>

      {categories.length === 0 && (
        <EmptyState 
            icon={LayoutGrid}
            title="لا توجد أقسام"
            description="لم يتم العثور على أي أقسام في الوقت الحالي."
        />
      )}
    </div>
  );
}

export default CategoriesPage;
