const Conversation = require('../models/Conversation');
const Message = require('../models/Message');
const ConversationMember = require('../models/ConversationMember');

// Migration: Tạo ConversationMember cho các cuộc hội thoại cũ chưa có
exports.migrateMembers = async (req, res) => {
  try {
    const conversations = await Conversation.find({});
    let createdCount = 0;

    for (const conv of conversations) {
      for (const userId of conv.members) {
        // Kiểm tra xem đã có record chưa
        const exists = await ConversationMember.findOne({
          conversation_id: conv._id,
          user_id: userId
        });

        if (!exists) {
          await new ConversationMember({
            conversation_id: conv._id,
            user_id: userId,
            role: conv.type === 'group' && conv.group_id ? 'member' : 'member' 
            // Có thể bổ sung logic check owner/admin của group ở đây nếu cần
          }).save();
          createdCount++;
        }
      }
    }

    res.json({ message: `Đã tạo ${createdCount} bản ghi thành viên mới.` });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Lấy danh sách hội thoại của người dùng
exports.getConversations = async (req, res) => {
  try {
    // Tìm tất cả các membership của người dùng này
    const memberships = await ConversationMember.find({ 
      user_id: req.user.id,
      left_at: null 
    })
    .populate({
      path: 'conversation_id',
      populate: [
        { path: 'members', select: 'full_name avatar_url status' },
        { path: 'group_id', select: 'name avatar_url' }
      ]
    })
    .sort({ updatedAt: -1 });

    const results = memberships
      .filter(m => m.conversation_id) // Chỉ lấy những membership có conversation tồn tại
      .map(m => {
        const conv = m.conversation_id.toObject();
        return {
          ...conv,
          unread_count: m.unread_count,
          role: m.role,
          last_read_message_id: m.last_read_message_id
        };
      });

    // Sắp xếp lại theo updated_at của conversation
    results.sort((a, b) => new Date(b.updated_at) - new Date(a.updated_at));

    res.json(results);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Tạo hội thoại mới (Dành cho chat cá nhân)
exports.createConversation = async (req, res) => {
  try {
    const { members, type } = req.body;
    
    // Đảm bảo có đúng 2 thành viên cho chat cá nhân
    const allMemberIds = [...new Set([...members, req.user.id])];

    // Kiểm tra xem đã có conversation giữa 2 người chưa
    if (type === 'private' || !type) {
      const existing = await Conversation.findOne({
        type: 'private',
        members: { $all: allMemberIds, $size: allMemberIds.length }
      });
      if (existing) return res.json(existing);
    }

    const conversation = new Conversation({
      type: type || 'private',
      members: allMemberIds
    });

    await conversation.save();

    // Tạo ConversationMember cho từng người
    const memberPromises = allMemberIds.map(userId => {
      return new ConversationMember({
        conversation_id: conversation._id,
        user_id: userId,
        role: 'member' // Mặc định là member cho private chat
      }).save();
    });

    await Promise.all(memberPromises);

    res.status(201).json(conversation);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Lấy tin nhắn trong hội thoại
exports.getMessages = async (req, res) => {
  try {
    const messages = await Message.find({ conversation_id: req.params.conversationId })
      .populate('sender_id', 'full_name avatar_url')
      .sort({ created_at: 1 });
    res.json(messages);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Gửi tin nhắn
exports.sendMessage = async (req, res) => {
  try {
    const { content, type, conversation_id } = req.body;
    
    const message = new Message({
      conversation_id,
      sender_id: req.user.id,
      content,
      type: type || 'text'
    });

    await message.save();
    
    // Populate thông tin người gửi để gửi qua socket
    const populatedMessage = await Message.findById(message._id).populate('sender_id', 'full_name avatar_url');

    // Cập nhật tin nhắn cuối cùng trong Conversation
    await Conversation.findByIdAndUpdate(conversation_id, { 
      last_message: {
        message_id: message._id,
        sender_id: req.user.id,
        content: content,
        created_at: message.created_at,
        type: 'user'
      },
      updated_at: Date.now()
    });

    // Tăng unread_count cho các thành viên khác TRONG PHÒNG
    await ConversationMember.updateMany(
      { 
        conversation_id, 
        user_id: { $ne: req.user.id },
        left_at: null
      },
      { $inc: { unread_count: 1 } }
    );

    // Cập nhật last_read_message_id cho người gửi
    await ConversationMember.findOneAndUpdate(
      { conversation_id, user_id: req.user.id },
      { last_read_message_id: message._id, unread_count: 0 }
    );

    // Realtime: Gửi tin nhắn đến tất cả thành viên qua room cá nhân của họ
    const io = req.app.get('io');
    const conversation = await Conversation.findById(conversation_id);
    if (conversation && conversation.members) {
      conversation.members.forEach(memberId => {
        io.to(memberId.toString()).emit('new_message', populatedMessage);
      });
    }

    res.status(201).json(populatedMessage);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Đánh dấu đã xem toàn bộ tin nhắn trong hội thoại
exports.markAsRead = async (req, res) => {
  try {
    const { conversationId } = req.params;
    
    // Tìm tin nhắn cuối cùng trong hội thoại
    const lastMessage = await Message.findOne({ conversation_id: conversationId })
      .sort({ created_at: -1 });

    await ConversationMember.findOneAndUpdate(
      { conversation_id: conversationId, user_id: req.user.id },
      { 
        unread_count: 0,
        last_read_message_id: lastMessage ? lastMessage._id : null
      }
    );

    res.json({ message: 'Đã đánh dấu đã xem' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Lấy thông tin một hội thoại theo ID
exports.getConversationById = async (req, res) => {
  try {
    const conversation = await Conversation.findById(req.params.conversationId)
      .populate('members', 'full_name avatar_url status')
      .populate('group_id', 'name avatar_url');
    
    if (!conversation) {
      return res.status(404).json({ message: 'Không tìm thấy hội thoại' });
    }

    // Tìm membership của người dùng này trong hội thoại
    const membership = await ConversationMember.findOne({
      conversation_id: req.params.conversationId,
      user_id: req.user.id,
      left_at: null
    });

    if (!membership) {
      return res.status(403).json({ message: 'Bạn không có quyền truy cập hội thoại này' });
    }

    const result = {
      ...conversation.toObject(),
      unread_count: membership.unread_count,
      role: membership.role,
      last_read_message_id: membership.last_read_message_id
    };

    res.json(result);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};