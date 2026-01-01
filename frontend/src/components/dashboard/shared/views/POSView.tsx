"use client";

import React, { useEffect, useMemo, useState } from 'react';
import { AlertCircle, Banknote, CreditCard, Loader, Minus, Package, Plus, Search, ShoppingBag } from 'lucide-react';
import { BusinessType } from '../../config';
import { fetchProducts, Product } from '../../../../services/productsService';

interface POSViewProps {
  theme: any;
  type: BusinessType;
}

const POSView: React.FC<POSViewProps> = ({ theme, type }) => {
  const [cart, setCart] = useState<Array<{ product: Product; qty: number }>>([]);
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState<string>('الكل');
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
 
  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        setError(null);
        const res = await fetchProducts({ page: 1, limit: 60 });
        const list = Array.isArray(res?.products) ? res.products : [];
        setProducts(list);
      } catch (e) {
        console.error('Failed to load POS products:', e);
        setError('تعذر تحميل المنتجات حالياً');
        setProducts([]);
      } finally {
        setLoading(false);
      }
    };
 
    load();
  }, [type]);
 
  const categories = useMemo(() => {
    const set = new Set<string>();
    for (const p of products) {
      if (p.category) set.add(p.category);
    }
    return ['الكل', ...Array.from(set)];
  }, [products]);
 
  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      const nameOk = !q || String(p.name ?? '').toLowerCase().includes(q);
      const catOk = activeCategory === 'الكل' || String(p.category ?? '') === activeCategory;
      return nameOk && catOk;
    });
  }, [activeCategory, products, search]);

  const addToCart = (product: Product) => {
    setCart(prev => {
      const existing = prev.find(p => p.product._id === product._id);
      if (existing) {
        return prev.map(p => p.product._id === product._id ? {...p, qty: p.qty + 1} : p);
      }
      return [...prev, { product, qty: 1 }];
    });
  };

  const updateQty = (id: string, delta: number) => {
    setCart(prev => prev.map(p => {
      if (p.product._id === id) {
        const newQty = Math.max(0, p.qty + delta);
        return {...p, qty: newQty};
      }
      return p;
    }).filter(p => p.qty > 0));
  };

  const total = cart.reduce((sum, item) => sum + (Number(item.product.price ?? 0) * item.qty), 0);
  const tax = total * 0.14;

  return (
    <div className="flex flex-col lg:flex-row h-[calc(100vh-140px)] gap-6 animate-in fade-in slide-in-from-bottom-2">
      {/* Products Grid */}
      <div className="flex-1 bg-white rounded-2xl shadow-sm border border-gray-100 p-6 flex flex-col overflow-hidden">
        <div className="flex flex-col sm:flex-row gap-4 mb-6">
          <div className="relative flex-1">
             <Search className="absolute right-3 top-3 w-5 h-5 text-gray-400" />
             <input 
               type="text" 
               placeholder="بحث عن منتج..." 
               className="w-full bg-gray-50 border border-gray-200 rounded-xl py-2.5 pr-10 pl-4 focus:outline-none focus:border-ray-blue"
               value={search}
               onChange={e => setSearch(e.target.value)}
             />
          </div>
          <div className="flex gap-2 overflow-x-auto pb-2 sm:pb-0">
            {categories.map(cat => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`px-4 py-2 rounded-lg text-sm font-bold whitespace-nowrap transition ${
                  activeCategory === cat
                    ? 'bg-ray-blue text-white'
                    : 'bg-gray-100 hover:bg-gray-200 text-gray-600'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 overflow-y-auto pr-1">
          {loading ? (
            <div className="col-span-full bg-gray-50 rounded-xl p-10 text-center text-gray-600 flex items-center justify-center gap-2">
              <Loader className="w-5 h-5 animate-spin" />
              جاري التحميل...
            </div>
          ) : error ? (
            <div className="col-span-full bg-red-50 rounded-xl p-10 text-center text-red-700 flex items-center justify-center gap-2">
              <AlertCircle className="w-5 h-5" />
              {error}
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="col-span-full bg-gray-50 rounded-xl p-10 text-center text-gray-600">
              لا توجد منتجات
            </div>
          ) : (
            filteredProducts.map(product => (
              <div 
                key={product._id} 
                onClick={() => addToCart(product)}
                className="group bg-gray-50 rounded-xl p-3 border border-gray-100 hover:border-ray-blue cursor-pointer transition relative overflow-hidden flex flex-col"
              >
                <div className="aspect-square mb-3 rounded-lg overflow-hidden bg-white">
                  {product.image ? (
                    <img src={product.image} alt={product.name} className="w-full h-full object-cover group-hover:scale-110 transition duration-500" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-gray-400">
                      <Package className="w-8 h-8" />
                    </div>
                  )}
                </div>
                <h4 className="font-bold text-gray-800 text-sm line-clamp-1">{product.name}</h4>
                <p className={`font-bold mt-auto pt-2 ${theme.text}`}>{Number(product.price ?? 0).toLocaleString()} ج.م</p>
                
                <div className="absolute top-2 left-2 w-6 h-6 bg-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition shadow-sm">
                  <Plus className="w-4 h-4 text-ray-black" />
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Cart */}
      <div className="w-full lg:w-96 bg-white rounded-2xl shadow-sm border border-gray-100 flex flex-col h-full overflow-hidden">
        <div className="p-4 border-b border-gray-100 flex justify-between items-center bg-gray-50 rounded-t-2xl">
           <h3 className="font-bold text-lg">فاتورة بيع #405</h3>
           <span className={`text-xs font-bold px-2 py-1 rounded ${theme.lightBtn}`}>عميل نقدي</span>
        </div>
        
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-gray-400">
              <ShoppingBag className="w-16 h-16 mb-4 opacity-10" />
              <p>السلة فارغة</p>
              <p className="text-sm opacity-60 mt-1">اضغط على المنتجات لإضافتها</p>
            </div>
          ) : (
            cart.map(item => (
              <div key={item.product._id} className="flex items-center gap-3 bg-gray-50 p-3 rounded-xl animate-in slide-in-from-right-2">
                 {item.product.image ? (
                   <img src={item.product.image} className="w-12 h-12 rounded-lg object-cover" />
                 ) : (
                   <div className="w-12 h-12 rounded-lg bg-white flex items-center justify-center text-gray-400">
                     <Package className="w-6 h-6" />
                   </div>
                 )}
                 <div className="flex-1">
                   <h4 className="font-bold text-sm text-gray-800">{item.product.name}</h4>
                   <p className="text-xs text-gray-500">{Number(item.product.price ?? 0).toLocaleString()} ج.م</p>
                 </div>
                 <div className="flex items-center gap-2">
                   <button onClick={() => updateQty(item.product._id, -1)} className="w-6 h-6 rounded bg-white shadow flex items-center justify-center text-gray-600 hover:text-red-500 transition"><Minus className="w-3 h-3" /></button>
                   <span className="font-bold text-sm w-4 text-center">{item.qty}</span>
                   <button onClick={() => updateQty(item.product._id, 1)} className="w-6 h-6 rounded bg-white shadow flex items-center justify-center text-gray-600 hover:text-green-500 transition"><Plus className="w-3 h-3" /></button>
                 </div>
              </div>
            ))
          )}
        </div>

        <div className="p-4 border-t border-gray-100 space-y-3 bg-gray-50 rounded-b-2xl">
          <div className="flex justify-between text-sm text-gray-600">
            <span>المجموع</span>
            <span>{total.toFixed(2)} ج.م</span>
          </div>
          <div className="flex justify-between text-sm text-gray-600">
            <span>الضريبة (14%)</span>
            <span>{tax.toFixed(2)} ج.م</span>
          </div>
          <div className="flex justify-between text-xl font-black text-gray-900 pt-2 border-t border-gray-200">
            <span>الإجمالي</span>
            <span>{(total + tax).toFixed(2)} ج.م</span>
          </div>
          
          <div className="grid grid-cols-2 gap-3 pt-2">
            <button className="flex items-center justify-center gap-2 py-3 bg-green-600 text-white rounded-xl font-bold hover:bg-green-700 transition shadow-lg shadow-green-200">
              <Banknote className="w-4 h-4" />
              كاش
            </button>
            <button className="flex items-center justify-center gap-2 py-3 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 transition shadow-lg shadow-blue-200">
              <CreditCard className="w-4 h-4" />
              فيزا
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default POSView;
