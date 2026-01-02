import mongoose from 'mongoose';
import runSeeds from '../seeds/index.js';

const getDbName = () => {
  if (process.env.NODE_ENV === 'production') return undefined;
  return 'ray_clean';
};

const connectDB = async () => {
  try {
    const mongoUri = process.env.MONGODB_URI || process.env.MONGO_URI;
    if (!mongoUri) {
      throw new Error(
        'Missing MongoDB connection string. Set MONGODB_URI (or MONGO_URI) in backend/.env.local or backend/src/.env.local.'
      );
    }

    const dbName = getDbName();
    const options = dbName ? { dbName } : undefined;
    const conn = await mongoose.connect(mongoUri, options);
    console.log(`✅ MongoDB Connected: ${conn.connection.host} / ${conn.connection.name}`);
    
    // Run seeds in development if database is empty
    if (process.env.NODE_ENV !== 'production') {
      const collections = await mongoose.connection.db.listCollections().toArray();
      if (collections.length === 0) {
        console.log('🌱 Database is empty, running seeds...');
        await runSeeds();
      }
    }
    
    return conn;
  } catch (error) {
    console.error(`❌ Error: ${error.message}`);
    process.exit(1);
  }
};

export default connectDB;
