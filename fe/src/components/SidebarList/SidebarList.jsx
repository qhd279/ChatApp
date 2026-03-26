import React, { useState, useEffect } from 'react';
import '../../styles/SidebarList.css';
import ChatView from './ChatView';
import ContactView from './ContactView';
import SearchView from './SearchView';

const SidebarList = ({ activeNavTab, onSelectChat, socket, selectedConversationId }) => {
  const [searchQuery, setSearchQuery] = useState('');
  // refreshTrigger giúp các component con biết khi nào cần fetch lại data (VD: ContactView)
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  useEffect(() => {
    if (!socket) return;

    const handleUpdate = () => {
      setRefreshTrigger(prev => prev + 1);
    };

    // Lắng nghe sự kiện chung tại đây
    socket.on('friendship_updated', handleUpdate);
    return () => socket.off('friendship_updated', handleUpdate);
  }, [socket]);

  const renderContent = () => {
    if (searchQuery.trim() !== '') {
      return (
        <SearchView 
          query={searchQuery} 
          socket={socket} 
          onSelectChat={onSelectChat}
        />
      );
    }

    if (activeNavTab === 'chat') {
      return (
        <ChatView 
          onSelectChat={onSelectChat} 
          socket={socket} 
          selectedConversationId={selectedConversationId}
        />
      );
    } else if (activeNavTab === 'contact') {
      return (
        <ContactView 
          socket={socket} 
          refreshTrigger={refreshTrigger} 
          onSelectChat={onSelectChat}
        />
      );
    }

    return null;
  };

  return (
    <aside className="sidebar-list">
      <div className="sidebar-header">
        <h2>{activeNavTab === 'chat' ? 'Chat' : 'Danh bạ'}</h2>
        <div className="search-box">
          <i className="fa fa-search"></i>
          <input 
            type="text" 
            placeholder={activeNavTab === 'chat' ? "Tìm kiếm..." : "Tìm bạn bè, nhóm..."} 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      {renderContent()}
    </aside>
  );
};

export default SidebarList;
