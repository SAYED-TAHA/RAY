import express from 'express';
import {
  authenticateToken,
  authenticateTokenOptional,
  authorize
} from '../../middleware/auth.js';
import { rateLimiter, strictRateLimiter } from '../../middleware/rateLimiter.js';
import {
  getSuppliers,
  getSupplierById,
  createSupplier,
  updateSupplier,
  deleteSupplier,
  searchSuppliers,
  getSupplierStats
} from '../controllers/supplierController.js';

const router = express.Router();

router.get('/', rateLimiter(), authenticateTokenOptional, getSuppliers);
router.get('/search', rateLimiter(), authenticateTokenOptional, searchSuppliers);
router.get('/stats/overview', rateLimiter(), authenticateToken, authorize('admin'), getSupplierStats);
router.get('/:id', rateLimiter(), authenticateTokenOptional, getSupplierById);

router.post('/', strictRateLimiter, authenticateToken, authorize('admin', 'merchant'), createSupplier);
router.put('/:id', strictRateLimiter, authenticateToken, authorize('admin', 'merchant'), updateSupplier);
router.delete('/:id', strictRateLimiter, authenticateToken, authorize('admin', 'merchant'), deleteSupplier);

export default router;
