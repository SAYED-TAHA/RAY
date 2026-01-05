import rateLimit from 'express-rate-limit';
import { logRateLimitExceeded, logSuspiciousActivity } from '../utils/securityLogger.js';

// General API rate limiting
export const rateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per window
  message: {
    success: false,
    message: 'Too many requests. Please try again later.',
    retryAfter: '15 minutes'
  },
  standardHeaders: true, // Return rate limit info in the `RateLimit-*` headers
  legacyHeaders: false, // Disable the `X-RateLimit-*` headers
  handler: (req, res) => {
    // Log rate limit exceeded
    logRateLimitExceeded(req.ip, req.path, {
      userAgent: req.get('User-Agent'),
      userId: req.user?.id
    });

    res.status(429).json({
      success: false,
      message: 'Too many requests. Please try again later.',
      retryAfter: Math.round(15 * 60) // 15 minutes in seconds
    });
  }
});

// Stricter rate limiting for authentication endpoints
export const authRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // Limit each IP to 5 auth requests per window
  message: {
    success: false,
    message: 'Too many authentication attempts. Please try again later.',
    retryAfter: '15 minutes'
  },
  skipSuccessfulRequests: true, // Don't count successful requests
  keyGenerator: (req) => {
    // Use IP + email for login attempts to prevent brute force on specific accounts
    const ip = req.ip || req.connection.remoteAddress;
    const email = req.body?.email || '';
    const key = email ? `${ip}:${email}` : ip;
    
    // Log suspicious activity for multiple failed attempts
    if (email) {
      logSuspiciousActivity('BRUTE_FORCE_ATTEMPT', {
        ip,
        email,
        userAgent: req.get('User-Agent')
      });
    }
    
    return key;
  },
  onLimitReached: (req) => {
    logSuspiciousActivity('BRUTE_FORCE_DETECTED', {
      ip: req.ip,
      email: req.body?.email,
      userAgent: req.get('User-Agent')
    });
  }
});

// Rate limiting for write operations (POST, PUT, DELETE)
export const writeRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 30, // Limit each IP to 30 write requests per window
  message: {
    success: false,
    message: 'Too many write operations. Please try again later.',
    retryAfter: '15 minutes'
  }
});

// Rate limiting for search endpoints
export const searchRateLimiter = rateLimit({
  windowMs: 1 * 60 * 1000, // 1 minute
  max: 20, // Limit each IP to 20 search requests per minute
  message: {
    success: false,
    message: 'Too many search requests. Please try again later.',
    retryAfter: '1 minute'
  }
});
