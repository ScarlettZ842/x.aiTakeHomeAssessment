
const mongoose = require('mongoose');

const EvalSchema = new mongoose.Schema({
  leadId: { type: mongoose.Schema.Types.ObjectId, ref: 'Lead' },
  dimension: String,
  score: Number,
  notes: String
},{ timestamps:true });

module.exports = mongoose.model('Eval', EvalSchema);
