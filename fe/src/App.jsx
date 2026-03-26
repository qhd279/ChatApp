import React, { useState } from 'react';
import './styles/Global.css';
import SidebarNav from './components/SidebarNav';
import SidebarList from './components/SidebarList/SidebarList';
import MainChat from './components/MainChat/MainChat';
import Login from './components/Login';
import Register from './components/Register';
import ForgotPassword from './components/ForgotPassword';
import useSocket from './hooks/useSocket';

function App() {
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [user, setUser] = useState(JSON.parse(localStorage.getItem('user') || 'null'));
  const [authMode, setAuthMode] = useState('login'); // 'login', 'register', 'forgot'
  const [activeTab, setActiveTab] = useState('chat');
  const [selectedConversation, setSelectedConversation] = useState(null);

  const isLoggedIn = !!token;
  const socket = useSocket(user?.id);

  const handleLogin = (userData) => {
    setToken(localStorage.getItem('token'));
    setUser(JSON.parse(localStorage.getItem('user') || 'null'));
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setToken(null);
    setUser(null);
    setAuthMode('login');
    setSelectedConversation(null);
  };

  const handleSelectChat = (conversation) => {
    setSelectedConversation(conversation);
    setActiveTab('chat'); // Switch to chat tab if coming from contacts
  };

  if (!isLoggedIn) {
    switch (authMode) {
      case 'register':
        return <Register onSwitchMode={setAuthMode} onLogin={handleLogin} />;
      case 'forgot':
        return <ForgotPassword onSwitchMode={setAuthMode} />;
      default:
        return <Login onSwitchMode={setAuthMode} onLogin={handleLogin} />;
    }
  }

  return (
    <div className="app-container">
      <SidebarNav activeTab={activeTab} setActiveTab={setActiveTab} onLogout={handleLogout} />
      <SidebarList 
        activeNavTab={activeTab} 
        onSelectChat={handleSelectChat} 
        socket={socket} 
        selectedConversationId={selectedConversation?._id}
      />
      <MainChat 
        selectedConversation={selectedConversation} 
        socket={socket} 
      />
    </div>
  );
}

export default App;
