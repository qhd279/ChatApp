import React from 'react';
import '../../styles/MainChat.css';
import Avatar from '../Avatar';

const ChatHeader = ({ selectedConversation, currentUser }) => {
  if (!selectedConversation) return null;

  const isGroup = selectedConversation.type === 'group';
  let displayName = '';
  let displayAvatar = '';
  let displayStatus = '';
  let statusColor = '#999';

  const currentUserId = (currentUser.id || currentUser._id)?.toString();

  if (isGroup) {
    displayName = selectedConversation.group_id?.name || 'Nhóm không tên';
    displayAvatar = selectedConversation.group_id?.avatar_url || '';
    displayStatus = `${selectedConversation.members?.length || 0} thành viên`;
    statusColor = '#555';
  } else {
    const otherMember = selectedConversation.members?.find(m => m._id?.toString() !== currentUserId);
    displayName = otherMember?.full_name || 'Người dùng';
    displayAvatar = otherMember?.avatar_url || '';
    const isOnline = otherMember?.status === 'online';
    displayStatus = isOnline ? 'Đang hoạt động' : 'Ngoại tuyến';
    statusColor = isOnline ? '#2ecc71' : '#e74c3c';
  }

  return (
    <header className="chat-main-header">
      <div className="user-status">
        <Avatar src={displayAvatar} name={displayName} size="medium" />
        <div style={{ marginLeft: '12px' }}>
          <h4>{displayName}</h4>
          <span style={{ color: statusColor, fontSize: '0.85rem' }}>{displayStatus}</span>
        </div>
      </div>

      <div className="header-icons">
        <i className="fa-solid fa-phone"></i>
        <i className="fa-solid fa-video"></i>
        <i className="fa-solid fa-circle-info"></i>
      </div>
    </header>
  );
};

export default ChatHeader;
