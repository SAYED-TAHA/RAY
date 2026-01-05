import speakeasy from 'speakeasy';
import QRCode from 'qrcode';

export const generate2FASecret = (userEmail) => {
  const secret = speakeasy.generateSecret({
    name: `RAY Platform (${userEmail})`,
    issuer: 'RAY Platform',
    length: 32
  });

  return secret;
};

export const generateQRCode = async (secret) => {
  try {
    const qrCodeUrl = await QRCode.toDataURL(secret.otpauth_url);
    return qrCodeUrl;
  } catch (error) {
    console.error('Error generating QR code:', error);
    throw new Error('Failed to generate QR code');
  }
};

export const verify2FAToken = (token, secret) => {
  const verified = speakeasy.totp.verify({
    secret: secret,
    encoding: 'base32',
    token: token,
    window: 2 // Allow 2 periods before and after for time drift
  });

  return verified;
};

export const generateBackupCodes = (count = 10) => {
  const codes = [];
  for (let i = 0; i < count; i++) {
    codes.push(speakeasy.generateSecret({ length: 8 }).base32);
  }
  return codes;
};

export const verifyBackupCode = (code, backupCodes) => {
  return backupCodes.includes(code);
};

export const hashBackupCodes = (backupCodes) => {
  const crypto = require('crypto');
  return backupCodes.map(code => {
    return crypto.createHash('sha256').update(code).digest('hex');
  });
};

export default {
  generate2FASecret,
  generateQRCode,
  verify2FAToken,
  generateBackupCodes,
  verifyBackupCode,
  hashBackupCodes
};
