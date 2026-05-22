const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const http = require('http');
const { Server } = require('socket.io');
require('dotenv').config();

// Config
const connectDB = require('./config/db');
const passport = require('./config/passport');

// Routes
const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/user');
const repoRoutes = require('./routes/repo');
const queryRoutes = require('./routes/query');

// Connect to MongoDB on startup
connectDB();

const app = express();
const httpServer = http.createServer(app);

// Socket.IO setup — will be used for streaming on Day 5
const io = new Server(httpServer, {
  cors: {
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    credentials: true,
  },
});
app.set('io', io);

// ── Middleware ──
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:5173',
  credentials: true, // required for cookies to be sent cross-origin
}));
app.use(express.json());
app.use(cookieParser());
app.use(passport.initialize()); // Passport does NOT use sessions

// ── Routes ──
app.use('/auth', authRoutes);
app.use('/api', userRoutes);
app.use('/api/repos', repoRoutes);
app.use('/api/query', queryRoutes);

// ── Health check ──
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'RepoMind server running' });
});

// ── Socket.IO connection handler ──
io.on('connection', (socket) => {
  console.log('Client connected:', socket.id);
  socket.on('disconnect', () => console.log('Client disconnected:', socket.id));
});

const PORT = process.env.PORT || 5000;
httpServer.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});