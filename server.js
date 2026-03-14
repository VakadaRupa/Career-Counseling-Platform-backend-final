import express from "express";
import { createServer } from "http";
import { Server } from "socket.io";
import dotenv from "dotenv";
import createApiRouter from "./src/server/routes/api.js";

dotenv.config();

const app = express();
app.use(express.json());

const httpServer = createServer(app);

const io = new Server(httpServer, {
  cors: { origin: "*", methods: ["GET", "POST", "PUT", "DELETE"] },
});

const PORT = process.env.PORT || 5000;

// API router
app.use("/api", createApiRouter(io));

// Socket.io setup
const users = new Map();
const messages = [];

io.on("connection", (socket) => {
  console.log("User connected:", socket.id);

  socket.on("join", (userData) => {
    users.set(socket.id, { ...userData, socketId: socket.id });
    io.emit("users:update", Array.from(users.values()));
  });

  socket.on("message:send", (messageData) => {
    const fullMessage = {
      ...messageData,
      timestamp: new Date().toISOString(),
      id: Math.random().toString(36).substr(2, 9),
    };

    messages.push(fullMessage);

    if (messageData.to) {
      const targetUser = Array.from(users.values()).find(
        (u) => u.id === messageData.to
      );

      if (targetUser) {
        io.to(targetUser.socketId).emit("message:receive", fullMessage);
      }

      socket.emit("message:receive", fullMessage);
    } else {
      io.emit("message:receive", fullMessage);
    }
  });

  socket.on("disconnect", () => {
    const user = users.get(socket.id);

    if (user) {
      users.delete(socket.id);
      io.emit("users:update", Array.from(users.values()));
    }
  });
});

httpServer.listen(PORT, () => {
  console.log(`Backend server running on ${PORT}`);
});