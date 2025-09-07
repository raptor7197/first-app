import express from 'express';
import cors from 'cors';
import jwt from 'jsonwebtoken';
import { Server } from 'socket.io';
import http from 'http';
import { v4 as uuidv4 } from 'uuid';

const app = express();
app.use(cors());
app.use(express.json());

const JWT_SECRET = 'dev_secret_change_me';
const ACCESS_TTL_SEC = 60 * 10; // 10 min
const REFRESH_TTL_SEC = 60 * 60 * 24 * 14; // 14 days

// In-memory stores for demo
const users = [{ id: 'u1', email: 'demo@mintcoral.app', name: 'Mint Coral', password: 'password' }];
const refreshTokens = new Map(); // token -> userId
const channels = [ { id: '1', name: 'general' } ];
const messagesByChannel = new Map(); // channelId -> messages[]

function signAccess(user) {
  return jwt.sign({ sub: user.id, email: user.email }, JWT_SECRET, { expiresIn: ACCESS_TTL_SEC });
}
function signRefresh(user) {
  const token = jwt.sign({ sub: user.id, kind: 'refresh' }, JWT_SECRET, { expiresIn: REFRESH_TTL_SEC });
  refreshTokens.set(token, user.id);
  return token;
}

app.post('/auth/login', (req, res) => {
  const { email, password } = req.body;
  console.log('Login attempt:', { email, password });
  const user = users.find(u => u.email === email && u.password === password);
  if (!user) {
    console.log('User not found or invalid password');
    return res.status(401).json({ error: 'invalid' });
  }
  console.log('Login successful for:', user.email);
  return res.json({ accessToken: signAccess(user), refreshToken: signRefresh(user), user: { id: user.id, email: user.email, name: user.name } });
});

app.post('/auth/refresh', (req, res) => {
  const { refreshToken } = req.body;
  try {
    const payload = jwt.verify(refreshToken, JWT_SECRET);
    if (!refreshTokens.has(refreshToken)) return res.status(401).json({ error: 'revoked' });
    const userId = refreshTokens.get(refreshToken);
    const user = users.find(u => u.id === userId);
    return res.json({ accessToken: signAccess(user) });
  } catch (e) {
    return res.status(401).json({ error: 'invalid' });
  }
});

app.post('/auth/logout', (req, res) => {
  const { refreshToken } = req.body;
  refreshTokens.delete(refreshToken);
  return res.json({ ok: true });
});

app.get('/channels', (req, res) => {
  res.json(channels);
});

app.get('/channels/:id/messages', (req, res) => {
  const { id } = req.params;
  res.json(messagesByChannel.get(id) || []);
});

const server = http.createServer(app);
const io = new Server(server, { cors: { origin: '*' } });
const chat = io.of('/chat');

chat.use((socket, next) => {
  const token = socket.handshake.auth?.token || socket.handshake.query?.token;
  if (!token) return next();
  try {
    const raw = token.toString().replace('Bearer ', '');
    const payload = jwt.verify(raw, JWT_SECRET);
    socket.data.userId = payload.sub;
    next();
  } catch (e) {
    next();
  }
});

chat.on('connection', (socket) => {
  console.log('Socket connected');
  socket.on('subscribe', ({ channelId }) => {
    socket.join(channelId);
  });

  socket.on('typing:start', ({ channelId }) => {
    socket.to(channelId).emit('typing:start', { channelId, userId: socket.data.userId });
  });
  socket.on('typing:stop', ({ channelId }) => {
    socket.to(channelId).emit('typing:stop', { channelId, userId: socket.data.userId });
  });

  socket.on('message:create', ({ channelId, text, tempId }) => {
    const msg = { id: uuidv4(), channelId, userId: socket.data.userId || 'u1', text, createdAt: new Date().toISOString(), status: 'delivered' };
    const list = messagesByChannel.get(channelId) || [];
    list.push(msg);
    messagesByChannel.set(channelId, list);
    chat.to(channelId).emit('message:created', { message: msg, channelId, serverId: msg.id, tempId });
    socket.emit('message:created', { message: msg, channelId, serverId: msg.id, tempId });
  });
});

const PORT = process.env.PORT || 4000;
server.listen(PORT, () => console.log(`MintCoral server on http://localhost:${PORT}`));
