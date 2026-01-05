const express = require('express');
const router = express.Router();

// Mock offers data
const mockOffers = [
  {
    _id: '1',
    title: 'خصم 50% على الإلكترونيات',
    description: 'أفضل العروض على الهواتف واللابتوبات',
    discount: 50,
    category: 'electronics',
    featured: true,
    image: '/images/offers/electronics.jpg',
    startDate: new Date(),
    endDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    createdAt: new Date()
  },
  {
    _id: '2',
    title: 'توصيل مجاني للطلبات فوق 200 جنيه',
    description: 'استمتع بالتوصيل المجاني لكل طلباتك',
    discount: 0,
    category: 'all',
    featured: true,
    image: '/images/offers/free-shipping.jpg',
    startDate: new Date(),
    endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
    createdAt: new Date()
  }
];

// جلب كل العروض
router.get('/', async (req, res) => {
  try {
    const offers = mockOffers.filter(offer => {
      if (req.query.featured !== undefined) {
        return offer.featured === (String(req.query.featured) === 'true');
      }
      if (req.query.category) {
        return offer.category === req.query.category || offer.category === 'all';
      }
      return true;
    });

    res.json({
      success: true,
      data: offers,
      message: 'Offers retrieved successfully'
    });
  } catch (error) {
    console.error('Get offers error:', error);
    res.status(500).json({ 
      success: false,
      error: 'خطأ في جلب العروض',
      message: error.message 
    });
  }
});

// جلب العروض المميزة
router.get('/featured', async (req, res) => {
  try {
    const featuredOffers = mockOffers.filter(offer => offer.featured);

    res.json({
      success: true,
      data: featuredOffers,
      message: 'Featured offers retrieved successfully'
    });
  } catch (error) {
    console.error('Get featured offers error:', error);
    res.status(500).json({ 
      success: false,
      error: 'خطأ في جلب العروض المميزة',
      message: error.message 
    });
  }
});

// جلب عرض واحد
router.get('/:id', async (req, res) => {
  try {
    const offer = mockOffers.find(o => o._id === req.params.id);
    
    if (!offer) {
      return res.status(404).json({
        success: false,
        error: 'العرض غير موجود'
      });
    }

    res.json({
      success: true,
      data: offer,
      message: 'Offer retrieved successfully'
    });
  } catch (error) {
    console.error('Get offer error:', error);
    res.status(500).json({ 
      success: false,
      error: 'خطأ في جلب العرض',
      message: error.message 
    });
  }
});

module.exports = router;
