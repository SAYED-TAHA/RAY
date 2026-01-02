import { getDataMode } from './localDataStore';
import { API_CONFIG } from '@/utils/api';
import { getAuthHeaders } from '@/utils/authToken';

export interface Supplier {
  id: string;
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

const isLocalMode = () => getDataMode() === 'local';

const suppliersBaseUrl = () => `${API_CONFIG.BASE_URL}/api/suppliers`;

const normalizeSupplier = (raw: any): Supplier => {
  const id = String(raw?.id ?? raw?._id ?? '');
  return {
    id,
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
    createdAt: raw?.createdAt,
    updatedAt: raw?.updatedAt,
  };
};

class SuppliersService {
  async getSuppliers(): Promise<SuppliersResponse> {
    try {
      if (isLocalMode()) {
        return this.getLocalSuppliers();
      }

      const response = await fetch(suppliersBaseUrl(), {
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
      if (isLocalMode()) {
        return this.getLocalSupplierById(id);
      }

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

  async createSupplier(supplier: Omit<Supplier, 'id' | 'createdAt' | 'updatedAt'>): Promise<SupplierResponse> {
    try {
      if (isLocalMode()) {
        return this.createLocalSupplier(supplier);
      }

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
      if (isLocalMode()) {
        return this.updateLocalSupplier(id, supplier);
      }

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

  async deleteSupplier(id: string): Promise<{ success: boolean; message?: string }> {
    try {
      if (isLocalMode()) {
        return this.deleteLocalSupplier(id);
      }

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

  // Local data methods
  private getLocalSuppliers(): SuppliersResponse {
    const localData = localStorage.getItem('ray_local_suppliers_v1');
    const suppliers: Supplier[] = localData ? JSON.parse(localData) : [];
    
    return {
      success: true,
      data: suppliers,
    };
  }

  private getLocalSupplierById(id: string): SupplierResponse {
    const { data: suppliers } = this.getLocalSuppliers();
    const supplier = suppliers.find(s => s.id === id);
    
    if (!supplier) {
      return {
        success: false,
        data: {} as Supplier,
        message: 'Supplier not found',
      };
    }

    return {
      success: true,
      data: supplier,
    };
  }

  private createLocalSupplier(supplier: Omit<Supplier, 'id' | 'createdAt' | 'updatedAt'>): SupplierResponse {
    const { data: suppliers } = this.getLocalSuppliers();
    const newSupplier: Supplier = {
      ...supplier,
      id: Date.now().toString(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    const updatedSuppliers = [...suppliers, newSupplier];
    localStorage.setItem('ray_local_suppliers_v1', JSON.stringify(updatedSuppliers));

    return {
      success: true,
      data: newSupplier,
    };
  }

  private updateLocalSupplier(id: string, updates: Partial<Supplier>): SupplierResponse {
    const { data: suppliers } = this.getLocalSuppliers();
    const index = suppliers.findIndex(s => s.id === id);
    
    if (index === -1) {
      return {
        success: false,
        data: {} as Supplier,
        message: 'Supplier not found',
      };
    }

    const updatedSupplier = {
      ...suppliers[index],
      ...updates,
      updatedAt: new Date().toISOString(),
    };

    suppliers[index] = updatedSupplier;
    localStorage.setItem('ray_local_suppliers_v1', JSON.stringify(suppliers));

    return {
      success: true,
      data: updatedSupplier,
    };
  }

  private deleteLocalSupplier(id: string): { success: boolean; message?: string } {
    const { data: suppliers } = this.getLocalSuppliers();
    const filteredSuppliers = suppliers.filter(s => s.id !== id);
    
    localStorage.setItem('ray_local_suppliers_v1', JSON.stringify(filteredSuppliers));

    return {
      success: true,
      message: 'Supplier deleted successfully',
    };
  }
}

export const suppliersService = new SuppliersService();
