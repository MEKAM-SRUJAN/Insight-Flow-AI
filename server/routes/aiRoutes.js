const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const { chatWithData, getChatHistory, clearChatHistory } = require('../controllers/aiController');

router.post('/chat', protect, chatWithData);
router.route('/history/:datasetId').get(protect, getChatHistory).delete(protect, clearChatHistory);

module.exports = router;
