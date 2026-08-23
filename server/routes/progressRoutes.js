const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const {
  getCourseProgress,
  getTopicProgress,
  startTopic,
  completeLearning
} = require('../controllers/progressController');

router.use(protect);
router.get('/courses/:courseId', getCourseProgress);
router.get('/topics/:topicId', getTopicProgress);
router.post('/topics/:topicId/start', startTopic);
router.post('/topics/:topicId/complete-learning', completeLearning);

module.exports = router;
