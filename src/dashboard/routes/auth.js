const express = require("express");
const axios = require("axios");
const crypto = require("crypto");

const router = express.Router();

const DISCORD_API = "https://discord.com/api/v10";

const redirectUri = process.env.CALLBACK_URL;

// Discord Login
router.get("/discord", (req, res) => {
  if (!process.env.CLIENT_ID || !redirectUri) {
    return res.status(500).send("Discord OAuth is not configured.");
  }

  const state = crypto.randomBytes(32).toString("hex");

  req.session.oauthState = state;

  const params = new URLSearchParams({
    client_id: process.env.CLIENT_ID,
    redirect_uri: redirectUri,
    response_type: "code",
    scope: "identify guilds email",
    state
  });

  res.redirect(
    `https://discord.com/oauth2/authorize?${params.toString()}`
  );
});

// Discord Callback
router.get("/discord/callback", async (req, res) => {
  const { code, state, error } = req.query;

  if (error) {
    return res.status(400).send("Discord login was cancelled.");
  }

  if (
    !code ||
    !state ||
    !req.session.oauthState ||
    state !== req.session.oauthState
  ) {
    return res.status(400).send("Invalid OAuth state.");
  }

  delete req.session.oauthState;

  try {
    const tokenResponse = await axios.post(
      `${DISCORD_API}/oauth2/token`,
      new URLSearchParams({
        client_id: process.env.CLIENT_ID,
        client_secret: process.env.CLIENT_SECRET,
        grant_type: "authorization_code",
        code,
        redirect_uri: redirectUri
      }),
      {
        headers: {
          "Content-Type": "application/x-www-form-urlencoded"
        }
      }
    );

    const accessToken = tokenResponse.data.access_token;

    const userResponse = await axios.get(
      `${DISCORD_API}/users/@me`,
      {
        headers: {
          Authorization: `Bearer ${accessToken}`
        }
      }
    );

    await new Promise((resolve, reject) => {
      req.session.regenerate((err) => {
        if (err) reject(err);
        else resolve();
      });
    });

    req.session.user = userResponse.data;
    req.session.accessToken = accessToken;

    res.redirect("/");

  } catch (error) {
    console.error(
      "Discord OAuth Error:",
      error.response?.data || error.message
    );

    res.status(500).send("Discord login failed. Please try again.");
  }
});

module.exports = router;
