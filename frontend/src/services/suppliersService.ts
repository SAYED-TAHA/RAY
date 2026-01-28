import { API_CONFIG } from '@/utils/api';
import { getAuthHeaders } from '@/utils/authToken';

export interface Supplier {
  _id: string;
  name: string;
  category: string;
  rating: number;
  location: string;
  phone: string;
  email: string;
  description: string;
  products: string[];
  delivery: string;
  verified: boolean;
  verifiedAt?: string;
  verifiedBy?: string;
  rejected?: boolean;
  rejectedAt?: string;
  rejectedBy?: string;
  rejectionReason?: string;
  userId: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface SuppliersResponse {
  success: boolean;
  data: Supplier[];
  message?: string;
}

export interface SupplierResponse {
  success: boolean;
  data: Supplier;
  message?: string;
}

const suppliersBaseUrl = () => `${API_CONFIG.BASE_URL}/api/suppliers`;

const normalizeSupplier = (raw: any): Supplier => {
  const id = String(raw?._id ?? raw?.id ?? '');
  return {
    _id: id,
    name: String(raw?.name ?? ''),
    category: String(raw?.category ?? ''),
    rating: Number(raw?.rating ?? 0),
    location: String(raw?.location ?? ''),
    phone: String(raw?.phone ?? ''),
    email: String(raw?.email ?? ''),
    description: String(raw?.description ?? ''),
    products: Array.isArray(raw?.products) ? raw.products.map((p: any) => String(p)) : [],
    delivery: String(raw?.delivery ?? ''),
    verified: Boolean(raw?.verified),
    verifiedAt: raw?.verifiedAt,
    verifiedBy: raw?.verifiedBy,
    rejected: Boolean(raw?.rejected),
    rejectedAt: raw?.rejectedAt,
    rejectedBy: raw?.rejectedBy,
    rejectionReason: raw?.rejectionReason,
    userId: String(raw?.userId ?? ''),
    createdAt: raw?.createdAt,
    updatedAt: raw?.updatedAt,
  };
};

class SuppliersService {
  async getSuppliers(filters?: {
    page?: number;
    limit?: number;
    category?: string;
    location?: string;
    verified?: boolean;
    search?: string;
    sortBy?: string;
    sortOrder?: 'asc' | 'desc';
  }): Promise<SuppliersResponse> {
    try {
      const params = new URLSearchParams();
      if (filters?.page) params.append('page', filters.page.toString());
      if (filters?.limit) params.append('limit', filters.limit.toString());
      if (filters?.category) params.append('category', filters.category);
      if (filters?.location) params.append('location', filters.location);
      if (filters?.verified !== undefined) params.append('verified', filters.verified.toString());
      if (filters?.search) params.append('search', filters.search);
      if (filters?.sortBy) params.append('sortBy', filters.sortBy);
      if (filters?.sortOrder) params.append('sortOrder', filters.sortOrder);

      const response = await fetch(`${suppliersBaseUrl()}?${params}`, {
        method: 'GET',
        headers: getAuthHeaders(),
      });

      if (!response.ok) {
        const err = await response.json().catch(() => ({} as any));
        return {
          success: false,
          data: [],
          message: err?.message || `HTTP ${response.status}: ${response.statusText}`,
        };
      }

      const json = await response.json();
      if (json?.success && Array.isArray(json?.data)) {
        return {
          ...json,
          data: json.data.map(normalizeSupplier),
        };
      }
      return json;
    } catch (error) {
      console.error('Error fetching suppliers:', error);
      return {
        success: false,
        data: [],
        message: error instanceof Error ? error.message : 'Failed to fetch suppliers',
      };
    }
  }

  async getSupplierById(id: string): Promise<SupplierResponse> {
    try {
      const response = await fetch(`${suppliersBaseUrl()}/${id}`, {
        method: 'GET',
        headers: getAuthHeaders(),
      });

      if (!response.ok) {
        const err = await response.json().catch(() => ({} as any));
        return {
          success: false,
          data: {} as Supplier,
          message: err?.message || `HTTP ${response.status}: ${response.statusText}`,
        };
      }

      const json = await response.json();
      if (json?.success && json?.data) {
        return {
          ...json,
          data: normalizeSupplier(json.data),
        };
      }
      return json;
    } catch (error) {
      console.error('Error fetching supplier:', error);
      return {
        success: false,
        data: {} as Supplier,
        message: error instanceof Error ? error.message : 'Failed to fetch supplier',
      };
    }
  }

  async createSupplier(supplier: Omit<Supplier, '_id' | 'createdAt' | 'updatedAt' | 'verifiedAt' | 'verifiedBy' | 'rejectedAt' | 'rejectedBy'>): Promise<SupplierResponse> {
    try {
      const response = await fetch(suppliersBaseUrl(), {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(supplier),
      });

      if (!response.ok) {
        const err = await response.json().catch(() => ({} as any));
        return {
          success: false,
          data: {} as Supplier,
          message: err?.message || `HTTP ${response.status}: ${response.statusText}`,
        };
      }

      const json = await response.json();
      if (json?.success && json?.data) {
        return {
          ...json,
          data: normalizeSupplier(json.data),
        };
      }
      return json;
    } catch (error) {
      console.error('Error creating supplier:', error);
      return {
        success: false,
        data: {} as Supplier,
        message: error instanceof Error ? error.message : 'Failed to create supplier',
      };
    }
  }

  async updateSupplier(id: string, supplier: Partial<Supplier>): Promise<SupplierResponse> {
    try {
      const response = await fetch(`${suppliersBaseUrl()}/${id}`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify(supplier),
      });

      if (!response.ok) {
        const err = await response.json().catch(() => ({} as any));
        return {
          success: false,
          data: {} as Supplier,
          message: err?.message || `HTTP ${response.status}: ${response.statusText}`,
        };
      }

      const json = await response.json();
      if (json?.success && json?.data) {
        return {
          ...json,
          data: normalizeSupplier(json.data),
        };
      }
      return json;
    } catch (error) {
      console.error('Error updating supplier:', error);
      return {
        success: false,
        data: {} as Supplier,
        message: error instanceof Error ? error.message : 'Failed to update supplier',
      };
    }
  }

  async approveSupplier(id: string): Promise<SupplierResponse> {
    try {
      const response = await fetch(`${suppliersBaseUrl()}/${id}/approve`, {
        method: 'PUT',
        headers: getAuthHeaders(),
      });

      if (!response.ok) {
        const err = await response.json().catch(() => ({} as any));
        return {
          success: false,
          data: {} as Supplier,
          message: err?.message || `HTTP ${response.status}: ${response.statusText}`,
        };
      }

      const json = await response.json();
      if (json?.success && json?.data) {
        return {
          ...json,
          data: normalizeSupplier(json.data),
        };
      }
      return json;
    } catch (error) {
      console.error('Error approving supplier:', error);
      return {
        success: false,
        data: {} as Supplier,
        message: error instanceof Error ? error.message : 'Failed to approve supplier',
      };
    }
  }

  async rejectSupplier(id: string, reason?: string): Promise<SupplierResponse> {
    try {
      const response = await fetch(`${suppliersBaseUrl()}/${id}/reject`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify({ reason }),
      });

      if (!response.ok) {
        const err = await response.json().catch(() => ({} as any));
        return {
          success: false,
          data: {} as Supplier,
          message: err?.message || `HTTP ${response.status}: ${response.statusText}`,
        };
      }

      const json = await response.json();
      if (json?.success && json?.data) {
        return {
          ...json,
          data: normalizeSupplier(json.data),
        };
      }
      return json;
    } catch (error) {
      console.error('Error rejecting supplier:', error);
      return {
        success: false,
        data: {} as Supplier,
        message: error instanceof Error ? error.message : 'Failed to reject supplier',
      };
    }
  }

  async deleteSupplier(id: string): Promise<{ success: boolean; message?: string }> {
    try {
      const response = await fetch(`${suppliersBaseUrl()}/${id}`, {
        method: 'DELETE',
        headers: getAuthHeaders(),
      });

      if (!response.ok) {
        const err = await response.json().catch(() => ({} as any));
        return {
          success: false,
          message: err?.message || `HTTP ${response.status}: ${response.statusText}`,
        };
      }

      return await response.json();
    } catch (error) {
      console.error('Error deleting supplier:', error);
      return {
        success: false,
        message: error instanceof Error ? error.message : 'Failed to delete supplier',
      };
    }
  }

  async getSupplierStats(): Promise<{ success: boolean; data?: { total: number; pending: number; approved: number; rejected: number }; message?: string }> {
    try {
      const response = await fetch(`${suppliersBaseUrl()}/stats/admin`, {
        method: 'GET',
        headers: getAuthHeaders(),
      });

      if (!response.ok) {
        const err = await response.json().catch(() => ({} as any));
        return {
          success: false,
          message: err?.message || `HTTP ${response.status}: ${response.statusText}`,
        };
      }

      return await response.json();
    } catch (error) {
      console.error('Error fetching supplier stats:', error);
      return {
        success: false,
        message: error instanceof Error ? error.message : 'Failed to fetch supplier stats',
      };
    }
  }
}

export const suppliersService = new SuppliersService();
