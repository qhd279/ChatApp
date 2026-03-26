import React, { useState, useRef } from 'react';
import '../../styles/ChatFooter.css';
import EmojiPickerButton from './EmojiPickerButton';

const ChatFooter = ({ 
  message, 
  setMessage, 
  showEmojiPicker, 
  setShowEmojiPicker, 
  onEmojiClick,
  onSend,
  attachments,
  onFileChange,
  onRemoveAttachment
}) => {
  const fileInputRef = useRef(null);

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      onSend();
    }
  };

  const triggerFileInput = () => {
    fileInputRef.current.click();
  };

  return (
    <footer className="chat-footer">
      {/* Attachments Preview Area */}
      {attachments.length > 0 && (
        <div className="attachments-preview">
          {attachments.map((file) => (
            <div key={file.id} className="attachment-item">
              {file.type === 'image' ? (
                <img src={file.url} alt="preview" />
              ) : (
                <div className="file-icon">
                  <i className="fa-solid fa-file"></i>
                  <span>{file.file.name.slice(-10)}</span>
                </div>
              )}
              <button 
                className="remove-btn" 
                onClick={() => onRemoveAttachment(file.id)}
              >
                <i className="fa-solid fa-circle-xmark"></i>
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Main Footer Row */}
      <div className="footer-main-row">
        <button className="btn-tool" onClick={triggerFileInput}>
          <i className="fa-solid fa-plus"></i>
        </button>
        
        <input 
          type="file" 
          multiple 
          hidden 
          ref={fileInputRef} 
          onChange={onFileChange}
        />

        <input 
          type="text" 
          placeholder="Nhập tin nhắn..." 
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          onKeyDown={handleKeyDown}
        />

        <EmojiPickerButton 
          showEmojiPicker={showEmojiPicker}
          setShowEmojiPicker={setShowEmojiPicker}
          onEmojiClick={onEmojiClick}
        />

        <button className="btn-send" onClick={onSend}>
          <i className="fa-solid fa-paper-plane"></i>
        </button>
      </div>
    </footer>
  );
};

export default ChatFooter;
