const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const {
  sendRequest,
  acceptRequest,
  declineRequest,
  withdrawRequest,
  removeFriend,
  getPendingRequests,
  getSentRequests,
  blockUser,
  unblockUser,
  searchUsers,
  getFriends
} = require('../controllers/friendshipController');

router.get('/search', auth, searchUsers);
router.get('/friends', auth, getFriends);
router.post('/request', auth, sendRequest);
router.put('/accept/:request_id', auth, acceptRequest);
router.delete('/decline/:request_id', auth, declineRequest);
router.delete('/withdraw/:request_id', auth, withdrawRequest);
router.delete('/remove/:friend_id', auth, removeFriend);
router.get('/pending', auth, getPendingRequests);
router.get('/sent', auth, getSentRequests);
router.post('/block', auth, blockUser);
router.post('/unblock', auth, unblockUser);

module.exports = router;