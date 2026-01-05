import { subscriptionDataService, SubscriptionPlan } from './subscriptionDataService';

export interface UserSubscription {
  id: string;
  planId: string;
  status: 'active' | 'inactive' | 'cancelled' | 'expired';
  startDate: string;
  endDate?: string;
  autoRenew: boolean;
  features: {
    dashboards: string[];
    maxEmployees: number;
    maxCustomers: number;
    advancedAnalytics: boolean;
    apiAccess: boolean;
    customBranding: boolean;
  };
}

// Get available subscription plans
export const getSubscriptionPlans = async (): Promise<SubscriptionPlan[]> => {
  return await subscriptionDataService.getPlans();
};

// Get a specific subscription plan
export const getSubscriptionPlan = async (id: string): Promise<SubscriptionPlan | null> => {
  return await subscriptionDataService.getPlanById(id);
};

// Get available features for a subscription and activity type
export const getAvailableFeatures = (
  userSubscription: UserSubscription | null,
  activityType: string
): string[] => {
  if (!userSubscription || userSubscription.status !== 'active') {
    return ['basic']; // Only basic features for non-subscribed users
  }

  // Get the plan to determine available features
  const getPlanFeatures = async (planId: string) => {
    const plan = await subscriptionDataService.getPlanById(planId);
    return plan?.features || [];
  };

  // This would be async in real implementation, but for now return based on subscription
  const baseFeatures = userSubscription.features.dashboards || [];
  
  // Add activity-specific features based on subscription level
  const activityFeatures: Record<string, string[]> = {
    restaurant: ['orders', 'reservations', 'menu', 'delivery'],
    retail: ['pos', 'inventory', 'customers', 'reports'],
    clinic: ['appointments', 'patients', 'records', 'billing'],
    gym: ['memberships', 'classes', 'trainers', 'equipment'],
    salon: ['appointments', 'services', 'staff', 'products'],
    default: ['basic']
  };

  return [...baseFeatures, ...(activityFeatures[activityType] || activityFeatures.default)];
};

// Check if user has access to a specific feature
export const hasFeatureAccess = (
  userSubscription: UserSubscription | null,
  feature: string
): boolean => {
  if (!userSubscription || userSubscription.status !== 'active') {
    return feature === 'basic'; // Only allow basic features for non-subscribed users
  }

  return userSubscription.features.dashboards.includes(feature) ||
         userSubscription.features.advancedAnalytics ||
         userSubscription.features.apiAccess;
};

// Check activity access (for ProtectedActivity component)
export const checkActivityAccess = (
  userSubscription: UserSubscription | null,
  activityType: string
): boolean => {
  if (!userSubscription || userSubscription.status !== 'active') {
    return false;
  }

  const features = getAvailableFeatures(userSubscription, activityType);
  return features.length > 0 && features.includes('basic');
};

// Get subscription status and remaining days
export const getSubscriptionStatus = (subscription: UserSubscription | null): {
  status: string;
  daysRemaining: number;
  isExpired: boolean;
} => {
  if (!subscription) {
    return { status: 'no_subscription', daysRemaining: 0, isExpired: true };
  }

  const now = new Date();
  const endDate = subscription.endDate ? new Date(subscription.endDate) : null;
  const daysRemaining = endDate ? Math.max(0, Math.ceil((endDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))) : 0;
  const isExpired = endDate ? endDate < now : false;

  return {
    status: subscription.status,
    daysRemaining,
    isExpired
  };
};

// Calculate subscription cost with discounts
export const calculateSubscriptionCost = (
  planId: string,
  billingCycle: 'monthly' | 'yearly',
  promoCode?: string
): Promise<{ basePrice: number; finalPrice: number; discount: number }> => {
  return new Promise(async (resolve) => {
    const plan = await subscriptionDataService.getPlanById(planId);
    
    if (!plan) {
      resolve({ basePrice: 0, finalPrice: 0, discount: 0 });
      return;
    }

    let basePrice = plan.price;
    let finalPrice = basePrice;
    let discount = 0;

    // Apply yearly discount (20% off)
    if (billingCycle === 'yearly') {
      discount = 0.2;
      finalPrice = basePrice * 12 * (1 - discount);
    }

    // Apply promo code discount (would validate against backend)
    if (promoCode === 'RAY20') {
      discount += 0.1; // Additional 10% off
      finalPrice = finalPrice * 0.9;
    }

    resolve({ basePrice, finalPrice, discount });
  });
};

// Validate subscription limits
export const validateSubscriptionLimits = (
  subscription: UserSubscription | null,
  currentUsage: {
    employees: number;
    customers: number;
    storage: number;
  }
): {
  withinLimits: boolean;
  limits: {
    employees: { current: number; limit: number; exceeded: boolean };
    customers: { current: number; limit: number; exceeded: boolean };
    storage: { current: number; limit: number; exceeded: boolean };
  };
} => {
  const limits = {
    employees: { current: currentUsage.employees, limit: 1, exceeded: false },
    customers: { current: currentUsage.customers, limit: 100, exceeded: false },
    storage: { current: currentUsage.storage, limit: 5, exceeded: false }
  };

  if (subscription && subscription.status === 'active') {
    // Update limits based on subscription plan
    // This would be fetched from the plan details in a real implementation
    limits.employees.limit = subscription.features.maxEmployees;
    limits.customers.limit = subscription.features.maxCustomers;
    limits.storage.limit = 10; // Would come from plan
  }

  limits.employees.exceeded = limits.employees.current > limits.employees.limit;
  limits.customers.exceeded = limits.customers.current > limits.customers.limit;
  limits.storage.exceeded = limits.storage.current > limits.storage.limit;

  const withinLimits = !limits.employees.exceeded && !limits.customers.exceeded && !limits.storage.exceeded;

  return { withinLimits, limits };
};
