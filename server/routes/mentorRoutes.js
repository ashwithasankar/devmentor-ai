const express = require('express');

const router = express.Router();

const {
  chatWithMentor,
} = require('../controllers/mentorController');

const { protect } = require('../middleware/authMiddleware');

router.post('/chat', protect, chatWithMentor);

module.exports = router;