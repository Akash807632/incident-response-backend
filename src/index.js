const express = require('express');
const http = require('http');                 // NEW: HTTP server wrapper
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const { Server } = require('socket.io');      // NEW: Socket.IO
require('dotenv').config();

const prisma = require('./config/prisma');
const authRoutes = require('./routes/auth');
const incidentsRoutes = require('./routes/incidents');
const messagesRoutes = require('./routes/message');


const app = express();
const server = http.createServer(app);        // Use HTTP server for Socket.IO

// Socket.IO server
const io = new Server(server, {
  cors: {
    origin: 'http://localhost:3000',          // React later
    methods: ['GET', 'POST']
  }
});
  //connecting io to app
  app.set('io', io); //so that app can communicate with io

const PORT = process.env.PORT || 8000;

// Middlewares
app.use(helmet());
app.use(cors({ origin: 'http://localhost:3000' }));
app.use(morgan('dev'));
app.use(express.json());

// Health check
app.get('/health', async (req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    res.json({ status: 'healthy', socket: 'ready' });
  } catch {
    res.status(500).json({ status: 'unhealthy' });
  }
});

// API routes
app.use('/api/auth', authRoutes);
app.use('/api/incidents', incidentsRoutes);
app.use('/api/messages', messagesRoutes);

// 404
app.use('*', (req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

// ============== SOCKET.IO LOGIC ==============

io.on('connection', (socket) => {
  console.log('🔌 Client connected:', socket.id);

  // Join an incident room to receive updates for that incident
  socket.on('join-incident', (incidentId) => {
    const room = `incident:${incidentId}`;
    socket.join(room);
    console.log(`👥 Socket ${socket.id} joined ${room}`);
  });




  // Leave an incident room
  socket.on('leave-incident', (incidentId) => {
    const room = `incident:${incidentId}`;
    socket.leave(room);
    console.log(`👋 Socket ${socket.id} left ${room}`);
  });

  // Simple test event
  socket.on('ping', () => {
    socket.emit('pong', { time: new Date().toISOString() });
  });

  socket.on('disconnect', () => {
    console.log('❌ Client disconnected:', socket.id);
  });
});

// Start HTTP + Socket.IO server
server.listen(PORT, () => {
  console.log(`\n🚀 Backend + Socket.IO running at http://localhost:${PORT}`);
});
