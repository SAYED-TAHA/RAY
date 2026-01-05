import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import helmet from 'helmet';
import compression from 'compression';
import { rateLimiter, authRateLimiter, writeRateLimiter, searchRateLimiter } from './middleware/rateLimiter.js';
import { getHttpsOptions, forceHttps } from './config/https.js';
import https from 'https';
import { requestLogger } from './utils/securityLogger.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load environment variables FIRST
const envPathRoot = path.join(__dirname, '../.env.local');
const envPathSrc = path.join(__dirname, '.env.local');
const envPath = fs.existsSync(envPathRoot) ? envPathRoot : envPathSrc;
dotenv.config({ path: envPath });

// Import after loading environment variables
const [
  { default: connectDB },
  { default: passport },
  { logger, errorHandler },
  { default: productRoutes },
  { default: searchRoutes },
  { default: storefrontRoutes },
  { default: offersRoutes },
  { default: adminRoutes },
  { default: profileRoutes },
  { default: jobsRoutes },
  { default: merchantsRoutes },
  { default: ordersRoutes },
  { default: analyticsRoutes },
  { default: usersRoutes },
  { default: systemRoutes },
  { default: auditRoutes },
  { default: cartRoutes },
  { default: authRoutes },
  { default: suppliersRoutes },
  { default: passwordRoutes },
  { default: twoFactorRoutes }
] = await Promise.all([
  import('./config/mongodb.js'),
  import('./config/passport.js'),
  import('./utils/logger.js'),
  import('./api/routes/products.js'),
  import('./api/routes/search.js'),
  import('./api/routes/storefront.js'),
  import('./api/routes/offers.js'),
  import('./api/routes/admin.js'),
  import('./api/routes/profile.js'),
  import('./api/routes/jobs.js'),
  import('./api/routes/merchants.js'),
  import('./api/routes/orders.js'),
  import('./api/routes/analytics.js'),
  import('./api/routes/users.js'),
  import('./api/routes/system.js'),
  import('./api/routes/audit.js'),
  import('./api/routes/cart.js'),
  import('./api/routes/auth.js'),
  import('./api/suppliers.js'),
  import('./api/routes/password.js'),
  import('./api/routes/twoFactor.js')
]);

const app = express();
const PORT = process.env.PORT || 5000;

// Force HTTPS in production (before other middleware)
if (process.env.NODE_ENV === 'production') {
  app.use(forceHttps);
}

// Request logging middleware
app.use(requestLogger);

// Compression middleware (gzip)
app.use(compression({
  filter: (req, res) => {
    // Don't compress if the request has Accept-Encoding: gzip
    if (req.headers['accept-encoding'] && !req.headers['accept-encoding'].includes('gzip')) {
      return false;
    }
    
    // Don't compress small responses
    return compression.filter(req, res);
  },
  threshold: 1024, // Only compress responses larger than 1KB
  level: 6 // Compression level (1-9, where 9 is maximum compression)
}));

// Middleware
// Security headers
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
      fontSrc: ["'self'", "https://fonts.gstatic.com"],
      imgSrc: ["'self'", "data:", "https:"],
      scriptSrc: ["'self'"],
      connectSrc: ["'self'", "https://api.dicebear.com"],
    },
  },
  hsts: process.env.NODE_ENV === 'production' ? {
    maxAge: 31536000,
    includeSubDomains: true,
    preload: true
  } : false
}));

// Rate limiting
app.use(rateLimiter);

app.use(cors({
  origin: function(origin, callback) {
    const allowedOrigins = [
      'http://localhost:3000',
      'http://127.0.0.1:3000'
    ];
    
    // Add CORS_ORIGIN from environment if set
    if (process.env.CORS_ORIGIN) {
      const configured = process.env.CORS_ORIGIN.split(',').map((o) => o.trim()).filter(Boolean);
      allowedOrigins.push(...configured);
    }
    
    // In production, be more strict
    if (process.env.NODE_ENV === 'production') {
      // Don't allow all 127.0.0.1 subdomains in production
      if (origin && origin.includes('127.0.0.1') && !allowedOrigins.includes(origin)) {
        return callback(new Error('Not allowed by CORS'));
      }
    }
    
    // Allow requests with no origin in development (like mobile apps or curl requests)
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else if (origin && origin.includes('127.0.0.1') && process.env.NODE_ENV !== 'production') {
      // Allow all 127.0.0.1 origins in development (browser preview proxy)
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, '../uploads')));

// Initialize Passport
app.use(passport.initialize());

// Connect to MongoDB
connectDB();

// Routes with specific rate limiting
app.use('/api/auth', authRateLimiter, authRoutes);
app.use('/api/password', authRateLimiter, passwordRoutes);
app.use('/api/2fa', authRateLimiter, twoFactorRoutes);
app.use('/api/products', writeRateLimiter, productRoutes);
app.use('/api/search', searchRateLimiter, searchRoutes);
app.use('/api/storefront', storefrontRoutes);
app.use('/api/offers', offersRoutes);
app.use('/api/admin', writeRateLimiter, adminRoutes);
app.use('/api/profile', profileRoutes);
app.use('/api/jobs', writeRateLimiter, jobsRoutes);
app.use('/api/merchants', merchantsRoutes);
app.use('/api/orders', writeRateLimiter, ordersRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/users', usersRoutes);
app.use('/api/system', systemRoutes);
app.use('/api/audit', auditRoutes);
app.use('/api/cart', writeRateLimiter, cartRoutes);
app.use('/api/suppliers', suppliersRoutes);

// Health Check
app.get('/', (req, res) => {
  res.send('RAY API Server is running...');
});

// Error handling middleware (must be last)
app.use(errorHandler);

// Start server with HTTPS in production if certificates are available
const httpsOptions = getHttpsOptions();

if (httpsOptions && process.env.NODE_ENV === 'production') {
  // Start HTTPS server
  https.createServer(httpsOptions, app).listen(PORT, () => {
    logger.info(`HTTPS Server running on port ${PORT}`);
    console.log(`🔒 HTTPS Server running on https://localhost:${PORT}`);
  });
} else {
  // Start HTTP server (development or production without SSL)
  app.listen(PORT, () => {
    logger.info(`Server running on http://localhost:${PORT}`);
    console.log(`🚀 Server running on http://localhost:${PORT}`);
    
    if (process.env.NODE_ENV === 'production') {
      console.warn('⚠️  Running in production without HTTPS. Consider setting up SSL certificates.');
    }
  });
}
