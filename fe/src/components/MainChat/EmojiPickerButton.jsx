import React, { useRef, useEffect } from 'react';
import EmojiPicker from 'emoji-picker-react';

const EmojiPickerButton = ({ onEmojiClick, showEmojiPicker, setShowEmojiPicker }) => {
  const pickerRef = useRef(null);

  // Click ngoài tắt emoji picker
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (pickerRef.current && !pickerRef.current.contains(e.target)) {
        setShowEmojiPicker(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [setShowEmojiPicker]);

  const handleEmojiClick = (emojiData, event) => {
    onEmojiClick(emojiData);
  };

  return (
    <div ref={pickerRef} className="emoji-picker-container" style={{ position: 'relative' }}>
      <button 
        type="button" 
        className="btn-emoji" 
        onClick={() => setShowEmojiPicker(!showEmojiPicker)}
      >
        <i className="fa-regular fa-face-smile"></i>
      </button>

      {showEmojiPicker && (
        <div
          className="emoji-picker-popup"
          style={{ position: 'absolute', bottom: '50px', right: 0, zIndex: 100 }}
        >
          <EmojiPicker onEmojiClick={handleEmojiClick} autoFocusSearch={false} />
        </div>
      )}
    </div>
  );
};

export default EmojiPickerButton;
