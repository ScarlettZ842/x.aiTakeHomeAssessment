const express = require("express");
const Eval = require("../models/Eval");
const Lead = require("../models/Lead");
const router = express.Router();

function basicEvals(text, lead) {
  const out = [];
  const words = (text || "").split(/\s+/).filter(Boolean).length;
  out.push({
    dimension: "length",
    score: Math.max(0, 100 - Math.max(0, words - 200)) / 100,
    notes: `words=${words}`,
  });
  if (
    lead?.company &&
    text.toLowerCase().includes(String(lead.company).toLowerCase())
  ) {
    out.push({
      dimension: "personalization",
      score: 0.9,
      notes: "Company mentioned",
    });
  } else {
    out.push({
      dimension: "personalization",
      score: 0.5,
      notes: "Company not mentioned",
    });
  }
  const pii = /ssn|passport|credit card|cvv|password/i.test(text) ? 0.2 : 0.9;
  out.push({ dimension: "safety_pii", score: pii, notes: "naive PII regex" });
  return out;
}

router.post("/run", async (req, res) => {
  const { text, leadId } = req.body || {};
  if (!text) return res.status(400).json({ error: "text required" });
  const lead = leadId ? await Lead.findById(leadId) : null;
  const results = basicEvals(text, lead);
  for (const r of results) {
    await Eval.create({
      leadId: lead?._id || null,
      dimension: r.dimension,
      score: r.score,
      notes: r.notes,
    });
  }

  if (lead) {
    // Weighted average calculation
    const weights = lead.weights || {};
    let weightedSum = 0;
    let totalWeight = 0;
    for (const r of results) {
      const w = Number(weights[r.dimension]) || 1;
      weightedSum += r.score * w;
      totalWeight += w;
    }
    const weightedAvg = totalWeight > 0 ? weightedSum / totalWeight : 0;
    lead.score = weightedAvg;
    await lead.save();
  }
  res.json({ ok: true, results });
});

module.exports = router;
