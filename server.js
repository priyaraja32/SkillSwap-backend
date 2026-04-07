import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import { createServer } from "http";
import { Server } from "socket.io";

import connectDB from "./src/config/db.js";

import authRoutes from "./src/routes/auth.routes.js";
import userRoutes from "./src/routes/user.routes.js";
import skillRoutes from "./src/routes/skill.routes.js";
import bookingRoutes from "./src/routes/booking.routes.js";
import reviewRoutes from "./src/routes/review.routes.js";
import messageRoutes from "./src/routes/message.routes.js";
import activityRoutes from "./src/routes/activity.routes.js";
import aiRoutes from "./src/routes/ai.routes.js";
import swapRequestRoutes from "./src/routes/swaprequest.routes.js";
import postRoutes from "./src/routes/post.routes.js";
import matchRoutes from "./src/routes/matchRoutes.js";



dotenv.config();
connectDB();

const app = express();
const server = createServer(app);

// ── Middleware
app.use(cors({
  origin: "http://localhost:5173",
  credentials: true,
}));
app.use(express.json({ limit: "5mb" }));
app.use(express.urlencoded({ extended: true }));

// ── Socket.io 
// ── Socket.io
const io = new Server(server, {
  cors: {
    origin: "http://localhost:5173",
    methods: ["GET", "POST"],
  },
});

// ADD THIS — store userId → socketId mapping
const userSocketMap = {};  // { userId: socketId }

app.use((req, res, next) => {
  req.io = io;
  req.userSocketMap = userSocketMap; // ← pass map to controllers
  next();
});

io.on("connection", (socket) => {
  console.log("User Connected:", socket.id);

  // ADD THIS — when user logs in, they tell server their userId
  socket.on("register", (userId) => {
    userSocketMap[userId] = socket.id;
    console.log(`User ${userId} registered with socket ${socket.id}`);
  });

  socket.on("send_message", (data) => {
    io.emit("receive_message", data);
  });

  socket.on("skill_added", (data) => {
    io.emit("skill_updated", data);
  });

  // ADD THIS — remove user from map when disconnected
  socket.on("disconnect", () => {
    // find and remove the userId that had this socketId
    for (const [userId, socketId] of Object.entries(userSocketMap)) {
      if (socketId === socket.id) {
        delete userSocketMap[userId];
        console.log(`User ${userId} removed from socket map`);
        break;
      }
    }
    console.log("User Disconnected:", socket.id);
  });
});

// Routes 
app.use("/api/auth",         authRoutes);
app.use("/api/users",        userRoutes);
app.use("/api/skills",       skillRoutes);
app.use("/api/bookings",     bookingRoutes);
app.use("/api/reviews",      reviewRoutes);
app.use("/api/messages",     messageRoutes);
app.use("/api/activities",   activityRoutes);
app.use("/api/ai",           aiRoutes);
app.use("/api/swaprequests", swapRequestRoutes);
app.use("/api/posts", postRoutes);
app.use("/api/match", matchRoutes);

// ── Server start 
const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});