const express = require('express');
const { protect } = require('../middleware/authMiddleware');
const controller = require('../controllers/practiceController');

const router = express.Router();
router.use(protect);
router.get('/topics/:topicId', controller.getPractice);
router.get('/topics/:topicId/questions/:questionId', controller.getQuestion);
router.post('/topics/:topicId/questions/:questionId/check', controller.check);
router.post('/topics/:topicId/questions/:questionId/submit', controller.submit);
module.exports = router;
