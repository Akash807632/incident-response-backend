const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');

require('dotenv').config();

const authRoutes = require('./routes/auth');
const incidentRoutes = require('./routes/incidents');
const app = express();
const PORT = process.env.PORT || 8000;

// Middleware
app.use(helmet());
app.use(cors({origin:'http://localhost:3000'}));
app.use(morgan('dev'));
app.use(express.json());

//Health Check
app.get('/health', async (req, res) => {
  try{
    const prisma = require('./config/prisma');
    await prisma.$queryRaw`SELECT 1`;
    res.json({status: 'OK',database:'connected'});

  }catch(err){
    res.status(500).json({status:'ERROR', database:'disconnected'});
  }
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/incidents', incidentRoutes);

//404
app.use('*',(req,res)=>{
    res.status(404).json({message: 'Route not found'});
});

//start server 
app.listen(PORT, () => {
   console.log(`\n🚀 Phase 1 Backend: http://localhost:${PORT}`);
  console.log(`📚 Health: http://localhost:${PORT}/health`);
  console.log(`🔑 Auth: POST /api/auth/register`);
  console.log(`📋 Incidents: GET /api/incidents`);
});