import React, { useState } from 'react';
import '../styles/Auth.css';
import useApi from '../hooks/useApi';

const ForgotPassword = ({ onSwitchMode }) => {
  const [mode, setMode] = useState('forgot'); // 'forgot' or 'reset'
  const [formData, setFormData] = useState({
    identifier: '',
    resetToken: '',
    password: ''
  });
  const { loading, error, post, put, setError } = useApi();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (mode === 'forgot') {
        const data = await post('/auth/forgot-password', { identifier: formData.identifier }, false);
        alert(`${data.message}\nMã Reset (Test): ${data.resetToken}`);
        setMode('reset');
        setFormData({ ...formData, resetToken: data.resetToken });
      } else {
        const data = await put(`/auth/reset-password/${formData.resetToken}`, { password: formData.password }, false);
        alert(data.message || 'Đổi mật khẩu thành công!');
        onSwitchMode('login');
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-box">
        <div className="auth-header">
          <h2>{mode === 'forgot' ? 'Quên Mật Khẩu' : 'Đặt Lại Mật Khẩu'}</h2>
          <p>{mode === 'forgot' ? 'Nhập email hoặc số điện thoại để lấy lại mật khẩu' : 'Nhập mã xác thực và mật khẩu mới'}</p>
        </div>

        {error && <div className="error-message" style={{ color: 'red', marginBottom: '15px', textAlign: 'center', fontWeight: 'bold' }}>{error}</div>}

        <form onSubmit={handleSubmit}>
          {mode === 'forgot' ? (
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
          ) : (
            <>
              <div className="form-group">
                <label>Mã xác thực (Token)</label>
                <input 
                  name="resetToken"
                  type="text" 
                  placeholder="Dán mã reset vào đây..." 
                  value={formData.resetToken}
                  onChange={handleChange}
                  required 
                />
              </div>
              <div className="form-group">
                <label>Mật khẩu mới</label>
                <input 
                  name="password"
                  type="password" 
                  placeholder="Nhập mật khẩu mới..." 
                  value={formData.password}
                  onChange={handleChange}
                  required 
                />
              </div>
            </>
          )}

          <button type="submit" className="btn-auth" disabled={loading}>
            {loading ? 'Đang xử lý...' : (mode === 'forgot' ? 'Gửi Yêu Cầu' : 'Đổi Mật Khẩu')}
          </button>
        </form>

        <div className="auth-footer">
          <p>
            <button 
              type="button" 
              className="btn-link" 
              onClick={() => onSwitchMode('login')}
            >
              Quay lại Đăng nhập
            </button>
          </p>
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;