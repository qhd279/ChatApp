import React, { useState } from 'react';
import '../styles/Auth.css';
import useApi from '../hooks/useApi';

const Login = ({ onSwitchMode, onLogin }) => {
  const [formData, setFormData] = useState({
    identifier: '',
    password: ''
  });
  const { loading, error, post, setError } = useApi();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const data = await post('/auth/login', formData, false);
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      onLogin(data.user);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-box">
        <div className="auth-header">
          <h2>Đăng Nhập</h2>
          <p>Chào mừng bạn quay trở lại!</p>
        </div>

        {error && <div className="error-message" style={{ color: 'red', marginBottom: '15px', textAlign: 'center', fontWeight: 'bold' }}>{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Email hoặc Số điện thoại</label>
            <input 
              name="identifier"
              type="text" 
              placeholder="Nhập email hoặc số điện thoại..." 
              value={formData.identifier}
              onChange={handleChange}
              required 
            />
          </div>

          <div className="form-group">
            <label>Mật khẩu</label>
            <input 
              name="password"
              type="password" 
              placeholder="Nhập mật khẩu..." 
              value={formData.password}
              onChange={handleChange}
              required 
            />
          </div>
          
          <div className="forgot-password">
            <button 
              type="button" 
              className="btn-link" 
              onClick={() => onSwitchMode('forgot')}
            >
              Quên mật khẩu?
            </button>
          </div>

          <button type="submit" className="btn-auth" disabled={loading}>
            {loading ? 'Đang xử lý...' : 'Đăng Nhập'}
          </button>
        </form>

        <div className="auth-footer">
          <p>
            Chưa có tài khoản?
            <button 
              type="button" 
              className="btn-link" 
              onClick={() => onSwitchMode('register')}
            >
              Đăng ký ngay
            </button>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;