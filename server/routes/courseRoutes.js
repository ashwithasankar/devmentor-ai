const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const { getCourses, getCourse, getRoadmap, enroll } = require('../controllers/courseController');

router.use(protect);
router.get('/', getCourses);
router.get('/:courseId', getCourse);
router.get('/:courseId/roadmap', getRoadmap);
router.post('/:courseId/enroll', enroll);

module.exports = router;
