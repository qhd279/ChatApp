import React, { useState, useEffect } from 'react';
import '../styles/Modal.css';
import useApi from '../hooks/useApi';
import Avatar from './Avatar';

const CreateGroupModal = ({ isOpen, onClose, refreshTrigger }) => {
  const [groupName, setGroupName] = useState('');
  const [friends, setFriends] = useState([]);
  const [selectedFriends, setSelectedFriends] = useState([]);
  const { get, post, loading } = useApi();

  const fetchFriends = async () => {
    try {
      const data = await get('/friendship/friends');
      setFriends(data);
    } catch (err) {
      console.error('Error fetching friends:', err);
    }
  };

  useEffect(() => {
    if (isOpen) {
      fetchFriends();
      setGroupName('');
      setSelectedFriends([]);
    }
  }, [isOpen, refreshTrigger]);

  const toggleFriendSelection = (friendId) => {
    if (selectedFriends.includes(friendId)) {
      setSelectedFriends(prev => prev.filter(id => id !== friendId));
    } else {
      setSelectedFriends(prev => [...prev, friendId]);
    }
  };

  const handleCreateGroup = async () => {
    if (!groupName.trim()) {
      alert('Vui lòng nhập tên nhóm');
      return;
    }
    if (selectedFriends.length === 0) {
      alert('Vui lòng chọn ít nhất một thành viên');
      return;
    }

    try {
      await post('/groups/create', {
        name: groupName,
        members: selectedFriends
      });
      onClose();
    } catch (err) {
      console.error('Error creating group:', err);
      alert('Không thể tạo nhóm: ' + (err.response?.data?.message || err.message));
    }
  };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content create-group-modal" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h3>Tạo nhóm mới</h3>
          <button className="close-btn" onClick={onClose}>&times;</button>
        </div>
        
        <div className="modal-body">
          <div className="form-group">
            <label>Tên nhóm</label>
            <input 
              type="text" 
              placeholder="Nhập tên nhóm..." 
              value={groupName}
              onChange={(e) => setGroupName(e.target.value)}
              className="group-name-input"
            />
          </div>

          <div className="friend-selection-label">
            Chọn thành viên ({selectedFriends.length})
          </div>

          {loading ? (
            <div className="empty-msg">Đang tải bạn bè...</div>
          ) : friends.length === 0 ? (
            <div className="empty-msg">Bạn chưa có bạn bè nào để thêm vào nhóm</div>
          ) : (
            <div className="friend-selection-list">
              {friends.map(friend => (
                <div 
                  key={friend._id} 
                  className={`friend-select-item ${selectedFriends.includes(friend._id) ? 'selected' : ''}`}
                  onClick={() => toggleFriendSelection(friend._id)}
                >
                  <Avatar src={friend.avatar_url} name={friend.full_name} size="medium" />
                  <div className="friend-info">
                    <h4>{friend.full_name}</h4>
                  </div>
                  <div className="checkbox-wrapper">
                    <input 
                      type="checkbox" 
                      checked={selectedFriends.includes(friend._id)}
                      readOnly
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="modal-footer" style={{ padding: '15px', borderTop: '1px solid #eee', textAlign: 'right' }}>
          <button className="btn-cancel" onClick={onClose} style={{ marginRight: '10px', padding: '8px 15px', border: 'none', background: '#f0f2f5', borderRadius: '5px', cursor: 'pointer' }}>Hủy</button>
          <button 
            className="btn-submit" 
            onClick={handleCreateGroup}
            disabled={!groupName.trim() || selectedFriends.length === 0}
            style={{ 
              padding: '8px 15px', 
              border: 'none', 
              background: '#007bff', 
              color: 'white', 
              borderRadius: '5px', 
              cursor: (groupName.trim() && selectedFriends.length > 0) ? 'pointer' : 'not-allowed',
              opacity: (groupName.trim() && selectedFriends.length > 0) ? 1 : 0.6
            }}
          >
            Tạo nhóm
          </button>
        </div>
      </div>
    </div>
  );
};

export default CreateGroupModal;
