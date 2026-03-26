import React from 'react';
import '../../styles/WelcomeScreen.css';

const WelcomeScreen = ({ isActive }) => (
  <div className={`welcome-screen ${isActive ? 'active' : ''}`}>
    <i className="fa-solid fa-comments"></i>
    <h2>Chào mừng bạn 👋</h2>
    <p>Hãy chọn một cuộc trò chuyện để bắt đầu</p>
  </div>
);

export default WelcomeScreen;
