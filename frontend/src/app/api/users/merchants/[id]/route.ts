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
 * GET /api/users/merchants/[id] - جلب بيانات تاجر محدد
 */
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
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

    const merchant = await User.findOne({
      _id: params.id,
      role: 'merchant',
      status: 'active'
    }).select('-password -security.twoFactorSecret -oauth');

    if (!merchant) {
      return NextResponse.json(
        { error: 'Merchant not found' },
        { status: 404 }
      );
    }

    return NextResponse.json(merchant);
  } catch (error) {
    console.error('Error fetching merchant:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

/**
 * PUT /api/users/merchants/[id] - تحديث بيانات التاجر
 */
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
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
    
    const merchant = await User.findOneAndUpdate(
      { _id: params.id, role: 'merchant' },
      { ...body, updatedAt: new Date() },
      { new: true, runValidators: true }
    ).select('-password -security.twoFactorSecret -oauth');

    if (!merchant) {
      return NextResponse.json(
        { error: 'Merchant not found' },
        { status: 404 }
      );
    }

    return NextResponse.json(merchant);
  } catch (error: any) {
    console.error('Error updating merchant:', error);
    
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

/**
 * DELETE /api/users/merchants/[id] - حذف تاجر
 */
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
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

    const merchant = await User.findOneAndDelete({
      _id: params.id,
      role: 'merchant'
    });

    if (!merchant) {
      return NextResponse.json(
        { error: 'Merchant not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({ message: 'Merchant deleted successfully' });
  } catch (error) {
    console.error('Error deleting merchant:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
