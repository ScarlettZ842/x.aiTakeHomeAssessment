const express = require("express");
const Lead = require("../models/Lead");
const router = express.Router();

router.get("/", async (req, res) => {
  const items = await Lead.find().sort({ createdAt: -1 });
  res.json(items);
});

router.post("/", async (req, res) => {
  const {
    name,
    position,
    company,
    title,
    score = 0,
    weights = {},
    notes = "",
  } = req.body || {};
  if (!name) return res.status(400).json({ error: "name required" });
  const doc = await Lead.create({
    name,
    position,
    company,
    title,
    score,
    weights,
    notes,
  });
  res.status(201).json(doc);
});

// Update lead, including score, weights, stage
router.put("/:id", async (req, res) => {
  const doc = await Lead.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
  });
  res.json(doc);
});

router.delete("/:id", async (req, res) => {
  await Lead.findByIdAndDelete(req.params.id);
  res.json({ deleted: true });
});

module.exports = router;
