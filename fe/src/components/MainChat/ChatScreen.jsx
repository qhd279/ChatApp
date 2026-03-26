import React from 'react';
import '../../styles/ChatScreen.css';
import ChatHeader from './ChatHeader';
import ChatContent from './ChatContent';
import ChatFooter from './ChatFooter';

const ChatScreen = ({ 
  isActive, 
  message, 
  setMessage, 
  showEmojiPicker, 
  setShowEmojiPicker, 
  onEmojiClick,
  onSend,
  messages,
  attachments,
  onFileChange,
  onRemoveAttachment,
  selectedConversation,
  currentUser
}) => (
  <div className={`chat-screen ${isActive ? 'active' : ''}`}>
    <ChatHeader selectedConversation={selectedConversation} currentUser={currentUser} />
    <ChatContent 
      messages={messages} 
      currentUser={currentUser} 
      isGroup={selectedConversation?.type === 'group'} 
    />
    <ChatFooter 
      message={message}
      setMessage={setMessage}
      showEmojiPicker={showEmojiPicker}
      setShowEmojiPicker={setShowEmojiPicker}
      onEmojiClick={onEmojiClick}
      onSend={onSend}
      attachments={attachments}
      onFileChange={onFileChange}
      onRemoveAttachment={onRemoveAttachment}
    />
  </div>
);

export default ChatScreen;
