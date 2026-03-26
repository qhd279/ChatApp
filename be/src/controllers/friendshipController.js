const Friendship = require('../models/Friendship');
const User = require('../models/User');
const Conversation = require('../models/Conversation');

// Gửi lời mời kết bạn
exports.sendRequest = async (req, res) => {
  try {
    const { friend_id } = req.body;
    const user_id = req.user.id;

    if (user_id === friend_id) {
      return res.status(400).json({ message: 'Bạn không thể kết bạn với chính mình' });
    }

    // Kiểm tra xem đã có quan hệ nào chưa
    const existing = await Friendship.findOne({
      $or: [
        { user_id, friend_id },
        { user_id: friend_id, friend_id: user_id }
      ]
    });

    if (existing) {
      if (existing.status === 'accepted') return res.status(400).json({ message: 'Đã là bạn bè' });
      if (existing.status === 'pending') return res.status(400).json({ message: 'Lời mời đang chờ xử lý' });
      if (existing.status === 'blocked') return res.status(400).json({ message: 'Người dùng đã bị chặn' });
    }

    const request = new Friendship({ user_id, friend_id, status: 'pending' });
    await request.save();

    // Realtime: Thông báo cho người nhận và người gửi
    const io = req.app.get('io');
    const updatePayload = {
      type: 'request_sent',
      sender_id: user_id,
      receiver_id: friend_id,
      status: 'pending',
      requestId: request._id
    };
    
    io.to(friend_id).emit('friendship_updated', updatePayload);
    io.to(user_id).emit('friendship_updated', updatePayload);

    res.status(201).json({ message: 'Đã gửi lời mời kết bạn', request });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Chấp nhận kết bạn
exports.acceptRequest = async (req, res) => {
  try {
    const { request_id } = req.params;
    const request = await Friendship.findById(request_id);

    if (!request) return res.status(404).json({ message: 'Không tìm thấy lời mời' });
    if (request.friend_id.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Bạn không có quyền chấp nhận lời mời này' });
    }

    request.status = 'accepted';
    request.updated_at = Date.now();
    await request.save();

    // Tự động tạo Conversation (chat riêng) nếu chưa có
    const members = [request.user_id, request.friend_id];
    let conversation = await Conversation.findOne({
      type: 'private',
      members: { $all: members, $size: 2 }
    });

    if (!conversation) {
      conversation = new Conversation({
        type: 'private',
        members: members
      });
      await conversation.save();
    }

    // Realtime
    const io = req.app.get('io');
    const updatePayload = {
      type: 'request_accepted',
      user_id: request.user_id,
      friend_id: request.friend_id,
      status: 'accepted',
      requestId: request._id,
      conversation_id: conversation._id
    };
    io.to(request.user_id.toString()).emit('friendship_updated', updatePayload);
    io.to(request.friend_id.toString()).emit('friendship_updated', updatePayload);

    res.json({ message: 'Đã trở thành bạn bè và tạo cuộc trò chuyện', request, conversation });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Từ chối lời mời (Xóa bản ghi)
exports.declineRequest = async (req, res) => {
  try {
    const { request_id } = req.params;
    const request = await Friendship.findOne({
      _id: request_id,
      friend_id: req.user.id,
      status: 'pending'
    });

    if (!request) return res.status(404).json({ message: 'Không tìm thấy lời mời để từ chối' });
    
    const sender_id = request.user_id;
    const receiver_id = request.friend_id;
    
    await Friendship.findByIdAndDelete(request_id);

    // Realtime
    const io = req.app.get('io');
    const updatePayload = {
      type: 'request_declined',
      sender_id,
      receiver_id,
      status: 'none',
      requestId: null
    };
    io.to(sender_id.toString()).emit('friendship_updated', updatePayload);
    io.to(receiver_id.toString()).emit('friendship_updated', updatePayload);

    res.json({ message: 'Đã từ chối lời mời kết bạn' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Thu hồi lời mời đã gửi (Xóa bản ghi)
exports.withdrawRequest = async (req, res) => {
  try {
    const { request_id } = req.params;
    const request = await Friendship.findOne({
      _id: request_id,
      user_id: req.user.id,
      status: 'pending'
    });

    if (!request) return res.status(404).json({ message: 'Không tìm thấy lời mời để thu hồi' });
    
    const sender_id = request.user_id;
    const receiver_id = request.friend_id;

    await Friendship.findByIdAndDelete(request_id);

    // Realtime
    const io = req.app.get('io');
    const updatePayload = {
      type: 'request_withdrawn',
      sender_id,
      receiver_id,
      status: 'none',
      requestId: null
    };
    io.to(sender_id.toString()).emit('friendship_updated', updatePayload);
    io.to(receiver_id.toString()).emit('friendship_updated', updatePayload);

    res.json({ message: 'Đã thu hồi lời mời kết bạn' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Xóa bạn
exports.removeFriend = async (req, res) => {
  try {
    const { friend_id } = req.params;
    const user_id = req.user.id;
    const friendship = await Friendship.findOneAndDelete({
      status: 'accepted',
      $or: [
        { user_id, friend_id },
        { user_id: friend_id, friend_id: user_id }
      ]
    });

    if (!friendship) return res.status(404).json({ message: 'Không tìm thấy quan hệ bạn bè' });

    // Realtime
    const io = req.app.get('io');
    const updatePayload = {
      type: 'friend_removed',
      user_id,
      friend_id,
      status: 'none',
      requestId: null
    };
    io.to(user_id).emit('friendship_updated', updatePayload);
    io.to(friend_id).emit('friendship_updated', updatePayload);

    res.json({ message: 'Đã xóa bạn bè' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Tìm kiếm người dùng và trả về trạng thái quan hệ
exports.searchUsers = async (req, res) => {
  try {
    const { q } = req.query;
    const current_user_id = req.user.id;

    if (!q) return res.json([]);

    // Tìm kiếm user theo tên, email hoặc phone (loại trừ bản thân)
    const users = await User.find({
      _id: { $ne: current_user_id },
      $or: [
        { full_name: { $regex: q, $options: 'i' } },
        { email: { $regex: q, $options: 'i' } },
        { phone: { $regex: q, $options: 'i' } }
      ]
    }).select('full_name email phone avatar_url status');

    // Lấy danh sách quan hệ của current_user với các users tìm được
    const friendships = await Friendship.find({
      $or: [
        { user_id: current_user_id, friend_id: { $in: users.map(u => u._id) } },
        { user_id: { $in: users.map(u => u._id) }, friend_id: current_user_id }
      ]
    });

    // Kết hợp dữ liệu
    const results = users.map(user => {
      const friendship = friendships.find(f => 
        f.user_id.toString() === user._id.toString() || 
        f.friend_id.toString() === user._id.toString()
      );

      let relationship = 'none';
      let requestId = null;

      if (friendship) {
        if (friendship.status === 'accepted') {
          relationship = 'friend';
        } else if (friendship.status === 'pending') {
          if (friendship.user_id.toString() === current_user_id) {
            relationship = 'sent'; // Mình gửi lời mời
          } else {
            relationship = 'received'; // Người ta gửi cho mình
          }
          requestId = friendship._id;
        } else if (friendship.status === 'blocked') {
          relationship = 'blocked';
        }
      }

      return {
        ...user.toObject(),
        relationship,
        requestId
      };
    });

    res.json(results);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Danh sách lời mời nhận được
exports.getPendingRequests = async (req, res) => {
  try {
    const requests = await Friendship.find({ 
      friend_id: req.user.id, 
      status: 'pending' 
    }).populate('user_id', 'full_name email avatar_url');
    res.json(requests);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Danh sách lời mời đã gửi
exports.getSentRequests = async (req, res) => {
  try {
    const requests = await Friendship.find({ 
      user_id: req.user.id, 
      status: 'pending' 
    }).populate('friend_id', 'full_name email avatar_url');
    res.json(requests);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Danh sách bạn bè (Đã chấp nhận)
exports.getFriends = async (req, res) => {
  try {
    const friends = await Friendship.find({
      $or: [
        { user_id: req.user.id },
        { friend_id: req.user.id }
      ],
      status: 'accepted'
    }).populate('user_id', 'full_name email avatar_url status')
      .populate('friend_id', 'full_name email avatar_url status');

    // Chuyển đổi dữ liệu để lấy thông tin của người kia (không phải mình)
    const results = friends.map(f => {
      const targetUser = f.user_id._id.toString() === req.user.id ? f.friend_id : f.user_id;
      return {
        _id: targetUser._id,
        full_name: targetUser.full_name,
        email: targetUser.email,
        avatar_url: targetUser.avatar_url,
        status: targetUser.status,
        friendship_id: f._id
      };
    });

    res.json(results);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Chặn người dùng
exports.blockUser = async (req, res) => {
  try {
    const { target_id } = req.body;
    const user_id = req.user.id;

    let friendship = await Friendship.findOne({
      $or: [
        { user_id, friend_id: target_id },
        { user_id: target_id, friend_id: user_id }
      ]
    });

    if (friendship) {
      friendship.status = 'blocked';
      friendship.blocked_by = user_id;
      friendship.updated_at = Date.now();
      await friendship.save();
    } else {
      friendship = new Friendship({
        user_id,
        friend_id: target_id,
        status: 'blocked',
        blocked_by: user_id
      });
      await friendship.save();
    }

    res.json({ message: 'Đã chặn người dùng', friendship });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Hủy chặn
exports.unblockUser = async (req, res) => {
  try {
    const { target_id } = req.body;
    const friendship = await Friendship.findOneAndDelete({
      status: 'blocked',
      blocked_by: req.user.id,
      $or: [
        { user_id: req.user.id, friend_id: target_id },
        { user_id: target_id, friend_id: req.user.id }
      ]
    });

    if (!friendship) return res.status(404).json({ message: 'Không tìm thấy bản ghi chặn' });
    res.json({ message: 'Đã hủy chặn' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};