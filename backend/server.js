const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const dotenv = require("dotenv");

// Load variables from .env
dotenv.config();

// Create Express app
const app = express();

// Middleware
app.use(cors({
  origin: ["http://localhost:5173", "http://127.0.0.1:5173"], // You can add your production domain here later
  methods: ["GET", "POST", "PUT", "DELETE"],
  credentials: true
}));
app.use(express.json());

// Import Routes
const authRoutes = require("./routes/authRoutes");

const imageRoutes = require("./routes/imageRoutes");
const uploadRoutes = require("./routes/uploadRoutes");

// Use Routes
app.use("/api/auth", authRoutes);
app.use("/api/images", imageRoutes);
app.use("/api/upload", uploadRoutes);

// Root Endpoint
app.get("/", (req, res) => {
  res.send("Cloud Photos API is running...");
});

// Database Connection & Server Start
const PORT = process.env.PORT || 5000;

mongoose
  .connect(process.env.MONGO_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  })
  .then(() => {
    console.log("Connected to MongoDB!");
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  })
  .catch((err) => {
    console.error("MongoDB connection Error:", err);
  });
