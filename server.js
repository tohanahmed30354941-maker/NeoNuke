require("dotenv").config();

const express = require("express");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Public files
app.use(express.static(path.join(__dirname, "public")));

// Home route
app.get("/", (req, res) => {
  res.send("NeoNuke Dashboard is running!");
});

// Health check
app.get("/health", (req, res) => {
  res.json({
    status: "online",
    bot: "NeoNuke"
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    message: "Page not found"
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`NeoNuke server running on port ${PORT}`);
});
