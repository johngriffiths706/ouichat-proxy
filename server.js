// Minimal Express proxy for OpenAI
const express = require("express");
const app = express();
app.use(express.json());

const ALLOWED = new Set(["gpt-4.1-nano", "gpt-4.1-mini", "gpt-4o-mini"]);

app.get("/health", (_, res) => res.send("ok"));

app.post("/openai/chat", async (req, res) => {
  try {
    if (!process.env.OPENAI_API_KEY) {
      return res.status(500).json({ error: "Server not configured" });
    }
    const body = req.body ?? {};
    if (!ALLOWED.has(body.model)) {
      return res.status(400).json({ error: "Model not allowed" });
    }

    const r = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${process.env.OPENAI_API_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify(body)
    });

    const text = await r.text();
    res.set("Content-Type", "application/json").status(r.status).send(text);
  } catch (e) {
    res.status(500).json({ error: "Proxy error", detail: String(e) });
  }
});

const port = process.env.PORT || 8080;
app.listen(port, () => console.log(`✅ Proxy running on ${port}`));
