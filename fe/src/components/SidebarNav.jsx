import React, { useState, useEffect, useRef } from 'react';
import '../styles/SidebarNav.css';
import Avatar from './Avatar';

const SidebarNav = ({ activeTab, setActiveTab, onLogout }) => {
  const [showAvatarMenu, setShowAvatarMenu] = useState(false);
  const menuRef = useRef(null);
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  // Đóng menu khi click ra ngoài
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setShowAvatarMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <nav className="side-navbar">
      <div className="nav-logo">LOGO</div>

      <ul className="nav-links">
        <li 
          className={activeTab === 'chat' ? 'active' : ''} 
          title="Tin nhắn"
          onClick={() => setActiveTab('chat')}
        >
          <i className="fa-solid fa-message"></i>
        </li>
        <li 
          className={activeTab === 'contact' ? 'active' : ''} 
          title="Danh bạ"
          onClick={() => setActiveTab('contact')}
        >
          <i className="fa-solid fa-address-book"></i>
        </li>
        <li title="Cài đặt">
          <i className="fa-solid fa-gear"></i>
        </li>
      </ul>

      <div className="nav-avatar" ref={menuRef}>
        <Avatar 
          src={user.avatar_url} 
          name={user.full_name} 
          onClick={() => setShowAvatarMenu(!showAvatarMenu)}
        />
        
        {showAvatarMenu && (
          <div className="avatar-menu">
            <ul>
              <li onClick={() => { console.log('Profile clicked'); setShowAvatarMenu(false); }}>
                <i className="fa-solid fa-user"></i> Hồ sơ
              </li>
              <li onClick={() => { console.log('Change password clicked'); setShowAvatarMenu(false); }}>
                <i className="fa-solid fa-lock"></i> Đổi mật khẩu
              </li>
              <li className="logout" onClick={() => { onLogout(); setShowAvatarMenu(false); }}>
                <i className="fa-solid fa-right-from-bracket"></i> Đăng xuất
              </li>
            </ul>
          </div>
        )}
      </div>
    </nav>
  );
};

export default SidebarNav;
