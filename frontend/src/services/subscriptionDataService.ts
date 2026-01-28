// Dynamic subscription data service to replace static subscription plans

export interface SubscriptionPlan {
  id: string;
  name: string;
  description: string;
  price: number;
  currency: string;
  interval: 'monthly' | 'yearly';
  features: string[];
  limits: {
    users: number;
    storage: number;
    transactions: number;
    features: string[];
  };
  popular?: boolean;
}

class SubscriptionDataService {
  private plansCache: SubscriptionPlan[] = [];

  async getPlans(): Promise<SubscriptionPlan[]> {
    if (this.plansCache.length > 0) {
      return this.plansCache;
    }

    // Try to get from API first
    try {
      const response = await fetch('/api/subscriptions/plans');
      if (response.ok) {
        const data = await response.json();
        this.plansCache = data.map(this.normalizePlan);
        return this.plansCache;
      }
    } catch (error) {
      console.warn('Failed to fetch subscription plans from API, using fallback');
    }

    // Fallback to essential plans
    const plans = this.getEssentialPlans();
    this.plansCache = plans;
    return plans;
  }

  async getPlanById(id: string): Promise<SubscriptionPlan | null> {
    const plans = await this.getPlans();
    return plans.find(plan => plan.id === id) || null;
  }

  private normalizePlan(data: any): SubscriptionPlan {
    return {
      id: data.id,
      name: data.name,
      description: data.description || 'خطة اشتراك متكاملة',
      price: data.price,
      currency: data.currency || 'EGP',
      interval: data.interval || 'monthly',
      features: data.features || [],
      limits: data.limits || {
        users: 1,
        storage: 1000,
        transactions: 100,
        features: ['basic']
      },
      popular: data.popular || false
    };
  }

  private getEssentialPlans(): SubscriptionPlan[] {
    return [
      {
        id: 'plan-basic',
        name: 'الباقة الأساسية',
        description: 'مثالي للشركات الناشئة الصغيرة',
        price: 299,
        currency: 'EGP',
        interval: 'monthly',
        features: [
          'إدارة الطلبات',
          'تقارير أساسية',
          'دعم عبر البريد',
          'مستخدم واحد'
        ],
        limits: {
          users: 1,
          storage: 1000,
          transactions: 100,
          features: ['basic', 'orders', 'reports']
        }
      },
      {
        id: 'plan-professional',
        name: 'الباقة الاحترافية',
        description: 'للشركات المتوسطة والنامية',
        price: 599,
        currency: 'EGP',
        interval: 'monthly',
        features: [
          'جميع ميزات الباقة الأساسية',
          'إدارة المخزون',
          'تقارير متقدمة',
          'دعم فني 24/7',
          '5 مستخدمين',
          'تطبيق موبايل'
        ],
        limits: {
          users: 5,
          storage: 5000,
          transactions: 1000,
          features: ['basic', 'orders', 'reports', 'inventory', 'mobile']
        },
        popular: true
      },
      {
        id: 'plan-enterprise',
        name: 'باقة المؤسسات',
        description: 'للشركات الكبيرة والمؤسسات',
        price: 1299,
        currency: 'EGP',
        interval: 'monthly',
        features: [
          'جميع ميزات الباقة الاحترافية',
          'واجهة برمجية API',
          'تكامل مخصص',
          'مدير حساب مخصص',
          'مستخدمون غير محدودين',
          'تخزين سحابي غير محدود'
        ],
        limits: {
          users: -1, // Unlimited
          storage: -1, // Unlimited
          transactions: -1, // Unlimited
          features: ['all']
        }
      }
    ];
  }

  clearCache(): void {
    this.plansCache = [];
  }
}

export const subscriptionDataService = new SubscriptionDataService();
