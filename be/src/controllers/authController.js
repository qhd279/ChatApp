const User = require('../models/User');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const crypto = require('crypto');

// Register User
exports.register = async (req, res) => {
  try {
    const { full_name, email, phone, password } = req.body;

    // Kiểm tra xem email hoặc số điện thoại đã tồn tại chưa
    let user = await User.findOne({ $or: [{ email }, { phone }] });
    if (user) {
      const field = user.email === email ? 'Email' : 'Số điện thoại';
      return res.status(400).json({ message: `${field} đã được sử dụng bởi tài khoản khác` });
    }

    user = new User({ full_name, email, phone, password });
    await user.save();

    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '7d' });
    res.status(201).json({ 
      token, 
      user: { id: user._id, full_name, email, phone, avatar_url: user.avatar_url } 
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Login User (Hỗ trợ Email hoặc Số điện thoại)
exports.login = async (req, res) => {
  try {
    const { identifier, password } = req.body; // 'identifier' có thể là email hoặc phone

    // Tìm user theo email HOẶC phone
    const user = await User.findOne({ 
      $or: [
        { email: identifier }, 
        { phone: identifier }
      ] 
    });

    if (!user) return res.status(400).json({ message: 'Tài khoản không tồn tại' });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ message: 'Mật khẩu không chính xác' });

    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '7d' });
    res.json({ 
      token, 
      user: { id: user._id, full_name: user.full_name, email: user.email, phone: user.phone, avatar_url: user.avatar_url } 
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Forgot Password (Hỗ trợ tìm theo Email hoặc Phone)
exports.forgotPassword = async (req, res) => {
  try {
    const { identifier } = req.body;
    const user = await User.findOne({ 
      $or: [
        { email: identifier }, 
        { phone: identifier }
      ] 
    });

    if (!user) return res.status(404).json({ message: 'Không tìm thấy người dùng với thông tin này' });

    // Tạo reset token
    const resetToken = crypto.randomBytes(20).toString('hex');
    user.resetPasswordToken = crypto.createHash('sha256').update(resetToken).digest('hex');
    user.resetPasswordExpire = Date.now() + 10 * 60 * 1000; // Hết hạn sau 10 phút

    await user.save({ validateBeforeSave: false });

    // Trong thực tế, bạn sẽ gửi SMS hoặc Email ở đây. 
    // Hiện tại trả về token để bạn tiện kiểm tra.
    res.json({ 
      message: 'Mã xác thực đã được tạo thành công', 
      resetToken,
      info: `Gửi tới: ${user.email || user.phone}`
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Reset Password
exports.resetPassword = async (req, res) => {
  try {
    const hashedToken = crypto.createHash('sha256').update(req.params.resetToken).digest('hex');

    const user = await User.findOne({
      resetPasswordToken: hashedToken,
      resetPasswordExpire: { $gt: Date.now() }
    });

    if (!user) return res.status(400).json({ message: 'Mã xác thực không hợp lệ hoặc đã hết hạn' });

    user.password = req.body.password;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpire = undefined;
    await user.save();

    res.json({ message: 'Đổi mật khẩu thành công!' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Update Profile
exports.updateProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: 'Không tìm thấy người dùng' });

    const updates = req.body;
    const allowedUpdates = ['full_name', 'email', 'phone', 'avatar_url', 'password'];
    
    allowedUpdates.forEach((field) => {
      if (updates[field] !== undefined) user[field] = updates[field];
    });

    await user.save(); 

    res.json({ 
      message: 'Cập nhật thành công', 
      user: { id: user._id, full_name: user.full_name, email: user.email, phone: user.phone, avatar_url: user.avatar_url } 
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};