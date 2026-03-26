import React, { useState, useEffect } from 'react';
import '../styles/Modal.css';
import useApi from '../hooks/useApi';
import Avatar from './Avatar';
import useFriendship from '../hooks/useFriendship';

const RequestModal = ({ isOpen, onClose, refreshTrigger }) => {
  const [activeTab, setActiveTab] = useState('received'); // 'received' or 'sent'
  const [requests, setRequests] = useState([]);
  const { get, loading } = useApi();
  const { acceptRequest, declineRequest, withdrawRequest } = useFriendship();

  const fetchRequests = async () => {
    try {
      const endpoint = activeTab === 'received' ? '/friendship/pending' : '/friendship/sent';
      const data = await get(endpoint);
      setRequests(data);
    } catch (err) {
      console.error('Error fetching requests:', err);
    }
  };

  useEffect(() => {
    if (isOpen) {
      fetchRequests();
    }
  }, [isOpen, activeTab, refreshTrigger]); // Fetch lại khi tab đổi hoặc có signal realtime

  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h3>Lời mời kết bạn</h3>
          <button className="close-btn" onClick={onClose}>&times;</button>
        </div>
        
        <div className="modal-tabs">
          <button 
            className={`tab ${activeTab === 'received' ? 'active' : ''}`}
            onClick={() => setActiveTab('received')}
          >
            Đã nhận
          </button>
          <button 
            className={`tab ${activeTab === 'sent' ? 'active' : ''}`}
            onClick={() => setActiveTab('sent')}
          >
            Đã gửi
          </button>
        </div>

        <div className="modal-body">
          {loading ? (
            <div className="empty-msg">Đang tải...</div>
          ) : requests.length === 0 ? (
            <div className="empty-msg">Không có lời mời nào</div>
          ) : (
            <div className="request-list">
              {requests.map(req => {
                const targetUser = activeTab === 'received' ? req.user_id : req.friend_id;
                return (
                  <div key={req._id} className="request-item">
                    <Avatar src={targetUser.avatar_url} name={targetUser.full_name} size="medium" />
                    <div className="request-info">
                      <h4>{targetUser.full_name}</h4>
                      <p>{targetUser.email}</p>
                    </div>
                    <div className="request-actions">
                      {activeTab === 'received' ? (
                        <>
                          <button className="btn-action accept" onClick={() => acceptRequest(req._id)}>Đồng ý</button>
                          <button className="btn-action decline" onClick={() => declineRequest(req._id)}>Từ chối</button>
                        </>
                      ) : (
                        <button className="btn-action withdraw" onClick={() => withdrawRequest(req._id)}>Thu hồi</button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default RequestModal;
