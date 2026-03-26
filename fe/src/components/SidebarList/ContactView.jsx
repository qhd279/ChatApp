import React, { useState, useEffect } from 'react';
import '../../styles/ContactView.css';
import Avatar from '../Avatar';
import RequestModal from '../RequestModal';
import CreateGroupModal from '../CreateGroupModal';
import useApi from '../../hooks/useApi';

const ContactView = ({ socket, refreshTrigger, onSelectChat }) => {
  const [activeContactTab, setActiveContactTab] = useState('friends');
  const [isRequestModalOpen, setIsRequestModalOpen] = useState(false);
  const [isGroupModalOpen, setIsGroupModalOpen] = useState(false);
  const [friends, setFriends] = useState([]);
  const [groups, setGroups] = useState([]);
  const [requestCount, setRequestCount] = useState(0);
  const { get, post, loading } = useApi();

  const fetchFriends = async () => {
    try {
      const data = await get('/friendship/friends');
      setFriends(data);
    } catch (err) {
      console.error('Error fetching friends:', err);
    }
  };

  const fetchGroups = async () => {
    try {
      const data = await get('/groups/my-groups');
      setGroups(data);
    } catch (err) {
      console.error('Error fetching groups:', err);
    }
  };

  const fetchRequestCount = async () => {
    try {
      const data = await get('/friendship/requests');
      // Chỉ đếm những request mà mình là người nhận
      const pendingReceived = data.filter(req => req.status === 'pending');
      setRequestCount(pendingReceived.length);
    } catch (err) {
      console.error('Error fetching requests:', err);
    }
  };

  useEffect(() => {
    fetchFriends();
    fetchGroups();
    fetchRequestCount();
  }, [refreshTrigger]);

  // Cập nhật request count khi có sự kiện từ socket
  useEffect(() => {
    if (!socket) return;
    const handleUpdate = () => fetchRequestCount();
    socket.on('friendship_updated', handleUpdate);
    return () => socket.off('friendship_updated', handleUpdate);
  }, [socket]);

  const handleSelectFriend = async (friend) => {
    try {
      // Tìm hoặc tạo cuộc trò chuyện riêng với bạn bè
      const conversation = await post('/chat/conversations', { 
        members: [friend._id],
        type: 'private'
      });
      
      // Bổ sung thông tin members để ChatHeader có thể hiển thị
      // Vì API post('/chat/conversations') có thể chỉ trả về object thô chưa populate
      if (!conversation.members || typeof conversation.members[0] === 'string') {
        const fullConversation = await get(`/chat/conversations/${conversation._id}`);
        onSelectChat(fullConversation);
      } else {
        onSelectChat(conversation);
      }
    } catch (err) {
      console.error('Lỗi khi chọn bạn bè:', err);
    }
  };

  const handleSelectGroup = async (group) => {
    try {
      // Lấy thông tin hội thoại của nhóm
      const conversation = await get(`/chat/conversations/${group.conversation_id}`);
      onSelectChat(conversation);
    } catch (err) {
      console.error('Lỗi khi chọn nhóm:', err);
    }
  };

  return (
    <>
      <div className="contact-tabs">
        <button 
          className={`tab ${activeContactTab === 'friends' ? 'active' : ''}`} 
          onClick={() => setActiveContactTab('friends')}
        >
          Bạn bè
        </button>
        <button 
          className={`tab ${activeContactTab === 'groups' ? 'active' : ''}`} 
          onClick={() => setActiveContactTab('groups')}
        >
          Nhóm
        </button>
      </div>

      <div className="list-items">
        {/* BẠN BÈ */}
        <div className={`contact-list friends ${activeContactTab === 'friends' ? 'active' : ''}`}>
          <div className="chat-item special-item" onClick={() => setIsRequestModalOpen(true)}>
            <div className="special-icon">
              <i className="fa-solid fa-user-plus"></i>
            </div>
            <div className="friend-info">
              <h4>Lời mời kết bạn</h4>
            </div>
            {requestCount > 0 && (
              <div className="chat-meta">
                <span className="unread-badge">{requestCount}</span>
              </div>
            )}
          </div>

          {loading && <div className="empty-msg">Đang tải...</div>}

          {!loading && friends.length === 0 && (
            <div className="empty-msg">Chưa có bạn bè nào</div>
          )}

          {friends.map(friend => (
            <div 
              key={friend._id} 
              className="chat-item"
              onClick={() => handleSelectFriend(friend)}
            >
              <div className="avatar-wrapper">
                <Avatar src={friend.avatar_url} name={friend.full_name} size="large" />
                <span className={`status-indicator ${friend.status}`}></span>
              </div>
              <div className="friend-info">
                <h4>{friend.full_name}</h4>
                <p style={{ color: friend.status === 'online' ? '#2ecc71' : '#999' }}>
                  {friend.status === 'online' ? 'Đang hoạt động' : 'Ngoại tuyến'}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* NHÓM */}
        <div className={`contact-list groups ${activeContactTab === 'groups' ? 'active' : ''}`}>
          <div className="chat-item special-item" onClick={() => setIsGroupModalOpen(true)}>
            <div className="special-icon">
              <i className="fa-solid fa-users-rectangle"></i>
            </div>
            <div className="friend-info">
              <h4>Tạo nhóm mới</h4>
            </div>
          </div>

          {!loading && groups.length === 0 && (
            <div className="empty-msg">Bạn chưa tham gia nhóm nào</div>
          )}

          {groups.map(group => (
            <div 
              key={group._id} 
              className="chat-item"
              onClick={() => handleSelectGroup(group)}
            >
              <div className="avatar-wrapper">
                <Avatar src={group.avatar_url} name={group.name} size="large" />
              </div>
              <div className="friend-info">
                <h4>{group.name}</h4>
                <p>{group.members.length} thành viên</p>
              </div>
            </div>
          ))}
        </div>
      </div>
      
      <RequestModal 
        isOpen={isRequestModalOpen} 
        onClose={() => setIsRequestModalOpen(false)} 
        socket={socket}
        refreshTrigger={refreshTrigger}
      />

      <CreateGroupModal
        isOpen={isGroupModalOpen}
        onClose={() => setIsGroupModalOpen(false)}
        refreshTrigger={refreshTrigger}
      />
    </>
  );
};

export default ContactView;
