require("dotenv").config();
const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const cors = require("cors");
const morgan = require("morgan");
const connectDB = require("./config/db");

const authRoutes    = require("./routes/auth");
const postRoutes    = require("./routes/posts");
const meetupRoutes  = require("./routes/meetups");
const placeRoutes   = require("./routes/places");
const vibeRoutes    = require("./routes/vibes");
const commentRoutes = require("./routes/comments");
const userRoutes    = require("./routes/users");

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    methods: ["GET", "POST"],
    credentials: true,
  },
});

// ── Middleware ─────────────────────────────────────────────
app.use(cors({ origin: process.env.CLIENT_URL || "http://localhost:5173", credentials: true }));
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));
if (process.env.NODE_ENV === "development") app.use(morgan("dev"));

// ── DB ─────────────────────────────────────────────────────
connectDB();

// ── Routes ─────────────────────────────────────────────────
app.use("/api/auth",                   authRoutes);
app.use("/api/posts",                  postRoutes);
app.use("/api/posts/:postId/comments", commentRoutes);
app.use("/api/meetups",                meetupRoutes);
app.use("/api/places",                 placeRoutes);
app.use("/api/vibes",                  vibeRoutes);
app.use("/api/users",                  userRoutes);

app.get("/api/health", (req, res) => res.json({ status: "ok", ts: Date.now() }));

// ── Socket.io ──────────────────────────────────────────────
const onlineUsers = new Map();

io.on("connection", (socket) => {
  console.log("🔌 connected:", socket.id);

  socket.on("join_area", ({ lat, lng, userId }) => {
    // Join a geo-grid room (~2km grid)
    const gridKey = `area_${Math.floor(lat * 50)}_${Math.floor(lng * 50)}`;
    socket.join(gridKey);
    if (userId) {
      onlineUsers.set(userId, { socketId: socket.id, lat, lng, gridKey });
    }
    socket.emit("joined_area", { gridKey });
  });

  socket.on("new_post", (data) => {
    const { lat, lng } = data;
    const gridKey = `area_${Math.floor(lat * 50)}_${Math.floor(lng * 50)}`;
    io.to(gridKey).emit("post_added", data);
  });

  socket.on("meetup_created", (data) => {
    const { lat, lng } = data;
    const gridKey = `area_${Math.floor(lat * 50)}_${Math.floor(lng * 50)}`;
    io.to(gridKey).emit("new_meetup", data);
  });

  socket.on("vibe_voted", (data) => {
    io.emit("vibe_updated", data);
  });

  socket.on("disconnect", () => {
    onlineUsers.forEach((val, key) => {
      if (val.socketId === socket.id) onlineUsers.delete(key);
    });
    console.log("❌ disconnected:", socket.id);
  });
});

// Make io accessible in routes
app.set("io", io);

// ── Error Handler ──────────────────────────────────────────
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(err.status || 500).json({ message: err.message || "Server Error" });
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => console.log(`🚀 VibeSPOT server running on port ${PORT}`));
