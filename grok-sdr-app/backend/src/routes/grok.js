const express = require("express");
const fs = require("fs");
const fetch = (...args) =>
  import("node-fetch").then(({ default: fetch }) => fetch(...args));
const Lead = require("../models/Lead");
const Interaction = require("../models/Interaction");
const router = express.Router();

function loadPrompt(name) {
  return fs.readFileSync(__dirname + `/../../prompts/${name}.txt`, "utf8");
}

async function callGrok(messages) {
  const apiKey = process.env.GROK_API_KEY;
  if (!apiKey) {
    return {
      content: "Mock Grok reply: provide GROK_API_KEY to hit real API.",
    };
  }
  const resp = await fetch("https://api.x.ai/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: "grok-2-latest",
      messages,
      temperature: 0.7,
    }),
  });
  if (!resp.ok) {
    const body = await resp.text();
    throw new Error(`Grok API error: ${resp.status} ${body}`);
  }
  const data = await resp.json();
  const content = data?.choices?.[0]?.message?.content || "No content";
  return { content };
}

router.post("/chat", async (req, res) => {
  try {
    const {
      message,
      leadId,
      persona = "persona_friendly",
      senderName,
      senderPosition,
      senderCompany,
    } = req.body || {};
    if (!message) return res.status(400).json({ error: "message required" });

    const lead = leadId ? await Lead.findById(leadId) : null;

    const system = loadPrompt("system");
    const tone = loadPrompt(persona);
    const senderInfo = [
      senderName ? `Sender Name: ${senderName}` : "",
      senderPosition ? `Sender Position: ${senderPosition}` : "",
      senderCompany ? `Sender Company: ${senderCompany}` : "",
    ]
      .filter(Boolean)
      .join("\n");

    const userMsg = [
      `Lead context: ${lead ? JSON.stringify(lead) : "N/A"}`,
      senderInfo,
      `Task: Write an outreach message responding to: "${message}"`,
      `Tone: ${tone}`,
    ]
      .filter(Boolean)
      .join("\n\n");

    const messages = [
      { role: "system", content: system },
      { role: "user", content: userMsg },
    ];

    const out = await callGrok(messages);
    if (lead) {
      await Interaction.create({
        leadId: lead._id,
        role: "assistant",
        content: out.content,
        senderName,
        senderPosition,
        senderCompany,
      });
    }
    res.json({ ok: true, message: out.content });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: String(err.message || err) });
  }
});

module.exports = router;
