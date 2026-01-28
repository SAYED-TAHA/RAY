import { API_URL } from '@/utils/api';

export interface Merchant {
  _id: string;
  username: string;
  name: string;
  email: string;
  role: string;
  business?: {
    businessName: string;
    businessType: string;
    description: string;
    address: {
      street?: string;
      city: string;
      state?: string;
      zipCode?: string;
      country: string;
    };
    coordinates?: {
      lat: number;
      lng: number;
    };
    phone: string;
    email: string;
    website?: string;
    logo: string;
    coverImage: string;
    workingHours: {
      monday: { open: string; close: string; closed: boolean };
      tuesday: { open: string; close: string; closed: boolean };
      wednesday: { open: string; close: string; closed: boolean };
      thursday: { open: string; close: string; closed: boolean };
      friday: { open: string; close: string; closed: boolean };
      saturday: { open: string; close: string; closed: boolean };
      sunday: { open: string; close: string; closed: boolean };
    };
    socialMedia: {
      facebook?: string;
      twitter?: string;
      instagram?: string;
      whatsapp?: string;
    };
    settings: {
      autoAcceptOrders: boolean;
      enableNotifications: boolean;
      enableOnlineOrders: boolean;
      deliveryRadius: number;
      minOrderAmount: number;
    };
  };
  verification: {
    email: boolean;
    phone: boolean;
    business: boolean;
  };
  status: string;
  createdAt: string;
  updatedAt: string;
}

export interface MerchantListItem {
  _id: string;
  name: string;
  businessType: string;
  description?: string;
  logo: string;
  coverImage: string;
  address: {
    city: string;
    country: string;
  };
  phone: string;
  rating?: number;
  reviewCount?: number;
  status: string;
  verification: {
    business: boolean;
  };
}

const getAccessToken = (): string | null => {
  if (typeof window === 'undefined') return null;
  const storedTokens = localStorage.getItem('authTokens');
  if (storedTokens) {
    try {
      const parsed = JSON.parse(storedTokens);
      if (parsed?.accessToken) return parsed.accessToken;
    } catch {
      // ignore
    }
  }
  return localStorage.getItem('authToken');
};

/**
 * جلب كل التجار النشطين
 */
export const fetchMerchants = async (filters?: {
  category?: string;
  businessType?: string;
  city?: string;
  search?: string;
  limit?: number;
  page?: number;
}): Promise<{ merchants: MerchantListItem[]; pagination: any }> => {
  try {
    const params = new URLSearchParams();
    if (filters?.category) params.append('category', filters.category);
    if (filters?.businessType) params.append('businessType', filters.businessType);
    if (filters?.city) params.append('city', filters.city);
    if (filters?.search) params.append('search', filters.search);
    if (filters?.limit) params.append('limit', filters.limit.toString());
    if (filters?.page) params.append('page', filters.page.toString());

    const token = getAccessToken();
    const headers: HeadersInit = {};
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const response = await fetch(`${API_URL}/api/users/merchants?${params}`, { headers });
    if (!response.ok) {
      throw new Error('فشل جلب التجار');
    }
    return await response.json();
  } catch (error) {
    console.error('خطأ في جلب التجار:', error);
    return { merchants: [], pagination: { current: 1, pages: 1, total: 0, limit: 20 } };
  }
};

/**
 * جلب تاجر محدد بالمعرف
 */
export const fetchMerchantById = async (id: string): Promise<Merchant | null> => {
  try {
    const token = getAccessToken();
    const headers: HeadersInit = {};
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const response = await fetch(`${API_URL}/api/users/merchants/${id}`, { headers });
    if (!response.ok) {
      throw new Error('فشل جلب بيانات التاجر');
    }
    return await response.json();
  } catch (error) {
    console.error('خطأ في جلب بيانات التاجر:', error);
    return null;
  }
};

/**
 * جلب مطاعم محددة
 */
export const fetchRestaurants = async (filters?: {
  city?: string;
  search?: string;
  limit?: number;
}): Promise<MerchantListItem[]> => {
  try {
    const params = new URLSearchParams();
    if (filters?.city) params.append('city', filters.city);
    if (filters?.search) params.append('search', filters.search);
    if (filters?.limit) params.append('limit', filters.limit.toString());

    const response = await fetch(`${API_URL}/api/users/merchants?businessType=restaurant&${params}`);
    if (!response.ok) {
      throw new Error('فشل جلب المطاعم');
    }
    const data = await response.json();
    return data.merchants || [];
  } catch (error) {
    console.error('خطأ في جلب المطاعم:', error);
    return [];
  }
};

/**
 * جلب المتاجر
 */
export const fetchShops = async (filters?: {
  category?: string;
  search?: string;
  limit?: number;
}): Promise<MerchantListItem[]> => {
  try {
    const params = new URLSearchParams();
    if (filters?.category) params.append('businessType', filters.category);
    if (filters?.search) params.append('search', filters.search);
    if (filters?.limit) params.append('limit', filters.limit.toString());

    const response = await fetch(`${API_URL}/api/users/merchants?businessType=retail&${params}`);
    if (!response.ok) {
      throw new Error('فشل جلب المتاجر');
    }
    const data = await response.json();
    return data.merchants || [];
  } catch (error) {
    console.error('خطأ في جلب المتاجر:', error);
    return [];
  }
};

/**
 * جلب مقدمي الخدمات
 */
export const fetchServiceProviders = async (filters?: {
  category?: string;
  search?: string;
  limit?: number;
}): Promise<MerchantListItem[]> => {
  try {
    const params = new URLSearchParams();
    if (filters?.category) params.append('businessType', filters.category);
    if (filters?.search) params.append('search', filters.search);
    if (filters?.limit) params.append('limit', filters.limit.toString());

    const response = await fetch(`${API_URL}/api/users/merchants?businessType=service&${params}`);
    if (!response.ok) {
      throw new Error('فشل جلب مقدمي الخدمات');
    }
    const data = await response.json();
    return data.merchants || [];
  } catch (error) {
    console.error('خطأ في جلب مقدمي الخدمات:', error);
    return [];
  }
};

/**
 * البحث عن التجار
 */
export const searchMerchants = async (query: string, filters?: {
  businessType?: string;
  city?: string;
  limit?: number;
}): Promise<MerchantListItem[]> => {
  try {
    const params = new URLSearchParams();
    params.append('search', query);
    if (filters?.businessType) params.append('businessType', filters.businessType);
    if (filters?.city) params.append('city', filters.city);
    if (filters?.limit) params.append('limit', filters.limit.toString());

    const response = await fetch(`${API_URL}/api/users/merchants/search?${params}`);
    if (!response.ok) {
      throw new Error('فشل البحث عن التجار');
    }
    const data = await response.json();
    return data.merchants || [];
  } catch (error) {
    console.error('خطأ في البحث عن التجار:', error);
    return [];
  }
};

/**
 * الحصول على إحصائيات التاجر
 */
export const fetchMerchantStats = async (merchantId: string): Promise<any> => {
  try {
    const token = getAccessToken();
    const headers: HeadersInit = {};
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const response = await fetch(`${API_URL}/api/users/merchants/${merchantId}/stats`, { headers });
    if (!response.ok) {
      throw new Error('فشل جلب إحصائيات التاجر');
    }
    return await response.json();
  } catch (error) {
    console.error('خطأ في جلب إحصائيات التاجر:', error);
    return null;
  }
};

/**
 * تحديث بيانات التاجر
 */
export const updateMerchantProfile = async (merchantId: string, data: Partial<Merchant>): Promise<Merchant | null> => {
  try {
    const token = getAccessToken();
    if (!token) {
      throw new Error('مطلوب تسجيل الدخول');
    }

    const response = await fetch(`${API_URL}/api/users/merchants/${merchantId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(data)
    });

    if (!response.ok) {
      throw new Error('فشل تحديث بيانات التاجر');
    }
    return await response.json();
  } catch (error) {
    console.error('خطأ في تحديث بيانات التاجر:', error);
    return null;
  }
};

/**
 * تحميل صور معرض التاجر
 */
export const uploadMerchantGallery = async (merchantId: string, files: File[]): Promise<string[]> => {
  try {
    const token = getAccessToken();
    if (!token) {
      throw new Error('مطلوب تسجيل الدخول');
    }

    const formData = new FormData();
    files.forEach(file => {
      formData.append('images', file);
    });

    const response = await fetch(`${API_URL}/api/users/merchants/${merchantId}/gallery`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`
      },
      body: formData
    });

    if (!response.ok) {
      throw new Error('فشل رفع الصور');
    }
    const data = await response.json();
    return data.images || [];
  } catch (error) {
    console.error('خطأ في رفع الصور:', error);
    return [];
  }
};
