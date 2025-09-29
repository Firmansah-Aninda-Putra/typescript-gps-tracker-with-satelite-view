import express from 'express';
import http from 'http';
import path from 'path';
import { Server } from 'socket.io';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

// Initialize express app
const app = express();
const server = http.createServer(app);
const io = new Server(server);

// Port
const PORT = process.env.PORT || 3000;

// Middleware to serve static files
app.use(express.static(path.join(__dirname, 'public')));

// API endpoint untuk update posisi ambulance
app.post('/api/update-position', express.json(), (req, res) => {
  const { ambulanceId, latitude, longitude, speed } = req.body;
  
  if (!ambulanceId || !latitude || !longitude) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  // Broadcast position update ke semua client
  io.emit('position-update', {
    ambulanceId,
    position: { latitude, longitude },
    speed: speed || 0,
    timestamp: new Date().toISOString()
  });

  res.status(200).json({ success: true });
});

// Socket.io connection
io.on('connection', (socket) => {
  console.log('Client connected:', socket.id);
  
  // Ketika ambulance mengirim update posisi via socket
  socket.on('update-position', (data) => {
    // Broadcast ke semua client
    io.emit('position-update', {
      ...data,
      timestamp: new Date().toISOString()
    });
  });

  socket.on('disconnect', () => {
    console.log('Client disconnected:', socket.id);
  });
});

// Root route
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Start server
server.listen(PORT, () => {
  console.log(`Server berjalan di http://localhost:${PORT}`);
});