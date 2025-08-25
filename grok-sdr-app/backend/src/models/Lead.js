const mongoose = require("mongoose");

const LeadSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    position: String,
    company: String,
    title: String,
    score: { type: Number, default: 0 },
    weights: { type: Object, default: {} },
    notes: String,
    stage: {
      type: String,
      default: "New",
      enum: ["New", "Contacted", "Qualified", "Converted", "Lost"],
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Lead", LeadSchema);
