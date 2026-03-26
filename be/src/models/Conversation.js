/*const mongoose = require('mongoose');

const conversationSchema = new mongoose.Schema({
  type: { 
    type: String, 
    enum: ['private', 'group'], 
    default: 'private' 
  },

  members: [{ 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User' 
  }],

  group_id: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Group', 
    default: null 
  },

  last_message: {
    message_id: { 
      type: mongoose.Schema.Types.ObjectId, 
      ref: 'Message',
      default: null // 👈 null = tin nhắn hệ thống
    },

    sender_id: { 
      type: mongoose.Schema.Types.ObjectId, 
      ref: 'User',
      default: null // 👈 hệ thống không có người gửi
    },

    type: {
      type: String,
      enum: ['user', 'system'],
      default: 'system'
    },

    content: {
      type: String,
      default: 'Cuộc trò chuyện được tạo'
    },

    created_at: {
      type: Date,
      default: Date.now
    }
  },

  created_at: { 
    type: Date, 
    default: Date.now 
  },

  updated_at: { 
    type: Date, 
    default: Date.now 
  }
});


conversationSchema.pre('save', function() {
  if (!this.last_message) {
    this.last_message = {};
  }

  this.updated_at = new Date();
});*/


const mongoose = require('mongoose');

const lastMessageSchema = new mongoose.Schema({
  message_id: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Message',
    default: null // system message không link tới messages
  },
  sender_id: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User',
    default: null // system message không có người gửi
  },
  type: {
    type: String,
    enum: ['user', 'system'],
    default: 'system'
  },
  content: {
    type: String,
    default: '' // sẽ set tự động theo type conversation
  },
  created_at: {
    type: Date,
    default: Date.now
  }
}, { _id: false });

const conversationSchema = new mongoose.Schema({
  type: { 
    type: String, 
    enum: ['private', 'group'], 
    default: 'private' 
  },
  members: [{ 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User' 
  }],
  group_id: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Group', 
    default: null 
  },
  last_message: {
    type: lastMessageSchema,
    default: () => ({})
  },
  created_at: { 
    type: Date, 
    default: Date.now 
  },
  updated_at: { 
    type: Date, 
    default: Date.now 
  }
});

//  Hook trước khi lưu: tự động đặt nội dung tin nhắn cuối cùng theo loại
conversationSchema.pre('save', async function() {
  // Nếu last_message chưa có content → set mặc định
  if (!this.last_message || !this.last_message.content) {
    if (this.type === 'private') {
      this.last_message = {
        type: 'system',
        sender_id: null,
        message_id: null,
        content: 'Bạn và một người đã bắt đầu trò chuyện',
        created_at: new Date()
      };
    } else if (this.type === 'group') {
      this.last_message = {
        type: 'system',
        sender_id: null,
        message_id: null,
        content: 'Nhóm đã được tạo',
        created_at: new Date()
      };
    }
  }

  // Luôn cập nhật updated_at
  this.updated_at = new Date();
});

module.exports = mongoose.model('Conversation', conversationSchema);