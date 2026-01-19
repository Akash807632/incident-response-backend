const express = require('express');
const prisma = require('../config/prisma');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

router.post('/', authenticateToken, async (req, res) => {
  try {
    const { incidentId, content } = req.body;

    if (!incidentId || !content?.trim()) {
      return res.status(400).json({ error: 'incidentId and content are required' });
    }

    const incident = await prisma.incident.findUnique({
      where: { id: incidentId }
    });

    if (!incident) {
      return res.status(404).json({ error: 'Incident not found' });
    }

    const message = await prisma.message.create({
      data: {
        content: content.trim(),
        incidentId,
        userId: req.user.id
      },
      include: {
        user: { select: { id: true, username: true } }
      }
    });

    // 🔌 Socket.IO: broadcast to all clients in this incident room
    const io = req.app.get('io');
    const room = `incident:${incidentId}`;
    io.to(room).emit('new-message', {
      id: message.id,
      content: message.content,
      incidentId: message.incidentId,
      user: message.user,
      createdAt: message.createdAt
    });

    res.status(201).json({
      message: 'Message created',
      data: message
    });
  } catch (error) {
    console.error('Create message error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
