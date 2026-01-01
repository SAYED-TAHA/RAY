import express from 'express';
import {
  getAnalytics,
  getDashboardOverview,
  getSalesReport
} from '../controllers/controllers/analyticsController.js';
import { authenticateToken, requireAdmin } from '../../middleware/auth.js';
import { rateLimiter, strictRateLimiter } from '../../middleware/rateLimiter.js';

const router = express.Router();

<<<<<<< C:\Users\Dream\OneDrive - Delta Academy for Science\Desktop\راي\backend\src\api\routes\analytics.js
router.post('/search', rateLimiter, async (req, res) => {
=======
router.post('/search', rateLimiter(), async (req, res) => {
>>>>>>> c:\Users\Dream\.windsurf\worktrees\راي\راي-19c05c2d\backend\src\api\routes\analytics.js
  try {
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ success: false });
  }
});

// Protected admin routes
router.get('/', authenticateToken, requireAdmin, strictRateLimiter, getAnalytics);
router.get('/dashboard', authenticateToken, requireAdmin, strictRateLimiter, getDashboardOverview);
router.get('/sales', authenticateToken, requireAdmin, strictRateLimiter, getSalesReport);

export default router;
