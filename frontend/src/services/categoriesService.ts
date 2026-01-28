import { API_CONFIG } from '@/utils/api';
import { getAuthHeaders } from '@/utils/authToken';
import { categoriesCache, withCache, SimpleCache } from '@/utils/cache';

export interface SubCategory {
  id: string;
  name: string;
  icon: string;
}

export interface MainCategory {
  id: string;
  name: string;
  icon: string;
  color: string;
  subCategories: SubCategory[];
}

export interface CategoriesResponse {
  success: boolean;
  data: MainCategory[];
  message?: string;
}

class CategoriesService {
  async getCategories(): Promise<CategoriesResponse> {
    const cacheKey = SimpleCache.generateKey('categories', {});
    
    return withCache(categoriesCache, cacheKey, async () => {
      try {
        const response = await fetch(`${API_CONFIG.BASE_URL}/api/categories`, {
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

        return await response.json();
      } catch (error) {
        console.error('Error fetching categories:', error);
        return {
          success: false,
          data: [],
          message: error instanceof Error ? error.message : 'Failed to fetch categories',
        };
      }
    }, 10 * 60 * 1000); // Cache for 10 minutes
  }

  async getCategoryById(id: string): Promise<{ success: boolean; data?: MainCategory; message?: string }> {
    try {
      const response = await fetch(`${API_CONFIG.BASE_URL}/api/categories/${id}`, {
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

      const json = await response.json();
      return {
        success: json?.success,
        data: json?.data,
        message: json?.message,
      };
    } catch (error) {
      console.error('Error fetching category:', error);
      return {
        success: false,
        message: error instanceof Error ? error.message : 'Failed to fetch category',
      };
    }
  }

  // Fallback static data (only if API fails or in local mode)
  private getStaticCategories(): MainCategory[] {
    return [
      {
        id: 'food',
        name: 'مطاعم وكافيهات',
        icon: '🍽️',
        color: 'bg-orange-500',
        subCategories: [
          { id: 'restaurant', name: 'مطاعم', icon: '🍴' },
          { id: 'cafe', name: 'كافيهات', icon: '☕' },
          { id: 'fast-food', name: 'وجبات سريعة', icon: '🍔' },
          { id: 'sweets', name: 'حلويات', icon: '🧁' },
          { id: 'bakery', name: 'مخبوزات', icon: '🥖' }
        ]
      },
      {
        id: 'shopping',
        name: 'تسوق ومحلات',
        icon: '🛍️',
        color: 'bg-blue-500',
        subCategories: [
          { id: 'supermarket', name: 'سوبر ماركت', icon: '🛒' },
          { id: 'clothing', name: 'ملابس', icon: '👔' },
          { id: 'electronics', name: 'إلكترونيات', icon: '📱' },
          { id: 'books', name: 'كتب', icon: '📚' },
          { id: 'gifts', name: 'هدايا', icon: '🎁' },
          { id: 'furniture', name: 'أثاث', icon: '🪑' }
        ]
      },
      {
        id: 'services',
        name: 'خدمات',
        icon: '🔧',
        color: 'bg-green-500',
        subCategories: [
          { id: 'salon', name: 'صالون تجميل', icon: '💇' },
          { id: 'clinic', name: 'عيادات', icon: '🏥' },
          { id: 'gym', name: 'نوادي رياضية', icon: '💪' },
          { id: 'car-service', name: 'خدمات سيارات', icon: '🚗' },
          { id: 'cleaning', name: 'تنظيف', icon: '🧹' }
        ]
      },
      {
        id: 'health',
        name: 'صحة وجمال',
        icon: '💊',
        color: 'bg-red-500',
        subCategories: [
          { id: 'pharmacy', name: 'صيدليات', icon: '💊' },
          { id: 'spa', name: 'سبا', icon: '🧖' },
          { id: 'fitness', name: 'لياقة بدنية', icon: '🏃' },
          { id: 'nutrition', name: 'تغذية', icon: '🥗' }
        ]
      },
      {
        id: 'education',
        name: 'تعليم وتدريب',
        icon: '📚',
        color: 'bg-purple-500',
        subCategories: [
          { id: 'tutoring', name: 'دروس خصوصية', icon: '📝' },
          { id: 'courses', name: 'دورات تدريبية', icon: '🎓' },
          { id: 'languages', name: 'لغات', icon: '🌍' },
          { id: 'skills', name: 'مهارات', icon: '🛠️' }
        ]
      },
      {
        id: 'entertainment',
        name: 'ترفيه وتسلية',
        icon: '🎮',
        color: 'bg-pink-500',
        subCategories: [
          { id: 'cinema', name: 'سينما', icon: '🎬' },
          { id: 'games', name: 'ألعاب', icon: '🎮' },
          { id: 'parks', name: 'حدائق', icon: '🌳' },
          { id: 'events', name: 'فعاليات', icon: '🎪' }
        ]
      },
      {
        id: 'realestate',
        name: 'عقارات',
        icon: '🏠',
        color: 'bg-teal-500',
        subCategories: [
          { id: 'apartments', name: 'شقق', icon: '🏢' },
          { id: 'villas', name: 'فلل', icon: '🏡' },
          { id: 'lands', name: 'أراضي', icon: '🏞️' },
          { id: 'offices', name: 'مكاتب', icon: '🏢' }
        ]
      },
      {
        id: 'cars',
        name: 'سيارات',
        icon: '🚗',
        color: 'bg-indigo-500',
        subCategories: [
          { id: 'new-cars', name: 'سيارات جديدة', icon: '🚙' },
          { id: 'used-cars', name: 'سيارات مستعملة', icon: '🚗' },
          { id: 'rentals', name: 'تأجير', icon: '🔑' },
          { id: 'services', name: 'خدمات', icon: '🔧' }
        ]
      }
    ];
  }

  // Public method to get categories with fallback
  async getAllCategories(): Promise<MainCategory[]> {
    const response = await this.getCategories();
    if (response.success) {
      return response.data;
    }
    // Fallback to static data
    return this.getStaticCategories();
  }

  // Helper methods
  findCategoryById(id: string): MainCategory | undefined {
    return this.getStaticCategories().find(cat => cat.id === id);
  }

  findSubCategoryById(categoryId: string, subCategoryId: string): SubCategory | undefined {
    const category = this.findCategoryById(categoryId);
    return category?.subCategories.find(sub => sub.id === subCategoryId);
  }
}

export const categoriesService = new CategoriesService();
