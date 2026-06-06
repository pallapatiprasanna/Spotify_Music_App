const multer = require('multer');
const path = require('path');

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});

const fileFilter = (req, file, cb) => {
  // Accept all image and audio files
  const isImage = file.mimetype.startsWith('image/');
  const isAudio = file.mimetype.startsWith('audio/') || 
                  file.mimetype === 'video/mp4' ||
                  file.originalname.match(/\.(mp3|wav|ogg|m4a|aac|flac)$/i);

  if (isImage || isAudio) {
    return cb(null, true);
  }
  
  // Also accept by extension if mimetype is generic
  const ext = path.extname(file.originalname).toLowerCase();
  const imageExts = ['.jpg', '.jpeg', '.png', '.gif', '.webp', '.svg', '.bmp'];
  const audioExts = ['.mp3', '.wav', '.ogg', '.m4a', '.aac', '.flac'];
  
  if (imageExts.includes(ext) || audioExts.includes(ext)) {
    return cb(null, true);
  }

  // If no extension or unknown, still accept (let it through)
  cb(null, true);
};

const upload = multer({
  storage: storage,
  limits: { fileSize: 50 * 1024 * 1024 }, // 50MB limit for audio files
  fileFilter: fileFilter
});

module.exports = upload;
