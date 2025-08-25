
const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const morgan = require('morgan');
const mongoose = require('mongoose');

dotenv.config();
const app = express();
app.use(cors());
app.use(express.json({limit:'1mb'}));
app.use(morgan('dev'));

app.get('/api/health', (req,res)=> res.json({ok:true}));

app.use('/api/leads', require('./routes/leads'));
app.use('/api/interactions', require('./routes/interactions'));
app.use('/api/grok', require('./routes/grok'));
app.use('/api/evals', require('./routes/evals'));

const port = process.env.PORT || 8080;

async function start(){
  await mongoose.connect(process.env.MONGO_URL);
  console.log('Mongo connected');
  app.listen(port, ()=> console.log(`Backend listening :${port}`));
}
start().catch(err=>{
  console.error('Startup failed', err);
  process.exit(1);
});
