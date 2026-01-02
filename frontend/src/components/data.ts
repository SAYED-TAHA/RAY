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

export const allCategories: MainCategory[] = [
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

export const getCategoryById = (id: string): MainCategory | undefined => {
  return allCategories.find(cat => cat.id === id);
};

export const getSubCategoryById = (categoryId: string, subCategoryId: string): SubCategory | undefined => {
  const category = getCategoryById(categoryId);
  return category?.subCategories.find(sub => sub.id === subCategoryId);
};
