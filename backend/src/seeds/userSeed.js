import mongoose from 'mongoose';
import User from '../models/User.js';

// Real merchant data
const merchantsData = {
  'supermarket-khair-zaman': {
    id: 'supermarket-khair-zaman',
    name: 'سوبر ماركت خير زمان',
    category: 'supermarket',
    type: 'سوبر ماركت',
    rating: 4.8,
    reviews: 156,
    location: 'المعادي، القاهرة',
    image: 'https://ui-avatars.com/api/?name=خير+زمان&background=10B981&color=fff',
    cover: 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=1200&q=80',
    phone: '01234567890',
    whatsapp: '201234567890',
    email: 'info@khairzaman.com'
  },
  'restaurant-almaza': {
    id: 'restaurant-almaza',
    name: 'مطعم المزة',
    category: 'food',
    type: 'مطعم',
    rating: 4.6,
    reviews: 89,
    location: 'الشيخ زايد، الجيزة',
    image: 'https://ui-avatars.com/api/?name=المزة&background=F59E0B&color=fff',
    cover: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=1200&q=80',
    phone: '01123456789',
    whatsapp: '201123456789',
    email: 'info@almaza.com'
  },
  'salon-elegant': {
    id: 'salon-elegant',
    name: 'صالون التجميل الأنيق',
    category: 'salon',
    type: 'صالون تجميل',
    rating: 4.7,
    reviews: 124,
    location: 'مصر الجديدة، القاهرة',
    image: 'https://ui-avatars.com/api/?name=الأنيق&background=EC4899&color=fff',
    cover: 'https://images.unsplash.com/photo-1560066988-bc21368275c6?w=1200&q=80',
    phone: '01098765432',
    whatsapp: '201098765432',
    email: 'info@salon-elegant.com'
  },
  'gym-ideal': {
    id: 'gym-ideal',
    name: 'الجيم المثالي',
    category: 'gym',
    type: 'نادي رياضي',
    rating: 4.9,
    reviews: 203,
    location: 'الدقي، القاهرة',
    image: 'https://ui-avatars.com/api/?name=المثالي&background=3B82F6&color=fff',
    cover: 'https://images.unsplash.com/photo-1571902943202-507ec2618e8f?w=1200&q=80',
    phone: '01012345678',
    whatsapp: '201012345678',
    email: 'info@gym-ideal.com'
  }
};

const seedUsers = async () => {
  try {
    console.log('Starting user seeding...');
    
    // Check if users already exist
    const existingUsers = await User.countDocuments();
    if (existingUsers > 0) {
      console.log(`Found ${existingUsers} users, skipping seeding`);
      return;
    }

    // Create admin user
    const adminUser = new User({
      username: 'admin',
      email: 'admin@ray.com',
      password: 'admin123456',
      name: 'System Administrator',
      role: 'admin',
      verification: {
        email: true,
        business: true
      },
      isEmailVerified: true
    });

    await adminUser.save();
    console.log('Created admin user');

    // Create merchants from real data
    for (const [key, merchantData] of Object.entries(merchantsData)) {
      try {
        const merchant = User.createMerchantFromData(merchantData);
        await merchant.save();
        console.log(`Created merchant: ${merchantData.name}`);
      } catch (error) {
        if (error.code === 11000) {
          console.log(`Merchant ${merchantData.name} already exists, skipping...`);
        } else {
          console.error(`Error creating merchant ${merchantData.name}:`, error);
        }
      }
    }

    // Create sample customers
    const customers = [
      {
        username: 'customer1',
        email: 'customer1@example.com',
        password: 'customer123',
        name: 'أحمد محمد',
        role: 'customer',
        profile: {
          firstName: 'أحمد',
          lastName: 'محمد',
          phone: '01234567891'
        },
        verification: {
          email: true
        },
        isEmailVerified: true
      },
      {
        username: 'customer2',
        email: 'customer2@example.com',
        password: 'customer123',
        name: 'فاطمة علي',
        role: 'customer',
        profile: {
          firstName: 'فاطمة',
          lastName: 'علي',
          phone: '01234567892'
        },
        verification: {
          email: true
        },
        isEmailVerified: true
      }
    ];

    for (const customerData of customers) {
      try {
        const customer = new User(customerData);
        await customer.save();
        console.log(`Created customer: ${customerData.name}`);
      } catch (error) {
        if (error.code === 11000) {
          console.log(`Customer ${customerData.name} already exists, skipping...`);
        } else {
          console.error(`Error creating customer ${customerData.name}:`, error);
        }
      }
    }

    console.log('User seeding completed successfully');
  } catch (error) {
    console.error('Error seeding users:', error);
    throw error;
  }
};

export default seedUsers;
