const { Router } = require('express');
const { listCompanies, getCompany } = require('../controllers/companies.controller');
const { listJobs, getJob } = require('../controllers/jobs.controller');
const { createApplication, listMyApplications } = require('../controllers/applications.controller');
const profile = require('../controllers/profile.controller');
const saved = require('../controllers/saved.controller');
const auth = require('../controllers/auth.controller');
const { requireAuth, requireRole } = require('../middleware/auth');

// Express 5 otomatis meneruskan error dari handler async ke error handler
const router = Router();

router.post('/auth/register', auth.register);
router.post('/auth/login', auth.login);
router.get('/auth/me', requireAuth, auth.me);

// Semua endpoint /api/admin/* (termasuk yang ditambahkan nanti di bawah baris ini)
router.use('/admin', requireAuth, requireRole('admin_hr'), require('./admin'));

router.get('/companies', listCompanies);
router.get('/companies/:id', getCompany);
router.get('/jobs', listJobs);
router.get('/jobs/:id', getJob);
router.post('/applications', requireAuth, createApplication);
router.get('/applications/me', requireAuth, listMyApplications);

router.get('/profile', requireAuth, profile.getProfile);
router.put('/profile', requireAuth, profile.updateProfile);

for (const [name, resource] of [['skills', profile.skills], ['experiences', profile.experiences]]) {
  router.get(`/profile/${name}`, requireAuth, resource.list);
  router.post(`/profile/${name}`, requireAuth, resource.create);
  router.put(`/profile/${name}/:id`, requireAuth, resource.update);
  router.delete(`/profile/${name}/:id`, requireAuth, resource.remove);
}

for (const [name, resource] of [['companies', saved.companies], ['jobs', saved.jobs]]) {
  router.get(`/saved/${name}`, requireAuth, resource.list);
  router.put(`/saved/${name}/:id`, requireAuth, resource.save);
  router.delete(`/saved/${name}/:id`, requireAuth, resource.remove);
}

module.exports = router;
