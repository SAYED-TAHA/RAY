import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema({
  username: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    minlength: 3,
    maxlength: 30
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
    match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Invalid email format']
  },
  password: {
    type: String,
    required: function() {
      return !this.googleId && !this.facebookId; // Password not required for OAuth users
    },
    minlength: 6
  },
  name: {
    type: String,
    required: true,
    trim: true
  },
  avatar: {
    type: String,
    default: ''
  },
  role: {
    type: String,
    enum: ['admin', 'merchant', 'customer'],
    default: 'customer'
  },
  profile: {
    firstName: { type: String, trim: true },
    lastName: { type: String, trim: true },
    phone: { type: String, trim: true },
    dateOfBirth: { type: Date },
    gender: { type: String, enum: ['male', 'female', 'other'] }
  },
  business: {
    businessName: { type: String, trim: true },
    businessType: { type: String, enum: ['restaurant', 'retail', 'service', 'salon', 'gym', 'other'] },
    description: { type: String },
    address: {
      street: { type: String },
      city: { type: String },
      state: { type: String },
      zipCode: { type: String },
      country: { type: String, default: 'Egypt' }
    },
    coordinates: {
      lat: { type: Number },
      lng: { type: Number }
    },
    phone: { type: String },
    email: { type: String },
    website: { type: String },
    logo: { type: String },
    coverImage: { type: String },
    workingHours: {
      monday: { open: String, close: String, closed: { type: Boolean, default: false } },
      tuesday: { open: String, close: String, closed: { type: Boolean, default: false } },
      wednesday: { open: String, close: String, closed: { type: Boolean, default: false } },
      thursday: { open: String, close: String, closed: { type: Boolean, default: false } },
      friday: { open: String, close: String, closed: { type: Boolean, default: false } },
      saturday: { open: String, close: String, closed: { type: Boolean, default: false } },
      sunday: { open: String, close: String, closed: { type: Boolean, default: false } }
    },
    socialMedia: {
      facebook: { type: String },
      twitter: { type: String },
      instagram: { type: String },
      whatsapp: { type: String }
    },
    settings: {
      autoAcceptOrders: { type: Boolean, default: false },
      enableNotifications: { type: Boolean, default: true },
      enableOnlineOrders: { type: Boolean, default: true },
      deliveryRadius: { type: Number, default: 10 }, // in km
      minOrderAmount: { type: Number, default: 0 }
    }
  },
  verification: {
    email: { type: Boolean, default: false },
    phone: { type: Boolean, default: false },
    business: { type: Boolean, default: false },
    documents: [{
      type: { type: String, enum: ['license', 'permit', 'certificate', 'other'] },
      url: { type: String },
      uploadedAt: { type: Date, default: Date.now },
      status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' }
    }]
  },
  preferences: {
    language: { type: String, default: 'ar' },
    currency: { type: String, default: 'EGP' },
    notifications: {
      email: { type: Boolean, default: true },
      sms: { type: Boolean, default: false },
      push: { type: Boolean, default: true }
    },
    theme: { type: String, enum: ['light', 'dark', 'auto'], default: 'light' }
  },
  security: {
    lastLogin: { type: Date },
    loginAttempts: { type: Number, default: 0 },
    lockUntil: { type: Date },
    passwordChangedAt: { type: Date },
    twoFactorEnabled: { type: Boolean, default: false },
    twoFactorSecret: { type: String }
  },
  subscriptions: [{
    type: { type: String, enum: ['basic', 'premium', 'enterprise'], default: 'basic' },
    status: { type: String, enum: ['active', 'inactive', 'cancelled', 'expired'], default: 'active' },
    startDate: { type: Date, default: Date.now },
    endDate: { type: Date },
    features: [String],
    limits: {
      products: { type: Number, default: 100 },
      orders: { type: Number, default: 1000 },
      storage: { type: Number, default: 1024 } // MB
    }
  }],
  oauth: {
    googleId: { type: String, unique: true, sparse: true },
    facebookId: { type: String, unique: true, sparse: true },
    appleId: { type: String, unique: true, sparse: true }
  },
  // Supplier profiles
  supplierProfiles: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Supplier'
  }],
  isEmailVerified: {
    type: Boolean,
    default: false
  },
  lastLogin: {
    type: Date,
    default: Date.now
  },
  isActive: {
    type: Boolean,
    default: true
  },
  status: {
    type: String,
    enum: ['active', 'inactive', 'suspended', 'deleted'],
    default: 'active'
  },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes for better performance
userSchema.index({ email: 1 });
userSchema.index({ username: 1 });
userSchema.index({ role: 1 });
userSchema.index({ 'business.businessType': 1 });
userSchema.index({ status: 1 });
userSchema.index({ createdAt: -1 });
userSchema.index({ 'verification.email': 1 });
userSchema.index({ 'verification.business': 1 });

// Virtual for full name
userSchema.virtual('profile.fullName').get(function() {
  if (this.profile.firstName && this.profile.lastName) {
    return `${this.profile.firstName} ${this.profile.lastName}`;
  }
  return this.name || this.username;
});

// Virtual for active subscription
userSchema.virtual('activeSubscription').get(function() {
  const now = new Date();
  return this.subscriptions.find(sub => 
    sub.status === 'active' && 
    (!sub.endDate || sub.endDate > now)
  );
});

// Pre-save middleware to hash password
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  
  try {
    const salt = await bcrypt.genSalt(12);
    this.password = await bcrypt.hash(this.password, salt);
    this.security.passwordChangedAt = new Date();
    next();
  } catch (error) {
    next(error);
  }
});

// Pre-save middleware to update timestamps
userSchema.pre('save', function(next) {
  this.updatedAt = new Date();
  next();
});

// Instance method to compare password
userSchema.methods.comparePassword = async function(candidatePassword) {
  if (!this.password) return false;
  return bcrypt.compare(candidatePassword, this.password);
};

// Instance method to check if account is locked
userSchema.methods.isLocked = function() {
  return !!(this.security.lockUntil && this.security.lockUntil > Date.now());
};

// Instance method to increment login attempts
userSchema.methods.incLoginAttempts = function() {
  // If we have a previous lock that has expired, restart at 1
  if (this.security.lockUntil && this.security.lockUntil < Date.now()) {
    return this.updateOne({
      $unset: { 'security.lockUntil': 1 },
      $set: { 'security.loginAttempts': 1 }
    });
  }
  
  const updates = { $inc: { 'security.loginAttempts': 1 } };
  if (this.security.loginAttempts + 1 >= 5 && !this.isLocked()) {
    // Lock account for 2 hours if 5 failed attempts
    updates.$set = { 'security.lockUntil': Date.now() + 2 * 60 * 60 * 1000 };
  }
  
  return this.updateOne(updates);
};

// Static method to find active merchants
userSchema.statics.findActiveMerchants = function(filters = {}) {
  return this.find({
    role: 'merchant',
    status: 'active',
    'verification.business': true,
    ...filters
  }).select('-password -security.twoFactorSecret');
};

// Static method to find user by Google ID
userSchema.statics.findByGoogleId = function(googleId) {
  return this.findOne({ 'oauth.googleId': googleId }).select('-password -security.twoFactorSecret');
};

// Static method to find user by Facebook ID
userSchema.statics.findByFacebookId = function(facebookId) {
  return this.findOne({ 'oauth.facebookId': facebookId }).select('-password -security.twoFactorSecret');
};

// Static method to find user by email
userSchema.statics.findByEmail = function(email) {
  return this.findOne({ email: email.toLowerCase() }).select('-password -security.twoFactorSecret');
};

// Instance method to update last login
userSchema.methods.updateLastLogin = function() {
  this.security.lastLogin = new Date();
  this.lastLogin = new Date();
  return this.save();
};

// Static method to create user from Google profile
userSchema.statics.createGoogleUser = function(googleData) {
  return this.create({
    username: googleData.email.split('@')[0] + '_' + Date.now(),
    email: googleData.email,
    password: '', // No password for OAuth users
    name: googleData.name,
    avatar: googleData.picture,
    role: 'customer',
    isEmailVerified: true,
    oauth: {
      googleId: googleData.id
    },
    security: {
      lastLogin: new Date()
    },
    lastLogin: new Date(),
    isActive: true,
    status: 'active'
  });
};

// Static method to create user from Facebook profile
userSchema.statics.createFacebookUser = function(facebookData) {
  return this.create({
    username: facebookData.email.split('@')[0] + '_' + Date.now(),
    email: facebookData.email,
    password: '', // No password for OAuth users
    name: facebookData.name,
    avatar: facebookData.picture,
    role: 'customer',
    isEmailVerified: true,
    oauth: {
      facebookId: facebookData.id
    },
    security: {
      lastLogin: new Date()
    },
    lastLogin: new Date(),
    isActive: true,
    status: 'active'
  });
};

// Static method to create merchant from data
userSchema.statics.createMerchantFromData = function(merchantData) {
  const user = new this({
    username: merchantData.id,
    email: merchantData.email || `${merchantData.id}@ray.com`,
    password: 'tempPassword123', // Should be reset on first login
    role: 'merchant',
    name: merchantData.name,
    profile: {
      firstName: merchantData.name.split(' ')[0],
      lastName: merchantData.name.split(' ').slice(1).join(' '),
      phone: merchantData.phone
    },
    business: {
      businessName: merchantData.name,
      businessType: merchantData.category === 'supermarket' ? 'retail' :
                   merchantData.category === 'food' ? 'restaurant' :
                   merchantData.category === 'salon' ? 'salon' :
                   merchantData.category === 'gym' ? 'gym' : 'other',
      description: `${merchantData.name} - ${merchantData.type}`,
      address: {
        city: merchantData.location.split(',')[0],
        country: 'Egypt'
      },
      phone: merchantData.phone,
      email: merchantData.email,
      logo: merchantData.image,
      coverImage: merchantData.cover,
      socialMedia: {
        whatsapp: merchantData.whatsapp
      }
    },
    verification: {
      business: true // Auto-verify seed data
    }
  });
  
  return user;
};

export default mongoose.model('User', userSchema);
