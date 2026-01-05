import fs from 'fs';
import path from 'path';
import https from 'https';

// HTTPS configuration for production
export const getHttpsOptions = () => {
  // Only use HTTPS in production if SSL certificates are available
  if (process.env.NODE_ENV === 'production' && process.env.SSL_KEY_PATH && process.env.SSL_CERT_PATH) {
    try {
      const keyPath = path.resolve(process.env.SSL_KEY_PATH);
      const certPath = path.resolve(process.env.SSL_CERT_PATH);
      
      if (fs.existsSync(keyPath) && fs.existsSync(certPath)) {
        return {
          key: fs.readFileSync(keyPath),
          cert: fs.readFileSync(certPath),
          // Optional: Add intermediate certificate if available
          ca: process.env.SSL_CA_PATH ? fs.readFileSync(path.resolve(process.env.SSL_CA_PATH)) : undefined,
          // Security options
          minVersion: 'TLSv1.2',
          ciphers: [
            'ECDHE-ECDSA-AES128-GCM-SHA256',
            'ECDHE-RSA-AES128-GCM-SHA256',
            'ECDHE-ECDSA-AES256-GCM-SHA384',
            'ECDHE-RSA-AES256-GCM-SHA384',
            'ECDHE-ECDSA-CHACHA20-POLY1305',
            'ECDHE-RSA-CHACHA20-POLY1305'
          ].join(':'),
          honorCipherOrder: true,
          // Prevent POODLE attack
            secureOptions: require('constants').SSL_OP_NO_SSLv3 | require('constants').SSL_OP_NO_SSLv2
        };
      }
    } catch (error) {
      console.warn('SSL certificates not found or invalid, falling back to HTTP');
    }
  }
  
  return null;
};

// Force HTTPS redirect middleware
export const forceHttps = (req, res, next) => {
  // Only force HTTPS in production
  if (process.env.NODE_ENV !== 'production') {
    return next();
  }
  
  // Check if the request is already HTTPS
  if (req.secure || req.headers['x-forwarded-proto'] === 'https') {
    return next();
  }
  
  // Redirect to HTTPS
  const httpsUrl = `https://${req.hostname}${req.url}`;
  res.redirect(301, httpsUrl);
};

export default { getHttpsOptions, forceHttps };
