import express from 'express';
import Supplier from '../models/Supplier.js';
import User from '../models/User.js';
import { authenticateToken, requireAdmin } from '../middleware/auth.js';

const router = express.Router();

// Get all suppliers (with filtering and pagination)
router.get('/', async (req, res) => {
  try {
    const {
      page = 1,
      limit = 20,
      category,
      location,
      verified,
      search,
      sortBy = 'createdAt',
      sortOrder = 'desc'
    } = req.query;

    // Build filter
    const filter = { isActive: true };
    
    if (category && category !== 'all') {
      filter.category = category;
    }
    
    if (verified !== undefined) {
      filter.verified = verified === 'true';
    }
    
    if (location) {
      filter.location = new RegExp(location, 'i');
    }
    
    if (search) {
      filter.$or = [
        { name: new RegExp(search, 'i') },
        { description: new RegExp(search, 'i') },
        { products: { $in: [new RegExp(search, 'i')] } }
      ];
    }

    // Build sort
    const sort = {};
    sort[sortBy] = sortOrder === 'desc' ? -1 : 1;

    // Execute query with pagination
    const suppliers = await Supplier.find(filter)
      .populate('userId', 'name email')
      .sort(sort)
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Supplier.countDocuments(filter);

    res.json({
      success: true,
      data: suppliers.map(supplier => supplier.toClientJSON()),
      pagination: {
        current: parseInt(page),
        pages: Math.ceil(total / limit),
        total,
        limit: parseInt(limit)
      }
    });
  } catch (error) {
    console.error('Error fetching suppliers:', error);
    res.status(500).json({
      success: false,
      message: 'فشل في جلب الموردين',
      error: error.message
    });
  }
});

// Get supplier by ID
router.get('/:id', async (req, res) => {
  try {
    const supplier = await Supplier.findById(req.params.id)
      .populate('userId', 'name email');

    if (!supplier || !supplier.isActive) {
      return res.status(404).json({
        success: false,
        message: 'المورد غير موجود'
      });
    }

    res.json({
      success: true,
      data: supplier.toClientJSON()
    });
  } catch (error) {
    console.error('Error fetching supplier:', error);
    res.status(500).json({
      success: false,
      message: 'فشل في جلب المورد',
      error: error.message
    });
  }
});

// Create new supplier (registration)
router.post('/', authenticateToken, async (req, res) => {
  try {
    const {
      name,
      category,
      location,
      phone,
      email,
      description,
      products,
      delivery
    } = req.body;

    // Validate required fields
    if (!name || !category || !location || !phone || !email || !description || !products || !delivery) {
      return res.status(400).json({
        success: false,
        message: 'جميع الحقول المطلوبة يجب ملؤها'
      });
    }

    // Check if supplier already exists for this user
    const existingSupplier = await Supplier.findOne({ 
      userId: req.user.id, 
      isActive: true 
    });

    if (existingSupplier) {
      return res.status(400).json({
        success: false,
        message: 'لديك بالفعل طلب مورد قيد المراجعة أو موافق عليه'
      });
    }

    // Check if email already exists
    const existingEmail = await Supplier.findOne({ 
      email, 
      isActive: true 
    });

    if (existingEmail) {
      return res.status(400).json({
        success: false,
        message: 'البريد الإلكتروني مستخدم بالفعل'
      });
    }

    // Create supplier
    const supplier = new Supplier({
      name,
      category,
      location,
      phone,
      email,
      description,
      products: Array.isArray(products) ? products : [products],
      delivery,
      userId: req.user.id,
      verified: false, // New suppliers need approval
      rating: 0
    });

    await supplier.save();

    // Update user role to merchant if not already
    await User.findByIdAndUpdate(req.user.id, { 
      role: 'merchant',
      $push: { supplierProfiles: supplier._id }
    });

    res.status(201).json({
      success: true,
      message: 'تم إرسال طلب التسجيل بنجاح! سيتم مراجعة طلبك من قبل الإدارة.',
      data: supplier.toClientJSON()
    });
  } catch (error) {
    console.error('Error creating supplier:', error);
    res.status(500).json({
      success: false,
      message: 'فشل في إنشاء المورد',
      error: error.message
    });
  }
});

// Update supplier
router.put('/:id', authenticateToken, async (req, res) => {
  try {
    const supplier = await Supplier.findById(req.params.id);

    if (!supplier || !supplier.isActive) {
      return res.status(404).json({
        success: false,
        message: 'المورد غير موجود'
      });
    }

    // Check ownership or admin
    if (supplier.userId.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'غير مصرح لك بتعديل هذا المورد'
      });
    }

    const updates = req.body;
    
    // Don't allow changing verification status unless admin
    if (req.user.role !== 'admin') {
      delete updates.verified;
      delete updates.userId;
    }

    Object.assign(supplier, updates);
    await supplier.save();

    res.json({
      success: true,
      message: 'تم تحديث المورد بنجاح',
      data: supplier.toClientJSON()
    });
  } catch (error) {
    console.error('Error updating supplier:', error);
    res.status(500).json({
      success: false,
      message: 'فشل في تحديث المورد',
      error: error.message
    });
  }
});

// Approve supplier (admin only)
router.put('/:id/approve', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const supplier = await Supplier.findById(req.params.id);

    if (!supplier || !supplier.isActive) {
      return res.status(404).json({
        success: false,
        message: 'المورد غير موجود'
      });
    }

    supplier.verified = true;
    supplier.verifiedAt = new Date();
    supplier.verifiedBy = req.user.id;
    await supplier.save();

    res.json({
      success: true,
      message: 'تم الموافقة على المورد بنجاح',
      data: supplier.toClientJSON()
    });
  } catch (error) {
    console.error('Error approving supplier:', error);
    res.status(500).json({
      success: false,
      message: 'فشل في الموافقة على المورد',
      error: error.message
    });
  }
});

// Reject supplier (admin only)
router.put('/:id/reject', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { reason } = req.body;

    const supplier = await Supplier.findById(req.params.id);

    if (!supplier || !supplier.isActive) {
      return res.status(404).json({
        success: false,
        message: 'المورد غير موجود'
      });
    }

    supplier.verified = false;
    supplier.rejected = true;
    supplier.rejectedAt = new Date();
    supplier.rejectedBy = req.user.id;
    supplier.rejectionReason = reason || 'لم يتم تقديم سبب للرفض';
    await supplier.save();

    res.json({
      success: true,
      message: 'تم رفض المورد بنجاح',
      data: supplier.toClientJSON()
    });
  } catch (error) {
    console.error('Error rejecting supplier:', error);
    res.status(500).json({
      success: false,
      message: 'فشل في رفض المورد',
      error: error.message
    });
  }
});

// Delete supplier (soft delete)
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    const supplier = await Supplier.findById(req.params.id);

    if (!supplier || !supplier.isActive) {
      return res.status(404).json({
        success: false,
        message: 'المورد غير موجود'
      });
    }

    // Check ownership or admin
    if (supplier.userId.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'غير مصرح لك بحذف هذا المورد'
      });
    }

    supplier.isActive = false;
    await supplier.save();

    res.json({
      success: true,
      message: 'تم حذف المورد بنجاح'
    });
  } catch (error) {
    console.error('Error deleting supplier:', error);
    res.status(500).json({
      success: false,
      message: 'فشل في حذف المورد',
      error: error.message
    });
  }
});

// Get supplier stats (admin only)
router.get('/stats/admin', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const stats = await Promise.all([
      Supplier.countDocuments({ isActive: true }),
      Supplier.countDocuments({ isActive: true, verified: false, rejected: { $ne: true } }),
      Supplier.countDocuments({ isActive: true, verified: true }),
      Supplier.countDocuments({ isActive: true, rejected: true })
    ]);

    res.json({
      success: true,
      data: {
        total: stats[0],
        pending: stats[1],
        approved: stats[2],
        rejected: stats[3]
      }
    });
  } catch (error) {
    console.error('Error fetching supplier stats:', error);
    res.status(500).json({
      success: false,
      message: 'فشل في جلب إحصائيات الموردين',
      error: error.message
    });
  }
});

export default router;
