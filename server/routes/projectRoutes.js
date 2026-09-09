const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const {
  getProgress,
  getAllProgress,
  startProject,
  toggleChecklistItem,
  completeMilestone
} = require('../controllers/projectController');

router.use(protect);

// A single-segment path ('/progress') never matches the two-segment
// ':projectSlug/progress' pattern below, so this is safe at any position —
// kept first just because it reads as "the general one" before the specific one.
router.get('/progress', getAllProgress);

router.get('/:projectSlug/progress', getProgress);
router.post('/:projectSlug/start', startProject);
router.post('/:projectSlug/checklist/toggle', toggleChecklistItem);
router.post('/:projectSlug/milestones/:milestoneId/complete', completeMilestone);

module.exports = router;
