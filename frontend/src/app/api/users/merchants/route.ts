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
 * GET /api/users/merchants - جلب قائمة التجار
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get('category');
    const businessType = searchParams.get('businessType');
    const city = searchParams.get('city');
    const search = searchParams.get('search');
    const page = parseInt(searchParams.get('page') || '1');
    const limit = Math.min(parseInt(searchParams.get('limit') || '20'), 100);

    // Build filter
    const filter: any = {
      role: 'merchant',
      status: 'active',
      'verification.business': true
    };

    if (businessType) {
      filter['business.businessType'] = businessType;
    }

    if (city) {
      filter['business.address.city'] = { $regex: city, $options: 'i' };
    }

    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { username: { $regex: search, $options: 'i' } },
        { 'business.businessName': { $regex: search, $options: 'i' } },
        { 'business.description': { $regex: search, $options: 'i' } }
      ];
    }

    const skip = (page - 1) * limit;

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

    // Get merchants
    const [merchants, total] = await Promise.all([
      User.find(filter)
        .select('-password -security.twoFactorSecret -oauth')
        .sort({ 'business.businessName': 1 })
        .skip(skip)
        .limit(limit),
      User.countDocuments(filter)
    ]);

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

    return NextResponse.json({
      merchants: merchantList,
      pagination: {
        current: page,
        pages: Math.ceil(total / limit),
        total,
        limit
      }
    });
  } catch (error) {
    console.error('Error fetching merchants:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

/**
 * POST /api/users/merchants - إنشاء تاجر جديد
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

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
    
    const merchant = new User({
      ...body,
      role: 'merchant',
      verification: {
        ...body.verification,
        business: false // Requires admin approval
      }
    });

    await merchant.save();

    // Remove sensitive data
    const merchantResponse = merchant.toObject();
    delete merchantResponse.password;
    delete merchantResponse.security?.twoFactorSecret;

    return NextResponse.json(merchantResponse, { status: 201 });
  } catch (error: any) {
    console.error('Error creating merchant:', error);
    
    if (error.code === 11000) {
      return NextResponse.json(
        { error: 'Merchant already exists' },
        { status: 409 }
      );
    }

    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
