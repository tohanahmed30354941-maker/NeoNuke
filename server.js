require("dotenv").config();

const express = require("express");
const session = require("express-session");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;

app.set("trust proxy", 1);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(session({
  name: "neonuke.sid",
  secret: process.env.SESSION_SECRET || "development-secret-change-this",
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 24 * 60 * 60 * 1000
  }
}));

// Discord OAuth2 Routes
app.use("/auth", require("./src/dashboard/routes/auth"));

// Dashboard files
app.use(express.static(path.join(__dirname, "public")));

app.get("/api/me", (req, res) => {
  if (!req.session.user) {
    return res.status(401).json({
      loggedIn: false
    });
  }

  res.json({
    loggedIn: true,
    user: req.session.user
  });
});

app.get("/health", (req, res) => {
  res.json({
    status: "online",
    bot: "NeoNuke"
  });
});

app.use((req, res) => {
  res.status(404).json({
    message: "Page not found"
  });
});

app.listen(PORT, () => {
  console.log(`NeoNuke server running on port ${PORT}`);
});
