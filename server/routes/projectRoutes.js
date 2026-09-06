const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const { getProgress, startProject, completeMilestone } = require('../controllers/projectController');

router.use(protect);
router.get('/:projectSlug/progress', getProgress);
router.post('/:projectSlug/start', startProject);
router.post('/:projectSlug/milestones/:milestoneId/complete', completeMilestone);

module.exports = router;
