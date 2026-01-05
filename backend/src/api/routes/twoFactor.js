import express from 'express';
import { authenticateToken } from '../../middleware/auth.js';
import { generate2FASecret, generateQRCode, verify2FAToken, generateBackupCodes, hashBackupCodes } from '../../utils/twoFactor.js';
import User from '../../models/User.js';
import { logger } from '../../utils/logger.js';

const router = express.Router();

// Setup 2FA - Generate secret and QR code
router.post('/setup', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.id;
    
    // Get user
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Check if 2FA is already enabled
    if (user.twoFactorEnabled) {
      return res.status(400).json({
        success: false,
        message: 'Two-factor authentication is already enabled'
      });
    }

    // Generate secret
    const secret = generate2FASecret(user.email);
    
    // Generate QR code
    const qrCode = await generateQRCode(secret);

    // Generate backup codes
    const backupCodes = generateBackupCodes();
    const hashedBackupCodes = hashBackupCodes(backupCodes);

    // Temporarily store secret and backup codes (not saved to DB yet)
    // In production, you might want to store these in Redis with expiration
    req.session.twoFactorSetup = {
      secret: secret.base32,
      backupCodes: hashedBackupCodes,
      expires: Date.now() + 10 * 60 * 1000 // 10 minutes
    };

    res.json({
      success: true,
      data: {
        secret: secret.base32,
        qrCode,
        backupCodes // Return plain codes for user to save
      },
      message: 'Two-factor authentication setup initiated'
    });
  } catch (error) {
    logger.error('2FA setup error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to setup two-factor authentication'
    });
  }
});

// Verify and enable 2FA
router.post('/verify', authenticateToken, async (req, res) => {
  try {
    const { token } = req.body;
    const userId = req.user.id;

    if (!token) {
      return res.status(400).json({
        success: false,
        message: 'Verification token is required'
      });
    }

    // Check if setup session exists
    if (!req.session.twoFactorSetup || req.session.twoFactorSetup.expires < Date.now()) {
      return res.status(400).json({
        success: false,
        message: 'Setup session expired. Please start over.'
      });
    }

    const { secret, backupCodes } = req.session.twoFactorSetup;

    // Verify token
    const isValid = verify2FAToken(token, secret);
    if (!isValid) {
      return res.status(400).json({
        success: false,
        message: 'Invalid verification token'
      });
    }

    // Get user and enable 2FA
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Save 2FA settings to user
    user.twoFactorSecret = secret;
    user.twoFactorBackupCodes = backupCodes;
    user.twoFactorEnabled = true;
    await user.save();

    // Clear setup session
    delete req.session.twoFactorSetup;

    logger.info(`2FA enabled for user: ${user.email}`);

    res.json({
      success: true,
      message: 'Two-factor authentication enabled successfully'
    });
  } catch (error) {
    logger.error('2FA verification error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to verify two-factor authentication'
    });
  }
});

// Disable 2FA
router.post('/disable', authenticateToken, async (req, res) => {
  try {
    const { password } = req.body;
    const userId = req.user.id;

    if (!password) {
      return res.status(400).json({
        success: false,
        message: 'Password is required to disable 2FA'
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

    // Verify password
    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      return res.status(400).json({
        success: false,
        message: 'Invalid password'
      });
    }

    // Disable 2FA
    user.twoFactorSecret = undefined;
    user.twoFactorBackupCodes = undefined;
    user.twoFactorEnabled = false;
    await user.save();

    logger.info(`2FA disabled for user: ${user.email}`);

    res.json({
      success: true,
      message: 'Two-factor authentication disabled successfully'
    });
  } catch (error) {
    logger.error('2FA disable error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to disable two-factor authentication'
    });
  }
});

// Verify 2FA token for login
router.post('/verify-login', async (req, res) => {
  try {
    const { token, userId } = req.body;

    if (!token || !userId) {
      return res.status(400).json({
        success: false,
        message: 'Token and user ID are required'
      });
    }

    // Get user
    const user = await User.findById(userId);
    if (!user || !user.twoFactorEnabled) {
      return res.status(400).json({
        success: false,
        message: 'Invalid request'
      });
    }

    // Verify token
    const isValid = verify2FAToken(token, user.twoFactorSecret);
    if (!isValid) {
      return res.status(400).json({
        success: false,
        message: 'Invalid verification token'
      });
    }

    res.json({
      success: true,
      message: 'Two-factor authentication verified'
    });
  } catch (error) {
    logger.error('2FA login verification error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to verify two-factor authentication'
    });
  }
});

// Get 2FA status
router.get('/status', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.id;
    
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.json({
      success: true,
      data: {
        enabled: user.twoFactorEnabled || false,
        hasBackupCodes: user.twoFactorBackupCodes && user.twoFactorBackupCodes.length > 0
      }
    });
  } catch (error) {
    logger.error('2FA status error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get 2FA status'
    });
  }
});

export default router;
