const express = require('express');
const router = express.Router();
const Appointment = require('../models/Appointment');
const { authMiddleware } = require('../middleware/auth');
const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST,
  port: process.env.EMAIL_PORT,
  secure: false,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});

// create appointment (called when user confirms via voice)
router.post('/', authMiddleware, async (req, res) => {
  try {
    const { name, email, phone, department, date, time } = req.body;
    const appointment = await Appointment.create({
      user: req.user._id,
      name, email, phone, department, date, time, status: 'confirmed'
    });

    // send confirmation email
    const mailOptions = {
      from: process.env.FROM_EMAIL,
      to: email,
      subject: 'Appointment Confirmed',
      html: `
        <p>Hi ${name},</p>
        <p>Your appointment is confirmed.</p>
        <ul>
          <li>Department: ${department}</li>
          <li>Date: ${date}</li>
          <li>Time: ${time}</li>
          <li>Phone: ${phone}</li>
        </ul>
        <p>Thanks,<br/>Hospital Team</p>
      `
    };

    transporter.sendMail(mailOptions, (err, info) => {
      if (err) console.error('Email error', err);
      else console.log('Email sent', info.response);
    });

    res.json({ appointment });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// get user's appointments
router.get('/me', authMiddleware, async (req, res) => {
  try {
    const appts = await Appointment.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json({ appointments: appts });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
