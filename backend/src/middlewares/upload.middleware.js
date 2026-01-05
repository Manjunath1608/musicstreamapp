// src/middlewares/upload.middleware.js
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Create uploads directory if it doesn't exist
const uploadDir = 'uploads/';
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Configure storage
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const ext = path.extname(file.originalname);
    cb(null, file.fieldname + '-' + uniqueSuffix + ext);
  }
});

// File filter
const fileFilter = (req, file, cb) => {
  const allowedAudioTypes = /mp3|wav|m4a|flac|ogg|aac/;
  const allowedImageTypes = /jpeg|jpg|png|gif|webp/;
  
  const isAudio = file.fieldname === 'audio' && allowedAudioTypes.test(path.extname(file.originalname).toLowerCase());
  const isImage = file.fieldname === 'cover' && allowedImageTypes.test(path.extname(file.originalname).toLowerCase());
  
  if (isAudio || isImage) {
    cb(null, true);
  } else {
    cb(new Error(`Invalid file type for ${file.fieldname}. Audio: mp3,wav,m4a,flac. Image: jpg,png,gif,webp`), false);
  }
};

// Create multer instance
const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: 50 * 1024 * 1024, // 50MB for audio
    files: 2 // max 2 files (audio + cover)
  }
});

module.exports = upload;