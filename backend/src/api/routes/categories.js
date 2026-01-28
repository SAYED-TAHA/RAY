const express = require('express');
const router = express.Router();

// Mock categories data
const mockCategories = [
  {
    _id: '1',
    name: 'إلكترونيات',
    nameEn: 'Electronics',
    slug: 'electronics',
    description: 'الأجهزة الإلكترونية والهواتف',
    image: '/images/categories/electronics.jpg',
    subcategories: [
      { _id: '1-1', name: 'هواتف ذكية', slug: 'smartphones' },
      { _id: '1-2', name: 'لابتوبات', slug: 'laptops' },
      { _id: '1-3', name: 'ساعات ذكية', slug: 'smartwatches' }
    ]
  },
  {
    _id: '2',
    name: 'ملابس',
    nameEn: 'Clothing',
    slug: 'clothing',
    description: 'ملابس رجالية ونسائية وأطفال',
    image: '/images/categories/clothing.jpg',
    subcategories: [
      { _id: '2-1', name: 'رجالي', slug: 'men' },
      { _id: '2-2', name: 'نسائي', slug: 'women' },
      { _id: '2-3', name: 'أطفال', slug: 'kids' }
    ]
  },
  {
    _id: '3',
    name: 'أثاث',
    nameEn: 'Furniture',
    slug: 'furniture',
    description: 'أثاث منزلي ومكتبي',
    image: '/images/categories/furniture.jpg',
    subcategories: [
      { _id: '3-1', name: 'غرف نوم', slug: 'bedroom' },
      { _id: '3-2', name: 'غرف معيشة', slug: 'living-room' },
      { _id: '3-3', name: 'مكاتب', slug: 'office' }
    ]
  },
  {
    _id: '4',
    name: 'مستحضرات تجميل',
    nameEn: 'Beauty',
    slug: 'beauty',
    description: 'مستحضرات تجميل وعناية شخصية',
    image: '/images/categories/beauty.jpg',
    subcategories: [
      { _id: '4-1', name: 'عناية بالبشرة', slug: 'skincare' },
      { _id: '4-2', name: 'مكياج', slug: 'makeup' },
      { _id: '4-3', name: 'عطور', slug: 'perfumes' }
    ]
  },
  {
    _id: '5',
    name: 'رياضة',
    nameEn: 'Sports',
    slug: 'sports',
    description: 'معدات وملابس رياضية',
    image: '/images/categories/sports.jpg',
    subcategories: [
      { _id: '5-1', name: 'ملابس رياضية', slug: 'sportswear' },
      { _id: '5-2', name: 'معدات رياضية', slug: 'equipment' },
      { _id: '5-3', name: 'أحذية رياضية', slug: 'shoes' }
    ]
  }
];

// GET /api/categories - Get all categories
router.get('/', async (req, res) => {
  try {
    res.json({
      success: true,
      data: mockCategories,
      message: 'Categories retrieved successfully'
    });
  } catch (error) {
    console.error('Categories error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve categories',
      error: error.message
    });
  }
});

// GET /api/categories/:id - Get category by ID
router.get('/:id', async (req, res) => {
  try {
    const category = mockCategories.find(cat => cat._id === req.params.id);
    
    if (!category) {
      return res.status(404).json({
        success: false,
        message: 'Category not found'
      });
    }

    res.json({
      success: true,
      data: category,
      message: 'Category retrieved successfully'
    });
  } catch (error) {
    console.error('Category error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve category',
      error: error.message
    });
  }
});

// GET /api/categories/slug/:slug - Get category by slug
router.get('/slug/:slug', async (req, res) => {
  try {
    const category = mockCategories.find(cat => cat.slug === req.params.slug);
    
    if (!category) {
      return res.status(404).json({
        success: false,
        message: 'Category not found'
      });
    }

    res.json({
      success: true,
      data: category,
      message: 'Category retrieved successfully'
    });
  } catch (error) {
    console.error('Category error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve category',
      error: error.message
    });
  }
});

module.exports = router;
