"use client";

import React, { useState, useEffect } from 'react';
import { 
  Building2, Mail, Phone, MapPin, Star, Check, X, Eye, 
  Search, Filter, Users, Clock, Package
} from 'lucide-react';
import { suppliersService, Supplier } from '@/services/suppliersService';

type SupplierStatus = 'pending' | 'approved' | 'rejected';

interface SupplierWithStatus extends Supplier {
  status: 'pending' | 'approved' | 'rejected';
}

export default function AdminSuppliersPage() {
  const [suppliers, setSuppliers] = useState<SupplierWithStatus[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<SupplierStatus | 'all'>('all');
  const [selectedSupplier, setSelectedSupplier] = useState<SupplierWithStatus | null>(null);
  const [showDetails, setShowDetails] = useState(false);

  useEffect(() => {
    loadSuppliers();
  }, []);

  const loadSuppliers = async () => {
    setLoading(true);
    try {
      const response = await suppliersService.getSuppliers();
      if (response.success) {
        // Determine status from verification fields
        const suppliersWithStatus: SupplierWithStatus[] = response.data.map(supplier => {
          let status: 'pending' | 'approved' | 'rejected' = 'pending';
          if (supplier.rejected) {
            status = 'rejected';
          } else if (supplier.verified) {
            status = 'approved';
          }
          return {
            ...supplier,
            status
          };
        });
        setSuppliers(suppliersWithStatus);
      }
    } catch (error) {
      console.error('Error loading suppliers:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (supplierId: string) => {
    try {
      const response = await suppliersService.approveSupplier(supplierId);
      if (response.success) {
        setSuppliers(prev => prev.map(s => 
          s._id === supplierId 
            ? { ...s, status: 'approved' as 'pending' | 'approved' | 'rejected', verified: true, verifiedAt: new Date().toISOString() }
            : s
        ));
        setShowDetails(false);
        setSelectedSupplier(null);
      }
    } catch (error) {
      console.error('Error approving supplier:', error);
    }
  };

  const handleReject = async (supplierId: string) => {
    try {
      const response = await suppliersService.rejectSupplier(supplierId, 'مرفوض من قبل الإدارة');
      if (response.success) {
        setSuppliers(prev => prev.map(s => 
          s._id === supplierId 
            ? { ...s, status: 'rejected' as 'pending' | 'approved' | 'rejected', rejected: true, rejectedAt: new Date().toISOString() }
            : s
        ));
        setShowDetails(false);
        setSelectedSupplier(null);
      }
    } catch (error) {
      console.error('Error rejecting supplier:', error);
    }
  };

  const filteredSuppliers = suppliers.filter(supplier => {
    const matchesSearch = !searchTerm || 
      supplier.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      supplier.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      supplier.location.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === 'all' || supplier.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  const getStatusColor = (status: SupplierStatus) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'approved': return 'bg-green-100 text-green-800 border-green-200';
      case 'rejected': return 'bg-red-100 text-red-800 border-red-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getStatusText = (status: SupplierStatus) => {
    switch (status) {
      case 'pending': return 'قيد المراجعة';
      case 'approved': return 'موافق عليه';
      case 'rejected': return 'مرفوض';
      default: return 'غير معروف';
    }
  };

  const getStatusIcon = (status: SupplierStatus) => {
    switch (status) {
      case 'pending': return Clock;
      case 'approved': return Check;
      case 'rejected': return X;
      default: return Clock;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">إدارة طلبات الموردين</h1>
          <p className="text-gray-600">مراجعة والموافقة على طلبات الانضمام من الموردين</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="bg-blue-100 rounded-lg p-3">
                <Users className="w-6 h-6 text-blue-600" />
              </div>
              <div className="mr-4">
                <p className="text-sm text-gray-600">إجمالي الطلبات</p>
                <p className="text-2xl font-bold text-gray-900">{suppliers.length}</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="bg-yellow-100 rounded-lg p-3">
                <Clock className="w-6 h-6 text-yellow-600" />
              </div>
              <div className="mr-4">
                <p className="text-sm text-gray-600">قيد المراجعة</p>
                <p className="text-2xl font-bold text-gray-900">
                  {suppliers.filter(s => s.status === 'pending').length}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="bg-green-100 rounded-lg p-3">
                <Check className="w-6 h-6 text-green-600" />
              </div>
              <div className="mr-4">
                <p className="text-sm text-gray-600">موافق عليها</p>
                <p className="text-2xl font-bold text-gray-900">
                  {suppliers.filter(s => s.status === 'approved').length}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="bg-red-100 rounded-lg p-3">
                <X className="w-6 h-6 text-red-600" />
              </div>
              <div className="mr-4">
                <p className="text-sm text-gray-600">مرفوضة</p>
                <p className="text-2xl font-bold text-gray-900">
                  {suppliers.filter(s => s.status === 'rejected').length}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-lg shadow p-6 mb-8">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute right-3 top-3 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  placeholder="بحث بالاسم، الإيميل، أو الموقع..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pr-10 pl-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>
            
            <div className="flex gap-2">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as SupplierStatus | 'all')}
                className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="all">جميع الحالات</option>
                <option value="pending">قيد المراجعة</option>
                <option value="approved">موافق عليه</option>
                <option value="rejected">مرفوض</option>
              </select>
            </div>
          </div>
        </div>

        {/* Suppliers List */}
        <div className="bg-white rounded-lg shadow overflow-hidden">
          {loading ? (
            <div className="p-8 text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
              <p className="mt-4 text-gray-600">جاري التحميل...</p>
            </div>
          ) : filteredSuppliers.length === 0 ? (
            <div className="p-8 text-center">
              <Building2 className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-xl font-bold text-gray-900 mb-2">لا توجد طلبات</h3>
              <p className="text-gray-600">لم يتم العثور على طلبات مطابقة للفلاتر</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b">
                  <tr>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                      المورد
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                      الفئة
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                      الموقع
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                      الحالة
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                      تاريخ التقديم
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                      إجراءات
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {filteredSuppliers.map((supplier) => {
                    const StatusIcon = getStatusIcon(supplier.status);
                    return (
                      <tr key={supplier._id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div>
                            <div className="text-sm font-medium text-gray-900">{supplier.name}</div>
                            <div className="text-sm text-gray-500">{supplier.email}</div>
                            <div className="text-sm text-gray-500">{supplier.phone}</div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className="text-sm text-gray-900">{supplier.category}</span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            <MapPin className="w-4 h-4 text-gray-400 ml-1" />
                            <span className="text-sm text-gray-900">{supplier.location}</span>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium border ${getStatusColor(supplier.status)}`}>
                            <StatusIcon className="w-3 h-3 ml-1" />
                            {getStatusText(supplier.status)}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {supplier.createdAt ? new Date(supplier.createdAt).toLocaleDateString('ar-EG') : '-'}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm">
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => {
                                setSelectedSupplier(supplier);
                                setShowDetails(true);
                              }}
                              className="text-blue-600 hover:text-blue-800"
                            >
                              <Eye className="w-4 h-4" />
                            </button>
                            {supplier.status === 'pending' && (
                              <>
                                <button
                                  onClick={() => handleApprove(supplier._id)}
                                  className="text-green-600 hover:text-green-800"
                                  title="موافقة"
                                >
                                  <Check className="w-4 h-4" />
                                </button>
                                <button
                                  onClick={() => handleReject(supplier._id)}
                                  className="text-red-600 hover:text-red-800"
                                  title="رفض"
                                >
                                  <X className="w-4 h-4" />
                                </button>
                              </>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Supplier Details Modal */}
        {showDetails && selectedSupplier && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
              <div className="p-6">
                <div className="flex justify-between items-start mb-6">
                  <h2 className="text-2xl font-bold text-gray-900">تفاصيل المورد</h2>
                  <button
                    onClick={() => {
                      setShowDetails(false);
                      setSelectedSupplier(null);
                    }}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    <X className="w-6 h-6" />
                  </button>
                </div>

                <div className="space-y-6">
                  {/* Basic Info */}
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">المعلومات الأساسية</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700">اسم الشركة</label>
                        <p className="mt-1 text-sm text-gray-900">{selectedSupplier.name}</p>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700">البريد الإلكتروني</label>
                        <p className="mt-1 text-sm text-gray-900">{selectedSupplier.email}</p>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700">رقم الهاتف</label>
                        <p className="mt-1 text-sm text-gray-900">{selectedSupplier.phone}</p>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700">الفئة</label>
                        <p className="mt-1 text-sm text-gray-900">{selectedSupplier.category}</p>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700">الموقع</label>
                        <p className="mt-1 text-sm text-gray-900">{selectedSupplier.location}</p>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700">الحالة</label>
                        <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium border ${getStatusColor(selectedSupplier.status)}`}>
                          {getStatusText(selectedSupplier.status)}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Description */}
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">الوصف</h3>
                    <p className="text-sm text-gray-900">{selectedSupplier.description}</p>
                  </div>

                  {/* Products */}
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">المنتجات</h3>
                    <div className="flex flex-wrap gap-2">
                      {selectedSupplier.products.map((product, index) => (
                        <span
                          key={index}
                          className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800"
                        >
                          <Package className="w-3 h-3 ml-1" />
                          {product}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Delivery */}
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">التوصيل</h3>
                    <p className="text-sm text-gray-900">{selectedSupplier.delivery}</p>
                  </div>

                  {/* Actions */}
                  {selectedSupplier.status === 'pending' && (
                    <div className="flex justify-end gap-3 pt-6 border-t">
                      <button
                        onClick={() => handleReject(selectedSupplier._id)}
                        className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
                      >
                        رفض الطلب
                      </button>
                      <button
                        onClick={() => handleApprove(selectedSupplier._id)}
                        className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
                      >
                        موافقة على الطلب
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
