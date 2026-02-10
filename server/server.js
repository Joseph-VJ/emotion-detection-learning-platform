const express = require("express");
const path = require("path");
const cors = require("cors");
const dotenv = require("dotenv");
dotenv.config({ path: "./.env" });

const { connectDB } = require("./config/database");
const errorHandler = require("./middleware/error");

const app = express();

// Enable CORS for client
app.use(cors({
  origin: ["http://localhost:5173", "http://127.0.0.1:5173"],
  credentials: true
}));

app.use(express.json({ limit: "50mb" }));

// Static files for uploaded images
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

connectDB();

// API Routes
app.use("/api/auth", require("./routes/auth"));
app.use("/api/missions", require("./routes/missions"));
app.use("/api/engagement", require("./routes/engagement"));
app.use("/api/achievements", require("./routes/achievements"));
app.use("/api/social", require("./routes/social"));
app.use("/api/challenges", require("./routes/challenges"));
app.use("/api/shop", require("./routes/shop"));
app.use("/api/journal", require("./routes/journal"));
app.use("/api/clans", require("./routes/clans"));
app.use("/api/minigames", require("./routes/minigames"));
app.use("/api/analytics", require("./routes/analytics"));
app.use("/api/creator", require("./routes/creator"));
app.use("/api/customer", require("./routes/customer"));
app.use("/api/admin", require("./routes/admin"));

// Health check
app.get("/health", (req, res) => {
  res.json({ status: "OK", service: "EduQuest API", timestamp: new Date().toISOString() });
});

// Serve Static Frontend
const publicPath = path.join(__dirname, '../public');
app.use(express.static(publicPath));

// API Root (keep for reference)
app.get("/api", (req, res) => {
  res.json({
    message: "EduQuest API Server",
    version: "2.0.0",
    endpoints: {
      auth: "/api/auth",
      // ... other endpoints
    },
  });
});

// SPA Fallback - Serve index.html for any other requests
app.get('*', (req, res) => {
  res.sendFile(path.join(publicPath, 'index.html'));
});

// Error Handler Middleware
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

const server = app.listen(PORT, () =>
  console.log(`✅ EduQuest Server running on PORT ${PORT}`)
);

process.on("unhandledRejection", (err, promise) => {
  console.log(`❌ Error: ${err.message}`);
  server.close(() => process.exit(1));
});
