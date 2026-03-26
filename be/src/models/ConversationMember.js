const mongoose = require('mongoose');

const conversationMemberSchema = new mongoose.Schema({
  conversation_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Conversation',
    required: true
  },
  user_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  role: {
    type: String,
    enum: ['admin', 'member'],
    default: 'member'
  },
  last_read_message_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Message',
    default: null
  },
  unread_count: {
    type: Number,
    default: 0
  },
  joined_at: {
    type: Date,
    default: Date.now
  },
  left_at: {
    type: Date,
    default: null
  }
}, { timestamps: true });

// Index để tối ưu tìm kiếm và đảm bảo tính duy nhất
conversationMemberSchema.index({ conversation_id: 1, user_id: 1 }, { unique: true });
conversationMemberSchema.index({ user_id: 1 });
conversationMemberSchema.index({ conversation_id: 1 });

module.exports = mongoose.model('ConversationMember', conversationMemberSchema);
