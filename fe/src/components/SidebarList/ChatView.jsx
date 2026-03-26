import React, { useEffect, useState, useCallback, useRef } from 'react';
import Avatar from '../Avatar';
import useApi from '../../hooks/useApi';

const ChatView = ({ onSelectChat, socket, selectedConversationId }) => {
  const [conversations, setConversations] = useState([]);
  const { get, post, loading } = useApi();
  const currentUser = JSON.parse(localStorage.getItem('user') || '{}');
  
  const selectedConvIdRef = useRef(selectedConversationId);
  const activeRoomRef = useRef(null);

  useEffect(() => {
    selectedConvIdRef.current = selectedConversationId;
  }, [selectedConversationId]);

  const fetchConversations = useCallback(async () => {
    try {
      const data = await get('/chat/conversations');
      setConversations(data);
    } catch (err) {
      console.error('Lỗi khi tải danh sách hội thoại:', err);
    }
  }, [get]);

  useEffect(() => {
    fetchConversations();
  }, [fetchConversations]);

  // Join room khi nhấn vào cuộc trò chuyện và Leave khi chuyển sang cái khác
  useEffect(() => {
    if (!socket || !selectedConversationId) {
      // Nếu không có phòng nào được chọn, và đang ở một phòng, rời phòng đó
      if (activeRoomRef.current) {
        socket.emit('leave_conversation', activeRoomRef.current);
        activeRoomRef.current = null;
      }
      return;
    }

    // Nếu phòng mới khác phòng đang active
    if (activeRoomRef.current !== selectedConversationId) {
      // Rời phòng cũ nếu có
      if (activeRoomRef.current) {
        socket.emit('leave_conversation', activeRoomRef.current);
      }
      
      // Tham gia phòng mới
      socket.emit('join_conversation', selectedConversationId);
      activeRoomRef.current = selectedConversationId;
    }

    // Không cần cleanup rỗng ở đây để tránh Strict Mode trigger leave liên tục
    // Việc leave sẽ được xử lý khi selectedConversationId thay đổi hoặc component unmount thực sự
    return () => {
      // Chỉ thực sự leave khi unmount hẳn hoi
    };
  }, [socket, selectedConversationId]);

  // Cleanup effect riêng biệt khi component unmount hẳn hoi
  useEffect(() => {
    return () => {
      if (socket && activeRoomRef.current) {
        socket.emit('leave_conversation', activeRoomRef.current);
      }
    };
  }, [socket]);

  // Đánh dấu đã xem khi hội thoại được chọn
  useEffect(() => {
    if (selectedConversationId) {
      const markRead = async () => {
        try {
          await post(`/chat/conversations/${selectedConversationId}/mark-as-read`);
          setConversations(prev => prev.map(conv => 
            conv._id === selectedConversationId ? { ...conv, unread_count: 0 } : conv
          ));
        } catch (err) {
          console.error('Lỗi khi đánh dấu đã xem:', err);
        }
      };
      markRead();
    }
  }, [selectedConversationId, post]);

  useEffect(() => {
    if (!socket) return;

    const handleNewMessage = (message) => {
      setConversations(prev => {
        const index = prev.findIndex(c => c._id === message.conversation_id);
        if (index === -1) {
          fetchConversations();
          return prev;
        }

        const updatedConversations = [...prev];
        const conv = { ...updatedConversations[index] };

        const senderId = message.sender_id?._id || message.sender_id;
        const currentUserId = (currentUser.id || currentUser._id)?.toString();

        const isFromMe = senderId?.toString() === currentUserId;
        const isNotSelected = conv._id !== selectedConvIdRef.current;
        
        if (!isFromMe && isNotSelected) {
          conv.unread_count = (conv.unread_count || 0) + 1;
        }

        conv.last_message = {
          ...conv.last_message,
          content: message.content,
          sender_id: senderId,
          created_at: message.created_at,
          type: 'user'
        };
        conv.updated_at = message.created_at;

        updatedConversations.splice(index, 1);
        return [conv, ...updatedConversations];
      });
    };

    socket.on('new_message', handleNewMessage);
    socket.on('conversation_created', () => fetchConversations());

    socket.on('user_status_changed', ({ userId, status }) => {
      setConversations(prev => prev.map(conv => {
        if (conv.type === 'private') {
          const updatedMembers = conv.members?.map(m => 
            m._id === userId ? { ...m, status } : m
          );
          return { ...conv, members: updatedMembers };
        }
        return conv;
      }));
    });

    return () => {
      socket.off('new_message', handleNewMessage);
      socket.off('conversation_created');
      socket.off('user_status_changed');
    };
  }, [socket, fetchConversations, currentUser.id, currentUser._id]);

  const formatTime = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    const now = new Date();

    if (date.toDateString() === now.toDateString()) {
      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    }

    const yesterday = new Date(now);
    yesterday.setDate(now.getDate() - 1);
    if (date.toDateString() === yesterday.toDateString()) return 'Hôm qua';

    return date.toLocaleDateString([], { day: '2-digit', month: '2-digit' });
  };

  if (conversations.length === 0) {
    return (
      <div className="list-items">
        <div style={{ marginTop: "30%", textAlign: "center", color: "#999" }}>
          Chưa có cuộc trò chuyện nào
        </div>
      </div>
    );
  }

  return (
    <div className="list-items">
      {conversations.map((conv) => {
        const isGroup = conv.type === 'group';
        let displayName = '';
        let displayAvatar = '';
        let displayStatus = '';

        const currentUserId = (currentUser.id || currentUser._id)?.toString();

        if (isGroup) {
          displayName = conv.group_id?.name || 'Nhóm không tên';
          displayAvatar = conv.group_id?.avatar_url || '';
        } else {
          const otherMember = conv.members?.find(m => m._id?.toString() !== currentUserId);
          displayName = otherMember?.full_name || 'Người dùng';
          displayAvatar = otherMember?.avatar_url || '';
          displayStatus = otherMember?.status || 'offline';
        }

        const lastMsg = conv.last_message;
        const sender = conv.members?.find(m => m._id?.toString() === lastMsg?.sender_id?.toString());
        const isFromMe = lastMsg?.sender_id?.toString() === currentUserId;
        const senderName = isFromMe ? 'Bạn' : sender?.full_name?.split(' ').pop();
        
        const shouldShowPrefix = lastMsg?.content && (isFromMe || isGroup);

        return (
          <div
            key={conv._id}
            className={`chat-item ${selectedConversationId === conv._id ? 'active' : ''}`}
            onClick={() => onSelectChat(conv)}
          >
            <div className="avatar-wrapper">
              <Avatar src={displayAvatar} name={displayName} size="large" />
              {!isGroup && <span className={`status-indicator ${displayStatus}`}></span>}
            </div>
            <div className="chat-info">
              <h4>{displayName}</h4>
              <p className="text-truncate">
                {shouldShowPrefix && <b>{senderName}: </b>}
                {lastMsg?.content}
              </p>
            </div>
            <div className="chat-meta">
              <span className="time">{formatTime(conv.updated_at)}</span>
              {conv.unread_count > 0 && (
                <span className="unread-badge">{conv.unread_count}</span>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default ChatView;
