import { logger } from './logger.js';

// Security event logging utilities
export const logSecurityEvent = (event, details = {}) => {
  const securityLog = {
    timestamp: new Date().toISOString(),
    event,
    severity: getSeverityLevel(event),
    ...details
  };

  logger.warn('SECURITY EVENT', securityLog);

  // In production, you might want to send critical events to a security service
  if (process.env.NODE_ENV === 'production' && securityLog.severity === 'critical') {
    // TODO: Integrate with security monitoring service
    console.error('🚨 CRITICAL SECURITY EVENT:', securityLog);
  }
};

export const logAuthEvent = (action, userId, ip, details = {}) => {
  logSecurityEvent('AUTH_EVENT', {
    action, // LOGIN, LOGOUT, REGISTER, PASSWORD_CHANGE, 2FA_ENABLED, etc.
    userId,
    ip,
    userAgent: details.userAgent,
    success: details.success,
    reason: details.reason
  });
};

export const logDataAccess = (userId, resource, action, ip, details = {}) => {
  logSecurityEvent('DATA_ACCESS', {
    userId,
    resource, // users, orders, products, etc.
    action, // READ, WRITE, DELETE, etc.
    ip,
    resourceId: details.resourceId,
    success: details.success
  });
};

export const logPermissionDenied = (userId, resource, action, ip, details = {}) => {
  logSecurityEvent('PERMISSION_DENIED', {
    userId,
    resource,
    action,
    ip,
    reason: details.reason,
    userRole: details.userRole
  });
};

export const logSuspiciousActivity = (type, details = {}) => {
  logSecurityEvent('SUSPICIOUS_ACTIVITY', {
    type, // BRUTE_FORCE, UNUSUAL_LOCATION, MULTIPLE_FAILED_LOGINS, etc.
    ...details
  });
};

export const logRateLimitExceeded = (ip, endpoint, details = {}) => {
  logSecurityEvent('RATE_LIMIT_EXCEEDED', {
    ip,
    endpoint,
    userAgent: details.userAgent,
    userId: details.userId
  });
};

export const logSystemEvent = (event, details = {}) => {
  const systemLog = {
    timestamp: new Date().toISOString(),
    event,
    severity: 'info',
    ...details
  };

  logger.info('SYSTEM EVENT', systemLog);
};

export const logPerformanceMetric = (metric, value, details = {}) => {
  const performanceLog = {
    timestamp: new Date().toISOString(),
    metric, // RESPONSE_TIME, MEMORY_USAGE, CPU_USAGE, etc.
    value,
    ...details
  };

  logger.info('PERFORMANCE METRIC', performanceLog);
};

export const logError = (error, context = {}) => {
  const errorLog = {
    timestamp: new Date().toISOString(),
    message: error.message,
    stack: error.stack,
    context,
    severity: 'error'
  };

  logger.error('APPLICATION ERROR', errorLog);
};

const getSeverityLevel = (event) => {
  const criticalEvents = [
    'UNAUTHORIZED_ADMIN_ACCESS',
    'DATA_BREACH',
    'SYSTEM_COMPROMISE',
    'MALICIOUS_PAYLOAD',
    'BRUTE_FORCE_SUCCESS'
  ];

  const highEvents = [
    'PERMISSION_DENIED',
    'RATE_LIMIT_EXCEEDED',
    'MULTIPLE_FAILED_LOGINS',
    'SUSPICIOUS_ACTIVITY',
    'UNUSUAL_LOCATION'
  ];

  const mediumEvents = [
    'AUTH_EVENT',
    'DATA_ACCESS',
    'PASSWORD_CHANGE',
    '2FA_ENABLED'
  ];

  if (criticalEvents.includes(event)) return 'critical';
  if (highEvents.includes(event)) return 'high';
  if (mediumEvents.includes(event)) return 'medium';
  return 'low';
};

// Request logging middleware
export const requestLogger = (req, res, next) => {
  const start = Date.now();
  const { ip, method, originalUrl } = req;
  const userAgent = req.get('User-Agent') || '';
  const userId = req.user?.id || 'anonymous';

  // Log request start
  logger.info('REQUEST_START', {
    method,
    url: originalUrl,
    ip,
    userAgent,
    userId
  });

  // Capture response
  res.on('finish', () => {
    const duration = Date.now() - start;
    const { statusCode } = res;

    // Log request completion
    logger.info('REQUEST_COMPLETE', {
      method,
      url: originalUrl,
      ip,
      userAgent,
      userId,
      statusCode,
      duration
    });

    // Log slow requests
    if (duration > 2000) {
      logPerformanceMetric('SLOW_REQUEST', duration, {
        method,
        url: originalUrl,
        userId
      });
    }

    // Log failed requests
    if (statusCode >= 400) {
      logSecurityEvent('HTTP_ERROR', {
        method,
        url: originalUrl,
        ip,
        userAgent,
        userId,
        statusCode,
        duration
      });
    }
  });

  next();
};

export default {
  logSecurityEvent,
  logAuthEvent,
  logDataAccess,
  logPermissionDenied,
  logSuspiciousActivity,
  logRateLimitExceeded,
  logSystemEvent,
  logPerformanceMetric,
  logError,
  requestLogger
};
