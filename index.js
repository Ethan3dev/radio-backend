const express = require("express");
const cors = require("cors");
const fetch = (...args) =>
  import("node-fetch").then(({ default: fetch }) => fetch(...args));

const app = express();
app.use(cors({ origin: "*" }));
app.use(express.json());

const PORT = process.env.PORT || 3000;

// ✅ Envoyer un DM à un utilisateur Discord
app.post("/discord/send-dm", async (req, res) => {
  const { userId, message, botToken } = req.body;
  try {
    // Créer le canal DM
    const dmRes = await fetch("https://discord.com/api/v10/users/@me/channels", {
      method: "POST",
      headers: {
        Authorization: `Bot ${botToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ recipient_id: userId }),
    });
    const dmData = await dmRes.json();
    if (!dmData.id) return res.status(400).json({ error: "Impossible de créer le DM", details: dmData });

    // Envoyer le message
    const msgRes = await fetch(`https://discord.com/api/v10/channels/${dmData.id}/messages`, {
      method: "POST",
      headers: {
        Authorization: `Bot ${botToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ content: message }),
    });
    const msgData = await msgRes.json();
    res.json({ success: true, data: msgData });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ✅ Déplacer un utilisateur dans un salon vocal
app.post("/discord/move-member", async (req, res) => {
  const { guildId, userId, channelId, botToken } = req.body;
  try {
    const response = await fetch(
      `https://discord.com/api/v10/guilds/${guildId}/members/${userId}`,
      {
        method: "PATCH",
        headers: {
          Authorization: `Bot ${botToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ channel_id: channelId }),
      }
    );
    if (response.status === 204) return res.json({ success: true });
    const data = await response.json();
    res.json({ success: false, details: data });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ✅ Envoyer un message dans un salon texte
app.post("/discord/send-message", async (req, res) => {
  const { channelId, message, botToken } = req.body;
  try {
    const response = await fetch(
      `https://discord.com/api/v10/channels/${channelId}/messages`,
      {
        method: "POST",
        headers: {
          Authorization: `Bot ${botToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ content: message }),
      }
    );
    const data = await response.json();
    res.json({ success: true, data });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ✅ Échanger le code OAuth Discord contre un token
app.post("/discord/oauth-token", async (req, res) => {
  const { code, clientId, clientSecret, redirectUri } = req.body;
  try {
    const params = new URLSearchParams({
      client_id: clientId,
      client_secret: clientSecret,
      grant_type: "authorization_code",
      code,
      redirect_uri: redirectUri,
    });
    const response = await fetch("https://discord.com/api/oauth2/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: params,
    });
    const data = await response.json();
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ✅ Récupérer les infos d'un utilisateur Discord
app.post("/discord/get-user", async (req, res) => {
  const { accessToken } = req.body;
  try {
    const response = await fetch("https://discord.com/api/users/@me", {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    const data = await response.json();
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get("/", (req, res) => res.send("✅ Discord Radio Backend en ligne !"));

app.listen(PORT, () => console.log(`Serveur démarré sur le port ${PORT}`));
