const multer = require('multer');
const fs = require('fs');
const path = require('path');
const ErrorResponse = require('../utils/errorResponse');

// Configure storage
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const uploadDir = path.join(__dirname, '..', 'uploads', 'videos');
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    // Generate unique filename: timestamp-originalname
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});

// File filter to only accept video files
const fileFilter = (req, file, cb) => {
  const allowedMimes = [
    'video/mp4',
    'video/webm',
    'video/avi',
    'video/quicktime', // .mov
    'video/x-msvideo'  // .avi
  ];

  if (allowedMimes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new ErrorResponse('Only video files are allowed (mp4, webm, avi, mov)', 400), false);
  }
};

// Create multer upload instance
const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: 500 * 1024 * 1024 // 500MB max file size
  }
});

// Upload single video file middleware
const uploadVideo = upload.single('video');

// Wrap upload in promise for better error handling
const handleUpload = (req, res, next) => {
  uploadVideo(req, res, (err) => {
    if (err instanceof multer.MulterError) {
      // Multer error (file size, etc.)
      if (err.code === 'LIMIT_FILE_SIZE') {
        return next(new ErrorResponse('File size too large. Maximum size is 500MB', 400));
      }
      return next(new ErrorResponse(err.message, 400));
    } else if (err) {
      // Other errors
      return next(err);
    }

    // No error, continue
    next();
  });
};

module.exports = { handleUpload };
