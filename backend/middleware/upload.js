const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Create uploads directory if it doesn't exist
const uploadsDir = path.join(__dirname, '..', 'uploads', 'songs');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Configure storage
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    // Generate unique filename: userId_timestamp_originalname
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const ext = path.extname(file.originalname);
    const name = path.basename(file.originalname, ext);
    cb(null, `${req.user._id}_${uniqueSuffix}_${name}${ext}`);
  }
});

// File filter - only allow audio files
const fileFilter = (req, file, cb) => {
  const allowedTypes = /mp3|m4a|wav|ogg|flac|aac|wma/;
  const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
  const mimetype = allowedTypes.test(file.mimetype) || file.mimetype.startsWith('audio/');

  if (extname && mimetype) {
    return cb(null, true);
  } else {
    cb(new Error('Only audio files are allowed (mp3, m4a, wav, ogg, flac, aac, wma)'));
  }
};

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 50 * 1024 * 1024 // 50MB limit
  },
  fileFilter: fileFilter
});

// Optional upload - allows requests with or without files
// This middleware will parse multipart/form-data but won't fail if no file is present
const optionalUpload = (req, res, next) => {
  // Use multer's any() which allows 0 or more files
  multer({
    storage: storage,
    limits: {
      fileSize: 50 * 1024 * 1024
    },
    fileFilter: (req, file, cb) => {
      // Only validate if file exists
      if (file) {
        return fileFilter(req, file, cb);
      }
      cb(null, false); // Reject if file doesn't match, but don't fail the request
    }
  }).any()(req, res, (err) => {
    if (err) {
      return res.status(400).json({ message: err.message });
    }
    // If a file was uploaded, move it to req.file for consistency
    if (req.files && req.files.length > 0) {
      req.file = req.files[0];
    }
    next();
  });
};

module.exports = upload;
module.exports.optional = optionalUpload;
