import http from 'http';
import { Server } from 'socket.io';
import { createApp } from './app.js';
import { env } from './config/env.js';
import { logger } from './utils/logger.js';

const app = createApp();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: [env.FRONTEND_URL, env.SOCKET_CORS_ORIGIN].filter(Boolean),
    credentials: true
  }
});

const onlineUsers = new Map();

io.on('connection', (socket) => {
  socket.on('presence:join', ({ userId }) => {
    if (!userId) return;
    onlineUsers.set(userId, socket.id);
    socket.data.userId = userId;
    io.emit('presence:update', { userId, online: true });
  });

  socket.on('typing:start', ({ conversationId, userId }) => {
    socket.to(`conversation:${conversationId}`).emit('typing:update', { conversationId, userId, typing: true });
  });

  socket.on('typing:stop', ({ conversationId, userId }) => {
    socket.to(`conversation:${conversationId}`).emit('typing:update', { conversationId, userId, typing: false });
  });

  socket.on('conversation:join', ({ conversationId }) => {
    if (conversationId) socket.join(`conversation:${conversationId}`);
  });

  socket.on('conversation:leave', ({ conversationId }) => {
    if (conversationId) socket.leave(`conversation:${conversationId}`);
  });

  socket.on('disconnect', () => {
    const userId = socket.data.userId;
    if (userId) {
      onlineUsers.delete(userId);
      io.emit('presence:update', { userId, online: false });
    }
  });
});

app.set('io', io);
app.set('onlineUsers', onlineUsers);

server.listen(env.PORT, () => {
  logger.info(`Skillfolio API listening on port ${env.PORT}`);
});
