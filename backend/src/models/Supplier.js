import mongoose from 'mongoose';

const supplierSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
  },
  category: {
    type: String,
    required: true,
    enum: ['electronics', 'food', 'clothing', 'medical', 'construction', 'furniture', 'cosmetics', 'cleaning', 'other'],
  },
  rating: {
    type: Number,
    required: true,
    min: 0,
    max: 5,
    default: 0,
  },
  location: {
    type: String,
    required: true,
    trim: true,
  },
  phone: {
    type: String,
    required: true,
    trim: true,
  },
  email: {
    type: String,
    required: true,
    trim: true,
    lowercase: true,
  },
  description: {
    type: String,
    required: true,
    trim: true,
  },
  products: [{
    type: String,
    trim: true,
  }],
  delivery: {
    type: String,
    required: true,
    trim: true,
  },
  verified: {
    type: Boolean,
    default: false,
  },
  verifiedAt: {
    type: Date,
  },
  verifiedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
  rejected: {
    type: Boolean,
    default: false,
  },
  rejectedAt: {
    type: Date,
  },
  rejectedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
  rejectionReason: {
    type: String,
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  isActive: {
    type: Boolean,
    default: true,
  },
}, {
  timestamps: true,
});

// Indexes for better performance
supplierSchema.index({ category: 1 });
supplierSchema.index({ location: 1 });
supplierSchema.index({ verified: 1 });
supplierSchema.index({ rating: -1 });
supplierSchema.index({ name: 'text', description: 'text' });

// Static methods
supplierSchema.statics.findByCategory = function(category) {
  return this.find({ category, isActive: true });
};

supplierSchema.statics.findByLocation = function(location) {
  return this.find({ location: new RegExp(location, 'i'), isActive: true });
};

supplierSchema.statics.findVerified = function() {
  return this.find({ verified: true, isActive: true });
};

supplierSchema.statics.searchSuppliers = function(query) {
  return this.find({
    $and: [
      { isActive: true },
      {
        $or: [
          { name: new RegExp(query, 'i') },
          { description: new RegExp(query, 'i') },
          { products: { $in: [new RegExp(query, 'i')] } },
        ],
      },
    ],
  });
};

// Instance methods
supplierSchema.methods.toClientJSON = function() {
  const supplier = this.toObject();
  delete supplier.__v;
  delete supplier.createdAt;
  delete supplier.updatedAt;
  delete supplier.isActive;
  return supplier;
};

const Supplier = mongoose.model('Supplier', supplierSchema);
export default Supplier;
