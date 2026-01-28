import express from 'express';
import { authenticateToken } from '../../middleware/auth.js';
import { validatePassword, generateSecurePassword } from '../../utils/passwordValidator.js';
import User from '../../models/User.js';
import { logger } from '../../utils/logger.js';

const router = express.Router();

// Password strength checker
router.post('/check-strength', (req, res) => {
  try {
    const { password } = req.body;
    
    if (!password) {
      return res.status(400).json({
        success: false,
        message: 'Password is required'
      });
    }
    
    const validation = validatePassword(password);
    
    res.json({
      success: true,
      data: {
        isValid: validation.isValid,
        errors: validation.errors,
        strength: validation.strength
      }
    });
  } catch (error) {
    logger.error('Password strength check error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to check password strength'
    });
  }
});

// Generate secure password
router.get('/generate', (req, res) => {
  try {
    const length = parseInt(req.query.length) || 12;
    
    if (length < 8 || length > 32) {
      return res.status(400).json({
        success: false,
        message: 'Password length must be between 8 and 32 characters'
      });
    }
    
    const password = generateSecurePassword(length);
    
    res.json({
      success: true,
      data: {
        password,
        length
      }
    });
  } catch (error) {
    logger.error('Password generation error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to generate password'
    });
  }
});

// Change password (authenticated)
router.put('/change', authenticateToken, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const userId = req.user.id;
    
    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        success: false,
        message: 'Current password and new password are required'
      });
    }
    
    // Validate new password
    const passwordValidation = validatePassword(newPassword);
    if (!passwordValidation.isValid) {
      return res.status(400).json({
        success: false,
        message: 'New password does not meet security requirements',
        errors: passwordValidation.errors,
        passwordStrength: passwordValidation.strength
      });
    }
    
    // Get user
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }
    
    // Verify current password
    const isCurrentPasswordValid = await user.comparePassword(currentPassword);
    if (!isCurrentPasswordValid) {
      return res.status(400).json({
        success: false,
        message: 'Current password is incorrect'
      });
    }
    
    // Check if new password is the same as current
    const isSamePassword = await user.comparePassword(newPassword);
    if (isSamePassword) {
      return res.status(400).json({
        success: false,
        message: 'New password must be different from current password'
      });
    }
    
    // Update password
    user.password = newPassword;
    await user.save();
    
    logger.info(`Password changed for user: ${user.email}`);
    
    res.json({
      success: true,
      message: 'Password changed successfully'
    });
  } catch (error) {
    logger.error('Password change error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to change password'
    });
  }
});

export default router;
