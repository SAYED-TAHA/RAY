// Dynamic system data service to replace static arrays

export interface SystemFeature {
  icon: any;
  title: string;
  description: string;
}

export interface SystemData {
  id: string;
  name: string;
  icon: any;
  description: string;
  color: string;
  features: SystemFeature[];
}

class SystemDataService {
  private systemsCache: Map<string, SystemData> = new Map();

  async getSystems(): Promise<SystemData[]> {
    // Try to get from API first
    try {
      const response = await fetch('/api/systems');
      if (response.ok) {
        const data = await response.json();
        return data.map(this.normalizeSystem);
      }
    } catch (error) {
      console.warn('Failed to fetch systems from API, using fallback');
    }

    // Fallback to essential systems only
    return this.getEssentialSystems();
  }

  async getSystemById(id: string): Promise<SystemData | null> {
    // Check cache first
    if (this.systemsCache.has(id)) {
      return this.systemsCache.get(id)!;
    }

    // Try API
    try {
      const response = await fetch(`/api/systems/${id}`);
      if (response.ok) {
        const data = await response.json();
        const system = this.normalizeSystem(data);
        this.systemsCache.set(id, system);
        return system;
      }
    } catch (error) {
      console.warn(`Failed to fetch system ${id} from API`);
    }

    // Fallback
    const systems = this.getEssentialSystems();
    const system = systems.find(s => s.id === id);
    if (system) {
      this.systemsCache.set(id, system);
    }
    return system || null;
  }

  private normalizeSystem(data: any): SystemData {
    return {
      id: data.id,
      name: data.name || data.title,
      icon: data.icon,
      description: data.description,
      color: data.color || 'bg-gray-100 text-gray-600',
      features: data.features || []
    };
  }

  private getEssentialSystems(): SystemData[] {
    return [
      {
        id: 'restaurant',
        name: 'مطاعم',
        icon: null, // Will be set by component
        description: 'إدارة المطاعم والمقاهي',
        color: 'bg-orange-100 text-orange-600',
        features: [
          { icon: null, title: 'نظام الطلبات', description: 'إدارة طلبات العملاء' },
          { icon: null, title: 'إدارة الحجوزات', description: 'حجز الطاولات والمناسبات' },
          { icon: null, title: 'نظام الدفع', description: 'معالجة الدفعات الإلكترونية' }
        ]
      },
      {
        id: 'retail',
        name: 'تجزئة',
        icon: null,
        description: 'محلات سوبر ماركت ومتاجر',
        color: 'bg-blue-100 text-blue-600',
        features: [
          { icon: null, title: 'نقطة البيع', description: 'نظام POS متكامل' },
          { icon: null, title: 'إدارة المخزون', description: 'تتبع المنتجات والمخزون' },
          { icon: null, title: 'الفواتير', description: 'إصدار الفواتير تلقائياً' }
        ]
      },
      {
        id: 'clinic',
        name: 'عيادات',
        icon: null,
        description: 'إدارة العيادات الطبية',
        color: 'bg-red-100 text-red-600',
        features: [
          { icon: null, title: 'إدارة الحجوزات', description: 'حجز المواعيد للمرضى' },
          { icon: null, title: 'السجلات الطبية', description: 'إدارة سجلات المرضى' },
          { icon: null, title: 'الفواتير الطبية', description: 'إصدار فواتير العلاج' }
        ]
      },
      {
        id: 'gym',
        name: 'نوادي رياضية',
        icon: null,
        description: 'إدارة النوادي والصالات الرياضية',
        color: 'bg-green-100 text-green-600',
        features: [
          { icon: null, title: 'إدارة الحجوزات', description: 'حجز الجلسات التدريبية' },
          { icon: null, title: 'العضويات', description: 'إدارة اشتراكات الأعضاء' },
          { icon: null, title: 'المتابعة', description: 'تتبع تقدم الأعضاء' }
        ]
      }
    ];
  }

  clearCache(): void {
    this.systemsCache.clear();
  }
}

export const systemDataService = new SystemDataService();
