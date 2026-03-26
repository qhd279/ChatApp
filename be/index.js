require('dotenv').config();
const express = require('express');
const cors = require('cors');
const http = require('http');
const { Server } = require('socket.io');
const connectDB = require('./src/config/db');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: '*', // Trong production nên giới hạn origin
    methods: ['GET', 'POST', 'PUT', 'DELETE']
  }
});

// Connect to Database
connectDB();

// Middleware
app.use(cors());
app.use(express.json());

const User = require('./src/models/User');

// Socket.io logic
io.on('connection', (socket) => {
  console.log('A user connected:', socket.id);
  let currentUserId = null;

  socket.on('join', async (userId) => {
    currentUserId = userId;
    socket.join(userId);
    console.log(`User ${userId} joined their personal room`);

    // Cập nhật trạng thái Online trong DB
    try {
      await User.findByIdAndUpdate(userId, { status: 'online' });
      // Thông báo cho tất cả mọi người rằng user này đã online
      io.emit('user_status_changed', { userId, status: 'online' });
    } catch (err) {
      console.error('Error updating user status:', err);
    }
  });

  socket.on('join_conversation', (conversationId) => {
    // Chỉ join và log nếu chưa có trong phòng
    if (!socket.rooms.has(conversationId)) {
      socket.join(conversationId);
      console.log(`User joined conversation room: ${conversationId}`);
    }
  });

  socket.on('leave_conversation', (conversationId) => {
    // Chỉ leave và log nếu đang ở trong phòng
    if (socket.rooms.has(conversationId)) {
      socket.leave(conversationId);
      console.log(`User left conversation room: ${conversationId}`);
    }
  });

  socket.on('disconnect', async () => {
    console.log('User disconnected');
    if (currentUserId) {
      try {
        // Cập nhật trạng thái Offline trong DB
        await User.findByIdAndUpdate(currentUserId, { status: 'offline' });
        // Thông báo cho tất cả mọi người rằng user này đã offline
        io.emit('user_status_changed', { userId: currentUserId, status: 'offline' });
      } catch (err) {
        console.error('Error updating user status on disconnect:', err);
      }
    }
  });
});

// Làm cho io khả dụng trong routes nếu cần
app.set('io', io);

// Routes
app.use('/api/auth', require('./src/routes/authRoutes'));
app.use('/api/chat', require('./src/routes/chatRoutes'));
app.use('/api/friendship', require('./src/routes/friendshipRoutes'));
app.use('/api/groups', require('./src/routes/groupRoutes'));

app.get('/', (req, res) => {
  res.send('Chat App API is running...');
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT} 🚀`);
});
