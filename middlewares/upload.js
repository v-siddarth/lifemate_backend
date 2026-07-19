const multer = require('multer');

// Memory storage so we can stream to Cloudinary
const storage = multer.memoryStorage();

// Basic file filters
const imageFilter = (req, file, cb) => {
  const allowed = ['image/png', 'image/jpeg', 'image/jpg'];
  if (allowed.includes(file.mimetype)) return cb(null, true);
  cb(new Error('Only PNG and JPG images are allowed'));
};

const documentFilter = (req, file, cb) => {
  const allowed = [
    'application/pdf',
    'image/png',
    'image/jpeg',
    'image/jpg'
  ];
  if (allowed.includes(file.mimetype)) return cb(null, true);
  cb(new Error('Only PDF, PNG, and JPG files are allowed'));
};

const limits = { fileSize: 5 * 1024 * 1024 }; // 5 MB backend limit to prevent connection resets when frontend sends ~3MB files

module.exports = {
  uploadImage: multer({ storage, fileFilter: imageFilter, limits }),
  uploadDocument: multer({ storage, fileFilter: documentFilter, limits }),
  uploadAny: multer({ storage, limits })
};
