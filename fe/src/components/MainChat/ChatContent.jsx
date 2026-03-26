import React, { useEffect, useRef } from 'react';
import '../../styles/ChatContent.css';
import Avatar from '../Avatar';

const ChatContent = ({ messages, currentUser, isGroup }) => {
  const contentRef = useRef(null);

  useEffect(() => {
    if (contentRef.current) {
      contentRef.current.scrollTop = contentRef.current.scrollHeight;
    }
  }, [messages]);

  const formatMessageTime = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    const now = new Date();
    
    // Reset thời gian để so sánh ngày
    const dDate = new Date(date.getFullYear(), date.getMonth(), date.getDate());
    const dNow = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const diffTime = dNow - dDate;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    const timeStr = date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    if (diffDays === 0) {
      return timeStr;
    } else if (diffDays === 1) {
      return `Hôm qua ${timeStr}`;
    } else if (diffDays < 7) {
      const days = ['Chủ Nhật', 'Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7'];
      return `${days[date.getDay()]} ${timeStr}`;
    } else {
      return `${date.toLocaleDateString([], { day: '2-digit', month: '2-digit', year: 'numeric' })} ${timeStr}`;
    }
  };

  return (
    <div className="chat-content" ref={contentRef}>
      {messages.map((msg, index) => {
        const sender = msg.sender_id;
        const senderId = (sender?._id || sender)?.toString();
        const currentUserId = (currentUser.id || currentUser._id)?.toString();
        const isOutgoing = senderId === currentUserId;
        const msgType = isOutgoing ? 'outgoing' : 'incoming';

        // Kiểm tra xem tin nhắn này có phải là tin nhắn đầu tiên trong chuỗi không
        const prevMsg = messages[index - 1];
        const prevSenderId = (prevMsg?.sender_id?._id || prevMsg?.sender_id)?.toString();
        const isFirstInSequence = senderId !== prevSenderId;

        // Kiểm tra xem tin nhắn này có phải là tin nhắn cuối cùng trong chuỗi không
        const nextMsg = messages[index + 1];
        const nextSenderId = (nextMsg?.sender_id?._id || nextMsg?.sender_id)?.toString();
        const isLastInSequence = senderId !== nextSenderId;

        return (
          <div key={msg._id || msg.id} className={`msg-wrapper ${msgType} ${isLastInSequence ? 'last-of-group' : ''}`}>
            {!isOutgoing && (
              <div className="avatar-msg-container">
                {isLastInSequence ? (
                  <Avatar 
                    src={sender?.avatar_url} 
                    name={sender?.full_name} 
                    size="small" 
                  />
                ) : null}
              </div>
            )}
            
            <div className="msg-body">
              {!isOutgoing && isGroup && isFirstInSequence && (
                <span className="sender-name-outside">{sender?.full_name}</span>
              )}
              
              <div className={`msg ${msgType}`}>
                {msg.attachments && msg.attachments.length > 0 && (
                  <div className="msg-attachments">
                    {msg.attachments.map((att, index) => (
                      <div key={index} className="msg-attachment-item">
                        {att.type === 'image' ? (
                          <img src={att.url} alt="attachment" className="msg-img" />
                        ) : (
                          <div className="msg-file">
                            <i className="fa-solid fa-file"></i>
                            <span>{att.name}</span>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
                {msg.content && <div className="msg-text">{msg.content}</div>}
                <div className="msg-time">{formatMessageTime(msg.created_at)}</div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default ChatContent;
