const { Router } = require('express');
const c = require('../controllers/admin.controller');

const router = Router();
router.use(c.loadAdmin);
router.get('/company', c.getCompany);
router.put('/company', c.saveCompany);
router.use(c.requireCompany); // route di bawah butuh perusahaan
router.get('/stats', c.stats);
router.get('/applications', c.listApplications);
router.get('/applications/:id', c.getApplication);
router.patch('/applications/:id/status', c.setStatus);
router.get('/jobs', c.listJobs);
router.post('/jobs', c.saveJob);
router.put('/jobs/:id', c.saveJob);
router.delete('/jobs/:id', c.deleteJob);
module.exports = router;
