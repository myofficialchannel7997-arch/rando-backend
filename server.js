const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');

const app = express();
app.use(cors({ origin: 'http://localhost:5173', credentials: true }));

const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: 'http://localhost:5173',
    methods: ['GET', 'POST'],
    credentials: true
  }
});

let waitingUser = null;

io.on('connection', (socket) => {
  console.log('✅ User connected:', socket.id);

  socket.on('joinQueue', () => {
    console.log('🎯 Join queue:', socket.id);
    
    if (waitingUser && waitingUser !== socket.id) {
      // Match found
      socket.emit('matched', { partnerId: waitingUser, initiator: false });
      io.to(waitingUser).emit('matched', { partnerId: socket.id, initiator: true });
      waitingUser = null;
      console.log('🎲 Matched!');
    } else {
      waitingUser = socket.id;
      console.log('⏳ Waiting:', socket.id);
    }
  });

  socket.on('offer', ({ to, offer }) => {
    socket.to(to).emit('offer', { from: socket.id, offer });
  });

  socket.on('answer', ({ to, answer }) => {
    socket.to(to).emit('answer', { from: socket.id, answer });
  });

  socket.on('ice-candidate', ({ to, candidate }) => {
    socket.to(to).emit('ice-candidate', { from: socket.id, candidate });
  });

  socket.on('leaveQueue', () => {
    if (waitingUser === socket.id) waitingUser = null;
  });

  socket.on('disconnect', () => {
    console.log('❌ Disconnected:', socket.id);
    if (waitingUser === socket.id) waitingUser = null;
  });
});

const PORT = 3001;
server.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});