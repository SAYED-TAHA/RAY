import mongoose from 'mongoose';
import Product from '../models/Product.js';
import User from '../models/User.js';

const seedProducts = async () => {
  try {
    console.log('Starting product seeding...');
    
    // Check if products already exist
    const existingProducts = await Product.countDocuments();
    if (existingProducts > 0) {
      console.log(`Found ${existingProducts} products, skipping seeding`);
      return;
    }

    // Get merchants to assign products to
    const merchants = await User.find({ role: 'merchant', status: 'active' });
    if (merchants.length === 0) {
      console.log('No merchants found, skipping product seeding');
      return;
    }

    // Sample products for different business types
    const productTemplates = {
      restaurant: [
        { name: 'مشاوي مشكلة', price: 120, category: 'grill', stock: 50, description: 'مشاوي متنوعة مع أرز وسلطة' },
        { name: 'فرخ مشوي', price: 85, category: 'grill', stock: 30, description: 'فرخ مشوي بالبهارات والتوابل' },
        { name: 'كفتة', price: 65, category: 'grill', stock: 40, description: 'كفتة لحم ضأن مع الخبز' },
        { name: 'سلطة فتوش', price: 25, category: 'salad', stock: 20, description: 'سلطة فتوش بالخبز المحمر' },
        { name: 'مزة حمص', price: 20, category: 'appetizer', stock: 25, description: 'حمص بالطحينة وزيت الزيتون' }
      ],
      retail: [
        { name: 'زيت زيتون', price: 45, category: 'oil', stock: 100, description: 'زيت زيتون بكر ممتاز' },
        { name: 'أرز بسمتي', price: 35, category: 'rice', stock: 80, description: 'أرز بسمتي هندي' },
        { name: 'سكر', price: 15, category: 'sugar', stock: 150, description: 'سكر ناعم' },
        { name: 'شاي أحمر', price: 25, category: 'tea', stock: 60, description: 'شاي أحمر عالي الجودة' },
        { name: 'قهوة عربية', price: 40, category: 'coffee', stock: 45, description: 'قهوة عربية محمصة' }
      ],
      salon: [
        { name: 'قصرة شعر', price: 150, category: 'haircut', stock: 0, description: 'قصرة شعر للرجال' },
        { name: 'صبغة شعر', price: 200, category: 'coloring', stock: 0, description: 'صبغة شعر احترافية' },
        { name: 'عناية بالبشرة', price: 250, category: 'skincare', stock: 0, description: 'جلسة عناية بالبشرة' },
        { name: 'مانيكير', price: 80, category: 'nails', stock: 0, description: 'مانيكير أظافر' },
        { name: 'مكياج', price: 180, category: 'makeup', stock: 0, description: 'تطبيق مكياج احترافي' }
      ],
      gym: [
        { name: 'اشتراك شهري', price: 300, category: 'membership', stock: 0, description: 'اشتراك شهري للجيم' },
        { name: 'اشتراك رياضي', price: 1500, category: 'membership', stock: 0, description: 'اشتراك 6 أشهر' },
        { name: 'تدريب شخصي', price: 200, category: 'training', stock: 0, description: 'جلسة تدريب شخصي' },
        { name: 'برنامج غذائي', price: 100, category: 'nutrition', stock: 0, description: 'برنامج غذائي مخصص' }
      ]
    };

    let totalProductsCreated = 0;

    // Create products for each merchant
    for (const merchant of merchants) {
      const businessType = merchant.business?.businessType || 'retail';
      const templates = productTemplates[businessType] || productTemplates.retail;
      
      for (const template of templates) {
        const product = new Product({
          merchantId: merchant._id,
          name: template.name,
          price: template.price,
          category: template.category,
          description: template.description,
          stock: template.stock,
          minStock: template.stock > 0 ? 10 : 0,
          status: 'active',
          dailySales: Math.floor(Math.random() * 10),
          tags: [businessType, template.category],
          keywords: [template.name.toLowerCase(), template.category, businessType]
        });

        try {
          await product.save();
          totalProductsCreated++;
        } catch (error) {
          console.error(`Error creating product ${template.name} for merchant ${merchant.business.businessName}:`, error);
        }
      }
    }

    console.log(`Created ${totalProductsCreated} products successfully`);
  } catch (error) {
    console.error('Error seeding products:', error);
    throw error;
  }
};

export default seedProducts;
