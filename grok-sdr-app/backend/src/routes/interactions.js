
const express = require('express');
const Interaction = require('../models/Interaction');
const router = express.Router();

router.get('/', async (req,res)=>{
  const { leadId } = req.query;
  const q = leadId ? { leadId } : {};
  const list = await Interaction.find(q).sort({createdAt:1});
  res.json(list);
});

router.post('/', async (req,res)=>{
  const { leadId, role='user', content } = req.body || {};
  if(!leadId || !content) return res.status(400).json({error:'leadId and content required'});
  const doc = await Interaction.create({ leadId, role, content });
  res.status(201).json(doc);
});

module.exports = router;
