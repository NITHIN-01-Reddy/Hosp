const express = require('express');
const router = express.Router();
const Appointment = require('../models/Appointment');
const { authMiddleware, adminMiddleware } = require('../middleware/auth');

// admin: list all confirmed appointments
router.get('/appointments',  async (req, res) => {
  try {
    const appts = await Appointment.find({ status: 'confirmed' }).populate('user', 'name email').sort({ date: 1 });
    res.json({ appointments: appts });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
