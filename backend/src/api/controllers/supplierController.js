import Supplier from '../../models/Supplier.js';

const isValidObjectId = (id) => typeof id === 'string' && /^[0-9a-fA-F]{24}$/.test(id);

// Get all suppliers with filtering and pagination
export const getSuppliers = async (req, res) => {
  try {
    const {
      category,
      location,
      verified,
      search,
      page = 1,
      limit = 20,
    } = req.query;

    // Build query
    const query = { isActive: true };

    if (category) {
      query.category = category;
    }

    if (location) {
      query.location = new RegExp(location, 'i');
    }

    if (verified !== undefined) {
      query.verified = String(verified).toLowerCase() === 'true';
    }

    if (search) {
      query.$or = [
        { name: new RegExp(search, 'i') },
        { description: new RegExp(search, 'i') },
        { products: { $in: [new RegExp(search, 'i')] } },
      ];
    }

    // Execute query with pagination
    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(Math.max(1, parseInt(limit, 10) || 20), 100);
    const skip = (pageNum - 1) * limitNum;

    const suppliers = await Supplier.find(query)
      .populate('userId', 'name email')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limitNum);

    const total = await Supplier.countDocuments(query);

    res.status(200).json({
      success: true,
      data: suppliers,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        pages: Math.ceil(total / limitNum),
      },
    });
  } catch (error) {
    console.error('Error fetching suppliers:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message,
    });
  }
};

// Get supplier by ID
export const getSupplierById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid supplier ID',
      });
    }

    const supplier = await Supplier.findOne({ _id: id, isActive: true })
      .populate('userId', 'name email');

    if (!supplier) {
      return res.status(404).json({
        success: false,
        message: 'Supplier not found',
      });
    }

    res.status(200).json({
      success: true,
      data: supplier,
    });
  } catch (error) {
    console.error('Error fetching supplier:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message,
    });
  }
};

// Create new supplier
export const createSupplier = async (req, res) => {
  try {
    if (!req.user?.id) {
      return res.status(401).json({
        success: false,
        message: 'Unauthorized',
      });
    }

    const supplierData = {
      ...req.body,
      userId: req.user.id,
    };

    // Check if supplier with same email already exists for this user
    if (supplierData.email) {
      const existingSupplier = await Supplier.findOne({
        email: supplierData.email,
        userId: req.user.id,
        isActive: true,
      });

      if (existingSupplier) {
        return res.status(409).json({
          success: false,
          message: 'Supplier with this email already exists',
        });
      }
    }

    const supplier = new Supplier(supplierData);
    await supplier.save();

    res.status(201).json({
      success: true,
      message: 'Supplier created successfully',
      data: supplier,
    });
  } catch (error) {
    console.error('Error creating supplier:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message,
    });
  }
};

// Update supplier
export const updateSupplier = async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;

    if (!isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid supplier ID',
      });
    }

    // Find supplier and check ownership
    const supplier = await Supplier.findOne({ _id: id, isActive: true });

    if (!supplier) {
      return res.status(404).json({
        success: false,
        message: 'Supplier not found',
      });
    }

    // Check if user owns this supplier or is admin
    if (req.user?.role !== 'admin' && String(supplier.userId) !== String(req.user?.id)) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this supplier',
      });
    }

    // If updating email, check for duplicates
    if (updateData?.email && updateData.email !== supplier.email) {
      const existingSupplier = await Supplier.findOne({
        email: updateData.email,
        userId: req.user.id,
        isActive: true,
        _id: { $ne: id },
      });

      if (existingSupplier) {
        return res.status(409).json({
          success: false,
          message: 'Supplier with this email already exists',
        });
      }
    }

    const updatedSupplier = await Supplier.findByIdAndUpdate(
      id,
      { ...updateData, updatedAt: new Date() },
      { new: true, runValidators: true }
    ).populate('userId', 'name email');

    res.status(200).json({
      success: true,
      message: 'Supplier updated successfully',
      data: updatedSupplier,
    });
  } catch (error) {
    console.error('Error updating supplier:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message,
    });
  }
};

// Delete supplier (soft delete)
export const deleteSupplier = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid supplier ID',
      });
    }

    // Find supplier and check ownership
    const supplier = await Supplier.findOne({ _id: id, isActive: true });

    if (!supplier) {
      return res.status(404).json({
        success: false,
        message: 'Supplier not found',
      });
    }

    // Check if user owns this supplier or is admin
    if (req.user?.role !== 'admin' && String(supplier.userId) !== String(req.user?.id)) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this supplier',
      });
    }

    // Soft delete
    await Supplier.findByIdAndUpdate(id, { isActive: false });

    res.status(200).json({
      success: true,
      message: 'Supplier deleted successfully',
    });
  } catch (error) {
    console.error('Error deleting supplier:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message,
    });
  }
};

// Search suppliers
export const searchSuppliers = async (req, res) => {
  try {
    const search = String(req.query.q || req.query.search || '').trim();
    const page = req.query.page;
    const limit = req.query.limit;

    if (!search) {
      return res.status(400).json({
        success: false,
        message: 'Search query is required',
      });
    }

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(Math.max(1, parseInt(limit, 10) || 20), 100);
    const skip = (pageNum - 1) * limitNum;

    const suppliers = await Supplier.find({
      isActive: true,
      $or: [
        { name: new RegExp(search, 'i') },
        { description: new RegExp(search, 'i') },
        { products: { $in: [new RegExp(search, 'i')] } },
      ],
    })
      .populate('userId', 'name email')
      .sort({ rating: -1, createdAt: -1 })
      .skip(skip)
      .limit(limitNum);

    const total = await Supplier.countDocuments({
      isActive: true,
      $or: [
        { name: new RegExp(search, 'i') },
        { description: new RegExp(search, 'i') },
        { products: { $in: [new RegExp(search, 'i')] } },
      ],
    });

    res.status(200).json({
      success: true,
      data: suppliers,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        pages: Math.ceil(total / limitNum),
      },
    });
  } catch (error) {
    console.error('Error searching suppliers:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message,
    });
  }
};

// Get supplier statistics
export const getSupplierStats = async (req, res) => {
  try {
    const stats = await Promise.all([
      Supplier.countDocuments({ isActive: true }),
      Supplier.countDocuments({ isActive: true, verified: true }),
      Supplier.countDocuments({ isActive: true, verified: false }),
      Supplier.aggregate([
        { $match: { isActive: true } },
        { $group: { _id: '$category', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
      ]),
      Supplier.aggregate([
        { $match: { isActive: true } },
        { $group: { _id: null, avgRating: { $avg: '$rating' } } },
      ]),
    ]);

    const [total, verified, unverified, byCategory, avgRating] = stats;

    res.status(200).json({
      success: true,
      data: {
        total,
        verified,
        unverified,
        byCategory,
        avgRating: avgRating[0]?.avgRating || 0,
      },
    });
  } catch (error) {
    console.error('Error fetching supplier stats:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message,
    });
  }
};
