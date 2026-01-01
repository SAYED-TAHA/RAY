import mongoose from 'mongoose';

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
    return conn;
  } catch (error) {
    console.error(`❌ Error: ${error.message}`);
    process.exit(1);
  }
};

export default connectDB;
