const mongoose = require('mongoose');

const friendshipSchema = new mongoose.Schema({
  user_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  friend_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  status: { type: String, enum: ['pending', 'accepted', 'declined', 'blocked'], default: 'pending' },
  blocked_by: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  created_at: { type: Date, default: Date.now },
  updated_at: { type: Date, default: Date.now }
});

// Cặp bạn bè duy nhất
friendshipSchema.index({ user_id: 1, friend_id: 1 }, { unique: true });

module.exports = mongoose.model('Friendship', friendshipSchema);
//hien thi thong bao so luong loi moi ket ban moi chua xem  realtime(tu be de khi refesh ko bi mat)