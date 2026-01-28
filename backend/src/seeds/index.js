import mongoose from 'mongoose';
import seedUsers from './userSeed.js';
import seedProducts from './productSeed.js';
import seedOrders from './orderSeed.js';

const runSeeds = async () => {
  try {
    console.log('Starting database seeding...');
    
    // Connect to database if not already connected
    if (mongoose.connection.readyState !== 1) {
      await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/ray');
      console.log('Connected to MongoDB');
    }

    // Run seeds in order
    await seedUsers();
    await seedProducts();
    await seedOrders();
    
    console.log('Database seeding completed successfully!');
    
    // Close connection if running as script
    if (process.argv[1] && process.argv[1].includes('seed')) {
      await mongoose.connection.close();
      console.log('Database connection closed');
    }
  } catch (error) {
    console.error('Error during seeding:', error);
    process.exit(1);
  }
};

// Run seeds if this file is executed directly
if (import.meta.url === `file://${process.argv[1]}`) {
  runSeeds();
}

export default runSeeds;
