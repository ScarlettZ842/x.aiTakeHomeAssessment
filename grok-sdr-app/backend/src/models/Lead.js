
const mongoose = require('mongoose');

const LeadSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: String,
  company: String,
  title: String,
  score: { type: Number, default: 0 },
  weights: { type: Object, default: {} },
  notes: String
},{ timestamps:true });

module.exports = mongoose.model('Lead', LeadSchema);
