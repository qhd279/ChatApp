const Group = require('../models/Group');
const Conversation = require('../models/Conversation');
const ConversationMember = require('../models/ConversationMember');

// Tạo nhóm mới
exports.createGroup = async (req, res) => {
  try {
    const { name, members, avatar_url } = req.body;
    
    // members từ FE chỉ là mảng các user_id
    // Cần thêm owner_id vào danh sách thành viên
    const allMemberIds = [...new Set([...members, req.user.id])];

    // 1. Tạo Conversation trước để lấy ID
    const conversation = new Conversation({
      type: 'group',
      members: allMemberIds,
    });
    await conversation.save();

    // 2. Tạo Group và link tới Conversation
    const groupMembers = allMemberIds.map(id => ({
      user_id: id,
      role: id === req.user.id ? 'owner' : 'member',
      joined_at: new Date()
    }));

    const group = new Group({
      name,
      avatar_url,
      owner_id: req.user.id,
      conversation_id: conversation._id,
      members: groupMembers,
      admins: [req.user.id] // Owner mặc định là admin
    });
    await group.save();

    // 3. Update Conversation với group_id
    conversation.group_id = group._id;
    await conversation.save();

    // 4. Tạo ConversationMember cho từng người
    const memberPromises = allMemberIds.map(userId => {
      return new ConversationMember({
        conversation_id: conversation._id,
        user_id: userId,
        role: userId === req.user.id ? 'admin' : 'member'
      }).save();
    });
    await Promise.all(memberPromises);

    // 5. Thông báo cho tất cả thành viên qua Socket
    const io = req.app.get('io');
    allMemberIds.forEach(memberId => {
      io.to(memberId.toString()).emit('friendship_updated'); // Dùng chung event để trigger refresh
    });

    res.status(201).json({
      message: 'Tạo nhóm thành công',
      group,
      conversation
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Lấy danh sách nhóm của người dùng
exports.getMyGroups = async (req, res) => {
  try {
    const groups = await Group.find({ 'members.user_id': req.user.id })
      .populate('owner_id', 'full_name avatar_url')
      .sort({ created_at: -1 });
    res.json(groups);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
