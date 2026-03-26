const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  full_name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  phone: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  avatar_url: { type: String, default: "" },
  status: { type: String, enum: ['online', 'offline'], default: 'offline' },
  last_seen: { type: Date, default: null },
  resetPasswordToken: String,
  resetPasswordExpire: Date,
  created_at: { type: Date, default: Date.now }
});

// Hash password before saving
userSchema.pre('save', async function() {
  if (!this.isModified('password')) return;
  this.password = await bcrypt.hash(this.password, 10);
});

module.exports = mongoose.model('User', userSchema);