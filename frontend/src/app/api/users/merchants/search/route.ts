import { NextRequest, NextResponse } from 'next/server';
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
 * GET /api/users/merchants/search - البحث عن التجار
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const query = searchParams.get('search');
    const businessType = searchParams.get('businessType');
    const city = searchParams.get('city');
    const limit = Math.min(parseInt(searchParams.get('limit') || '20'), 100);

    if (!query) {
      return NextResponse.json(
        { error: 'Search query is required' },
        { status: 400 }
      );
    }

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

    // Build search filter
    const filter: any = {
      role: 'merchant',
      status: 'active',
      'verification.business': true,
      $or: [
        { name: { $regex: query, $options: 'i' } },
        { username: { $regex: query, $options: 'i' } },
        { 'business.businessName': { $regex: query, $options: 'i' } },
        { 'business.description': { $regex: query, $options: 'i' } },
        { 'business.address.city': { $regex: query, $options: 'i' } }
      ]
    };

    if (businessType) {
      filter['business.businessType'] = businessType;
    }

    if (city) {
      filter['business.address.city'] = { $regex: city, $options: 'i' };
    }

    const merchants = await User.find(filter)
      .select('-password')
      .limit(limit)
      .sort({ 'business.businessName': 1 });

    // Transform to list format
    const merchantList = merchants.map(merchant => ({
      _id: merchant._id,
      name: merchant.business?.businessName || merchant.name,
      businessType: merchant.business?.businessType || 'other',
      description: merchant.business?.description,
      logo: merchant.business?.logo || merchant.avatar,
      coverImage: merchant.business?.coverImage,
      address: merchant.business?.address || { city: 'غير محدد', country: 'مصر' },
      phone: merchant.business?.phone,
      rating: 4.5, // TODO: Calculate from reviews
      reviewCount: 0, // TODO: Count from reviews
      status: merchant.status,
      verification: merchant.verification
    }));

    return NextResponse.json({ merchants: merchantList });
  } catch (error) {
    console.error('Error searching merchants:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
