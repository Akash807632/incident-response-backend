const express = require('express');
const prisma = require('../config/prisma');
const {authenticateToken} = require('../middleware/auth')


const incidentApp = express();


//create incident
incidentApp.post('/', authenticateToken, async (req, res) => {
  try {
    const incident = await prisma.incident.create({
      data: {
        title: req.body.title,
        description: req.body.description,
        priority: req.body.priority || 'MEDIUM',
        createdBy: req.user.id
      },
      include: { creator: { select: { username: true } } }
    });

    res.status(201).json(incident);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});


//get all incidents for logged in user
incidentApp.get('/',authenticateToken,async (req,res)=>{
    try{
        const incidents = await prisma.incident.findMany({
            where:{createdBy: req.user.id},
            orderBy:{createdAt:'desc'},
            include:{creator:{select:{username:true}}}
        });
        res.json(incidents);
    } catch (error) {
        res.status(500).json({ error: error.message });
        console.log("error in incident route");
    }
})

// get incident by id
incidentApp.get('/:id', authenticateToken, async (req, res) => {
  try {
    const incident = await prisma.incident.findFirst({
      where: { id: req.params.id,
        createdBy: req.user.id
      },
      include: { creator: true }
    }); 
    if(!incident){
        return res.status(404).json({message: 'Incident not found'});
    }
    res.json(incident);
    } catch (error) {  res.status(500).json({ error: error.message });
  }
});

module.exports = incidentApp;
