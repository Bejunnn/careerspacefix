const { Router } = require('express');
const { requireAuth, requireRole } = require('../middleware/auth');
const { uploadCv } = require('../middleware/uploadCv');
const c = require('../controllers/cv.controller');

const router = Router();
const candidateOnly = [requireAuth, requireRole('candidate')];

router.get('/cv', candidateOnly, c.getMyCv);
router.post('/upload-cv', candidateOnly, uploadCv, c.uploadCvFile);

module.exports = router;
