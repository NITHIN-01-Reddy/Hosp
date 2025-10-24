const express = require('express');
const router = express.Router();
const Message = require('../models/Message');
const User = require('../models/User');

// Get all messages for a room
router.get('/room/:roomId', async (req, res) => {
  try {
    const messages = await Message.find({ roomId: req.params.roomId })
      .populate('sender', 'name email')
      .populate('receiver', 'name email')
      .sort({ timestamp: 1 });

    res.json(messages);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error fetching messages' });
  }
});

// Get all messages grouped by user for admin
router.get('/all', async (req, res) => {
  try {
    const messages = await Message.find()
      .populate('sender', 'name email')
      .populate('receiver', 'name email')
      .sort({ timestamp: 1 });

    // group by sender
    const grouped = {};
    messages.forEach((m) => {
      const key = m.sender._id;
      if (!grouped[key]) grouped[key] = { user: m.sender, messages: [] };
      grouped[key].messages.push(m);
    });

    res.json(grouped);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error fetching messages for admin' });
  }
});

module.exports = router;
