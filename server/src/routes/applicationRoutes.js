const express = require('express');
const {
  createApplication,
  getApplications,
  getApplicationStats,
  getApplicationById,
  updateApplication,
  deleteApplication,
} = require('../controllers/applicationController');
const { protect } = require('../middleware/authMiddleware');
const { validateBody } = require('../middleware/validateMiddleware');
const {
  createApplicationSchema,
  updateApplicationSchema,
} = require('../utils/validators');

const router = express.Router();

// All application routes require a valid JWT
router.use(protect);

// Keep /stats above /:id so Express does not match "stats" as an ObjectId
router.get('/stats', getApplicationStats);

router.post('/', validateBody(createApplicationSchema), createApplication);
router.get('/', getApplications);
router.get('/:id', getApplicationById);
router.put('/:id', validateBody(updateApplicationSchema), updateApplication);
router.delete('/:id', deleteApplication);

module.exports = router;
