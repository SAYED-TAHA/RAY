"use client";

import React, { useEffect, useMemo, useState } from 'react';
import { AlertCircle, DollarSign, Loader, Package, Pill, ShoppingCart, TrendingUp } from 'lucide-react';
import StatCard from '../../../common/cards/StatCard';
import StatusBadge from '../../../common/StatusBadge';
import { fetchDashboardOverview } from '../../../../services/analyticsService';
import { fetchOrders } from '../../../../services/ordersService';

type RecentRow = {
  id: string;
  status: string;
  total: string;
  createdAt: string;
  paymentStatus: string;
};

const PharmacyOverview: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [stats, setStats] = useState<
    Array<{ title: string; value: string; sub: string; icon: any; color: 'blue' | 'green' | 'orange' | 'red' }>
  >([]);
  const [recent, setRecent] = useState<RecentRow[]>([]);

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        setError(null);

        const [overview, orders] = await Promise.all([
          fetchDashboardOverview(),
          fetchOrders({ limit: 6 })
        ]);

        const ordersCount = Number(overview.overview.orders.current ?? 0);
        const revenue = Number(overview.overview.revenue.current ?? 0);
        const productsTotal = Number(overview.overview.products.total ?? 0);
        const avgOrder = ordersCount ? Math.round(revenue / ordersCount) : 0;

        setStats([
          {
            title: 'طلبات اليوم',
            value: String(ordersCount),
            sub: `${Math.round(overview.overview.orders.change ?? 0)}%`,
            icon: ShoppingCart,
            color: 'blue',
          },
          {
            title: 'إيرادات اليوم',
            value: `${revenue.toLocaleString()} ج`,
            sub: `${Math.round(overview.overview.revenue.change ?? 0)}%`,
            icon: DollarSign,
            color: 'green',
          },
          {
            title: 'المنتجات',
            value: String(productsTotal),
            sub: `نشط: ${Number(overview.overview.products.active ?? 0)}`,
            icon: Package,
            color: 'orange',
          },
          {
            title: 'متوسط الطلب',
            value: avgOrder ? `${avgOrder.toLocaleString()} ج` : 'N/A',
            sub: 'حسب الفترة',
            icon: TrendingUp,
            color: 'red',
          },
        ]);

        const list = Array.isArray((orders as any)?.orders) ? (orders as any).orders : [];
        setRecent(
          list.slice(0, 6).map((o: any) => ({
            id: String(o.orderNumber ?? o._id ?? '-'),
            status: String(o.status ?? '-'),
            total: `${Number(o.pricing?.total ?? 0).toLocaleString()} ج`,
            createdAt: o.createdAt ? new Date(o.createdAt).toLocaleString() : '-',
            paymentStatus: String(o.payment?.status ?? 'unknown'),
          }))
        );
      } catch (e) {
        console.error('Failed to load pharmacy overview:', e);
        setError('تعذر تحميل بيانات لوحة الصيدلية حالياً');
        setStats([]);
        setRecent([]);
      } finally {
        setLoading(false);
      }
    };

    load();
  }, []);

  const visibleStats = useMemo(() => stats, [stats]);

  if (loading) {
    return (
      <div className="flex justify-center items-center py-20 text-gray-600">
        <Loader className="w-8 h-8 text-purple-600 animate-spin" />
        <span className="mr-2">جاري تحميل لوحة الصيدلية...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white rounded-2xl border border-gray-100 p-10 text-center text-red-700 flex items-center justify-center gap-2">
        <AlertCircle className="w-5 h-5" />
        {error}
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2">
      <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-purple-50 flex items-center justify-center">
          <Pill className="w-6 h-6 text-purple-700" />
        </div>
        <div>
          <h2 className="text-xl font-black text-gray-900">لوحة الصيدلية</h2>
          <p className="text-sm text-gray-500">ملخص المبيعات والطلبات والمخزون</p>
        </div>
      </div>

      {visibleStats.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {visibleStats.map((s, idx) => (
            <StatCard key={idx} title={s.title} value={s.value} sub={s.sub} icon={s.icon} color={s.color} />
          ))}
        </div>
      )}

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-gray-100 flex justify-between items-center">
          <h3 className="text-lg font-bold text-gray-900">أحدث الطلبات</h3>
          <span className="text-xs font-bold text-purple-700 bg-purple-50 px-3 py-1 rounded-full">
            آخر 6 عمليات
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-right whitespace-nowrap">
            <thead className="bg-gray-50 text-gray-500 text-xs font-bold border-b border-gray-100">
              <tr>
                <th className="p-4">رقم الطلب</th>
                <th className="p-4">الحالة</th>
                <th className="p-4">الإجمالي</th>
                <th className="p-4">الدفع</th>
                <th className="p-4">الوقت</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50 text-sm">
              {recent.length === 0 ? (
                <tr>
                  <td className="p-8 text-center text-gray-600" colSpan={5}>
                    لا توجد طلبات حالياً
                  </td>
                </tr>
              ) : (
                recent.map((r, idx) => (
                  <tr key={idx} className="hover:bg-gray-50 transition">
                    <td className="p-4 font-bold text-gray-900">{r.id}</td>
                    <td className="p-4 text-gray-700">{r.status}</td>
                    <td className="p-4 font-bold text-purple-700">{r.total}</td>
                    <td className="p-4">
                      <StatusBadge status={r.paymentStatus} />
                    </td>
                    <td className="p-4 text-gray-500 text-xs">{r.createdAt}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default PharmacyOverview;
