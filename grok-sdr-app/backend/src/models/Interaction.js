
const mongoose = require('mongoose');

const InteractionSchema = new mongoose.Schema({
  leadId: { type: mongoose.Schema.Types.ObjectId, ref: 'Lead', required: true },
  role: { type: String, enum: ['user','assistant','system'], default: 'user' },
  content: { type: String, required: true }
},{ timestamps:true });

module.exports = mongoose.model('Interaction', InteractionSchema);
