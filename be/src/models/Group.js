const mongoose = require('mongoose');

const groupSchema = new mongoose.Schema({
  name: { type: String, required: true },
  avatar_url: { type: String, default: null },
  owner_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  conversation_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Conversation', required: true },
  members: [{
    user_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    role: { type: String, enum: ['owner', 'admin', 'member'], default: 'member' },
    joined_at: { type: Date, default: Date.now },
    left_at: { type: Date, default: null },
    is_muted: { type: Boolean, default: false }
  }],
  admins: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  settings: {
    only_admin_can_send: { type: Boolean, default: false },
    only_admin_can_add: { type: Boolean, default: false }
  },
  created_at: { type: Date, default: Date.now },
  updated_at: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Group', groupSchema);
