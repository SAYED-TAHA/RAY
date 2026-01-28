import { NextResponse } from 'next/server';
import mongoose from 'mongoose';

// User schema for API routes
const userSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  email: { type: String, required: true, unique: true },
  password: { type: String },
  name: { type: String, required: true },
  avatar: { type: String, default: '' },
  role: { type: String, enum: ['admin', 'merchant', 'customer'], default: 'customer' },
  business: {
    businessName: { type: String },
    businessType: { type: String, enum: ['restaurant', 'retail', 'service', 'salon', 'gym', 'other'] },
    description: { type: String },
    address: {
      street: { type: String },
      city: { type: String },
      state: { type: String },
      zipCode: { type: String },
      country: { type: String, default: 'Egypt' }
    },
    phone: { type: String },
    email: { type: String },
    logo: { type: String },
    coverImage: { type: String },
    socialMedia: {
      facebook: { type: String },
      twitter: { type: String },
      instagram: { type: String },
      whatsapp: { type: String }
    }
  },
  verification: {
    email: { type: Boolean, default: false },
    phone: { type: Boolean, default: false },
    business: { type: Boolean, default: false }
  },
  status: {
    type: String,
    enum: ['active', 'inactive', 'suspended', 'deleted'],
    default: 'active'
  }
}, { timestamps: true });

// Create model (avoid re-compilation)
const User = mongoose.models.User || mongoose.model('User', userSchema);

/**
 * GET /api/public-stats - Return aggregated public statistics
 */
export async function GET() {
  try {
    // Connect to database
    if (mongoose.connection.readyState !== 1) {
      const mongoUri = process.env.MONGODB_URI;
      if (!mongoUri) {
        return NextResponse.json(
          { error: 'Database not configured. Set MONGODB_URI.' },
          { status: 503 }
        );
      }
      await mongoose.connect(mongoUri);
    }

    // Aggregation pipeline for stats
    const stats = await User.aggregate([
      {
        $group: {
          _id: null,
          totalUsers: { $sum: 1 },
          activeUsers: {
            $sum: { $cond: [{ $eq: ['$status', 'active'] }, 1, 0] }
          },
          adminUsers: {
            $sum: { $cond: [{ $eq: ['$role', 'admin'] }, 1, 0] }
          },
          merchantUsers: {
            $sum: { $cond: [{ $eq: ['$role', 'merchant'] }, 1, 0] }
          },
          customerUsers: {
            $sum: { $cond: [{ $eq: ['$role', 'customer'] }, 1, 0] }
          },
          verifiedUsers: {
            $sum: { $cond: [{ $eq: ['$verification.email', true] }, 1, 0] }
          },
          countries: { $addToSet: '$business.address.country' }
        }
      },
      {
        $project: {
          _id: 0,
          totalUsers: 1,
          activeUsers: 1,
          adminUsers: 1,
          merchantUsers: 1,
          customerUsers: 1,
          verifiedUsers: 1,
          totalCountries: { $size: '$countries' }
        }
      }
    ]);

    const result = stats[0] || {
      totalUsers: 0,
      activeUsers: 0,
      adminUsers: 0,
      merchantUsers: 0,
      customerUsers: 0,
      verifiedUsers: 0,
      totalCountries: 0
    };

    // Add computed fields
    result.totalMerchants = result.merchantUsers;
    result.totalCustomers = result.customerUsers;

    return NextResponse.json(result);
  } catch (error) {
    console.error('Error fetching public stats:', error);
    return NextResponse.json(
      { 
        totalUsers: 0,
        activeUsers: 0,
        adminUsers: 0,
        merchantUsers: 0,
        customerUsers: 0,
        verifiedUsers: 0,
        totalCountries: 0,
        totalMerchants: 0,
        totalCustomers: 0
      },
      { status: 500 }
    );
  }
}
