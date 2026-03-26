const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const { getConversations, createConversation, getMessages, sendMessage, getConversationById, markAsRead } = require('../controllers/chatController');

router.get('/conversations', auth, getConversations);
router.post('/migrate-members', auth, require('../controllers/chatController').migrateMembers);
router.get('/conversations/:conversationId', auth, getConversationById);
router.post('/conversations', auth, createConversation);
router.post('/conversations/:conversationId/mark-as-read', auth, markAsRead);
router.get('/messages/:conversationId', auth, getMessages);
router.post('/messages', auth, sendMessage);

module.exports = router;