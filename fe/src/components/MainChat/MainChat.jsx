import React, { useState, useEffect, useCallback, useRef } from 'react';
import '../../styles/MainChat.css';
import WelcomeScreen from './WelcomeScreen';
import ChatScreen from './ChatScreen';
import useApi from '../../hooks/useApi';

const MainChat = ({ selectedConversation, socket }) => {
  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState([]);
  const [attachments, setAttachments] = useState([]);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const { get, post, loading } = useApi();
  const currentUser = JSON.parse(localStorage.getItem('user') || '{}');

  // Tham chiếu để theo dõi selectedConversation bên trong socket listener
  const selectedConvRef = useRef(selectedConversation);
  useEffect(() => {
    selectedConvRef.current = selectedConversation;
  }, [selectedConversation]);

  const fetchMessages = useCallback(async () => {
    if (!selectedConversation) return;
    try {
      const data = await get(`/chat/messages/${selectedConversation._id}`);
      setMessages(data);
    } catch (err) {
      console.error('Lỗi khi tải tin nhắn:', err);
    }
  }, [get, selectedConversation?._id]);

  useEffect(() => {
    if (selectedConversation?._id) {
      fetchMessages();
    } else {
      setMessages([]);
    }
  }, [selectedConversation?._id, fetchMessages]);

  // Lắng nghe tin nhắn mới qua socket
  useEffect(() => {
    if (!socket) return;

    const handleNewMessage = (newMessage) => {
      // Chỉ thêm vào danh sách hiển thị nếu tin nhắn thuộc về hội thoại đang mở
      if (selectedConvRef.current && newMessage.conversation_id === selectedConvRef.current._id) {
        setMessages((prev) => {
          // Tránh tin nhắn trùng lặp
          if (prev.find(m => m._id === newMessage._id)) return prev;
          return [...prev, newMessage];
        });
      }
    };

    socket.on('new_message', handleNewMessage);

    return () => {
      socket.off('new_message', handleNewMessage);
    };
  }, [socket]);

  const onEmojiClick = (emojiData) => {
    setMessage((prev) => prev + emojiData.emoji);
  };

  const handleFileChange = (e) => {
    const files = Array.from(e.target.files);
    const newAttachments = files.map(file => ({
      id: Math.random().toString(36).substr(2, 9),
      file: file,
      url: URL.createObjectURL(file),
      type: file.type.startsWith('image/') ? 'image' : 'file'
    }));
    setAttachments([...attachments, ...newAttachments]);
  };

  const removeAttachment = (id) => {
    setAttachments(attachments.filter(item => item.id !== id));
  };

  const handleSend = async () => {
    if ((message.trim() === '' && attachments.length === 0) || !selectedConversation) return;

    try {
      const payload = {
        conversation_id: selectedConversation._id,
        content: message,
        type: 'text',
        attachments: attachments.map(a => ({ url: a.url, type: a.type, name: a.file.name }))
      };

      await post('/chat/messages', payload);
      
      setMessage('');
      setAttachments([]);
      setShowEmojiPicker(false);
    } catch (err) {
      console.error('Lỗi khi gửi tin nhắn:', err);
    }
  };

  return (
    <main className="main-chat">
      <WelcomeScreen isActive={!selectedConversation} />
      
      {selectedConversation && (
        <ChatScreen 
          isActive={!!selectedConversation}
          selectedConversation={selectedConversation}
          message={message}
          setMessage={setMessage}
          showEmojiPicker={showEmojiPicker}
          setShowEmojiPicker={setShowEmojiPicker}
          onEmojiClick={onEmojiClick}
          onSend={handleSend}
          messages={messages}
          attachments={attachments}
          onFileChange={handleFileChange}
          onRemoveAttachment={removeAttachment}
          currentUser={currentUser}
        />
      )}
    </main>
  );
};

export default MainChat;
