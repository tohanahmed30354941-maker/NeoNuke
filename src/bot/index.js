require("dotenv").config();

const {
  Client,
  GatewayIntentBits,
  Events
} = require("discord.js");

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers
  ]
});

client.once(Events.ClientReady, (readyClient) => {
  console.log(`NeoNuke is online as ${readyClient.user.tag}`);
});

client.on(Events.Error, (error) => {
  console.error("Discord Client Error:", error);
});

if (!process.env.DISCORD_TOKEN) {
  console.error("DISCORD_TOKEN is missing!");
  process.exit(1);
}

client.login(process.env.DISCORD_TOKEN);
