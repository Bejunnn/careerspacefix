const multer = require('multer');
const { httpError } = require('../utils/http');

const ALLOWED = ['application/pdf', 'image/jpeg', 'image/png'];

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: 1 },
  fileFilter(req, file, cb) {
    if (ALLOWED.includes(file.mimetype)) return cb(null, true);
    cb(httpError(400, 'Format file harus PDF, JPG, atau PNG.'));
  },
}).single('cv');

/** Menerjemahkan error multer menjadi error HTTP aplikasi. */
function uploadCv(req, res, next) {
  upload(req, res, (error) => {
    if (!error) return next();
    if (error.code === 'LIMIT_FILE_SIZE') return next(httpError(413, 'Ukuran file maksimal 5 MB.'));
    if (error instanceof multer.MulterError) return next(httpError(400, 'Unggahan file tidak valid.'));
    next(error);
  });
}

module.exports = { uploadCv };
