require('dotenv').config();
const http = require('http');
const { Server } = require('socket.io');
const connectDB = require('./src/config/db');
const app = require('./src/app');
const initSocket = require('./src/modules/chat/socket');

const PORT = process.env.PORT || 5000;

async function startServer() {
  await connectDB();

  const server = http.createServer(app);
  const io = new Server(server, {
      cors: {
  origin: [
    'http://localhost:5173',
    'https://ignite-connect.vercel.app',
  ],
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
  credentials: true,
},
  });

  app.set('io', io);
  initSocket(io);

  server.listen(PORT, () => {
    console.log(`IgniteHub server running on http://localhost:${PORT}`);
    console.log(`Swagger docs available at http://localhost:${PORT}/api/docs`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
