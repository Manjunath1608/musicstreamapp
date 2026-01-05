const fs = require('fs');
const path = require('path');
const config = require('../config/env');

const ensureUploadDir = () => {
  const uploadPath = config.upload.path;
  
  if (!fs.existsSync(uploadPath)) {
    fs.mkdirSync(uploadPath, { recursive: true });
    console.log(`📁 Created upload directory: ${uploadPath}`);
  }
  
  return uploadPath;
};

const getUniqueFilename = (originalName) => {
  const ext = path.extname(originalName);
  const name = path.basename(originalName, ext);
  const timestamp = Date.now();
  const random = Math.random().toString(36).substring(2, 15);
  
  return `${name}-${timestamp}-${random}${ext}`;
};

const getFileType = (mimetype) => {
  if (mimetype.startsWith('audio/')) return 'audio';
  if (mimetype.startsWith('image/')) return 'image';
  return 'other';
};

const validateAudioFile = (file) => {
  const allowedTypes = ['audio/mpeg', 'audio/mp3', 'audio/wav', 'audio/ogg', 'audio/m4a'];
  const maxSize = config.upload.maxSize;
  
  if (!allowedTypes.includes(file.mimetype)) {
    return { valid: false, error: 'Invalid file type. Only MP3, WAV, OGG, and M4A are allowed.' };
  }
  
  if (file.size > maxSize) {
    return { valid: false, error: `File too large. Maximum size is ${maxSize / (1024 * 1024)}MB.` };
  }
  
  return { valid: true };
};

const validateImageFile = (file) => {
  const allowedTypes = ['image/jpeg', 'image/png', 'image/jpg', 'image/webp'];
  const maxSize = 5 * 1024 * 1024; // 5MB for images
  
  if (!allowedTypes.includes(file.mimetype)) {
    return { valid: false, error: 'Invalid image type. Only JPEG, PNG, and WebP are allowed.' };
  }
  
  if (file.size > maxSize) {
    return { valid: false, error: 'Image too large. Maximum size is 5MB.' };
  }
  
  return { valid: true };
};

const deleteFile = (filePath) => {
  return new Promise((resolve, reject) => {
    fs.unlink(filePath, (error) => {
      if (error) {
        reject(error);
      } else {
        resolve();
      }
    });
  });
};

module.exports = {
  ensureUploadDir,
  getUniqueFilename,
  getFileType,
  validateAudioFile,
  validateImageFile,
  deleteFile
};