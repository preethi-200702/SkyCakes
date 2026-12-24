import multer from 'multer';

const ALLOWED_MIME_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB
const MAX_FILES_PER_REQUEST = 5;

const storage = multer.memoryStorage();

const fileFilter = (_req, file, cb) => {
  if (ALLOWED_MIME_TYPES.has(file.mimetype)) {
    cb(null, true);
  } else {
    const err = new Error('Invalid file type. Only JPEG, PNG, and WebP images are allowed');
    err.statusCode = 400;
    cb(err, false);
  }
};

const upload = multer({
  storage,
  limits: {
    fileSize: MAX_FILE_SIZE_BYTES,
    files: MAX_FILES_PER_REQUEST,
  },
  fileFilter,
});

/**
 * Middleware for handling multi-image product uploads (up to 5 images, max 5 MB each).
 */
export const uploadProductImages = (req, res, next) => {
  const handler = upload.array('images', MAX_FILES_PER_REQUEST);

  handler(req, res, (err) => {
    if (!err) return next();

    if (err instanceof multer.MulterError) {
      res.status(400);
      if (err.code === 'LIMIT_FILE_SIZE') {
        return next(new Error('Image size exceeds the 5 MB limit'));
      }
      if (err.code === 'LIMIT_FILE_COUNT') {
        return next(new Error(`Maximum ${MAX_FILES_PER_REQUEST} images allowed per upload`));
      }
      return next(new Error(`Upload error: ${err.message}`));
    }

    res.status(err.statusCode || 400);
    return next(err);
  });
};
