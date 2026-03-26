import React, { useState, useEffect } from 'react';
import '../../styles/SearchView.css';
import useApi from '../../hooks/useApi';
import Avatar from '../Avatar';
import useFriendship from '../../hooks/useFriendship';

const SearchView = ({ query, socket }) => {
  const [users, setUsers] = useState([]);
  const { get, loading } = useApi();
  const { addFriend, acceptRequest, declineRequest, withdrawRequest } = useFriendship();
  const currentUser = JSON.parse(localStorage.getItem('user') || '{}');

  const fetchResults = async () => {
    if (!query.trim()) {
      setUsers([]);
      return;
    }
    try {
      const data = await get(`/friendship/search?q=${query}`);
      setUsers(data);
    } catch (err) {
      console.error('Search error:', err);
    }
  };

  useEffect(() => {
    fetchResults();
  }, [query]);

  // SearchView vẫn giữ Socket Listener riêng để update local status mà không cần fetch lại API
  useEffect(() => {
    if (!socket) return;

    const handleFriendshipUpdate = (data) => {
      setUsers(prevUsers => prevUsers.map(user => {
        const targetId = user._id;
        const isInvolved = (data.sender_id === targetId && data.receiver_id === currentUser.id) ||
                          (data.receiver_id === targetId && data.sender_id === currentUser.id) ||
                          (data.user_id === targetId && data.friend_id === currentUser.id) ||
                          (data.friend_id === targetId && data.user_id === currentUser.id);

        if (isInvolved) {
          let newRelationship = data.status;
          if (data.status === 'pending') {
            newRelationship = data.sender_id === currentUser.id ? 'sent' : 'received';
          }
          return { ...user, relationship: newRelationship, requestId: data.requestId };
        }
        return user;
      }));
    };

    socket.on('friendship_updated', handleFriendshipUpdate);
    return () => socket.off('friendship_updated', handleFriendshipUpdate);
  }, [socket, currentUser.id]);

  const renderActionButton = (user) => {
    switch (user.relationship) {
      case 'none':
        return (
          <button className="btn-action add" onClick={() => addFriend(user._id)}>
            <i className="fa fa-user-plus"></i> Kết bạn
          </button>
        );
      case 'sent':
        return (
          <button className="btn-action withdraw" onClick={() => withdrawRequest(user.requestId)}>
            Thu hồi
          </button>
        );
      case 'received':
        return (
          <div className="action-group">
            <button className="btn-action accept" title="Đồng ý" onClick={() => acceptRequest(user.requestId)}>
              <i className="fa fa-check"></i>
            </button>
            <button className="btn-action decline" title="Từ chối" onClick={() => declineRequest(user.requestId)}>
              <i className="fa fa-times"></i>
            </button>
          </div>
        );
      case 'friend':
        return <span className="status-label">Bạn bè</span>;
      default:
        return null;
    }
  };

  return (
    <div className="list-items search-results">
      <div className="search-header-label" style={{ padding: '10px 15px', fontSize: '12px', color: '#999', textTransform: 'uppercase' }}>
        {loading ? 'Đang tìm kiếm...' : `Kết quả tìm kiếm cho "${query}"`}
      </div>
      
      {users.length === 0 && !loading && <div className="empty-msg">Không tìm thấy người dùng nào</div>}

      {users.map(user => (
        <div key={user._id} className="chat-item search-item">
          <Avatar src={user.avatar_url} name={user.full_name} size="large" />
          <div className="chat-info">
            <h4>{user.full_name}</h4>
            <p>{user.email}</p>
          </div>
          <div className="search-item-actions">
            {renderActionButton(user)}
          </div>
        </div>
      ))}
    </div>
  );
};

export default SearchView;
