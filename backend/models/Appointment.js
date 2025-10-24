const mongoose = require('mongoose');

const AppointmentSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  name: String,
  email: String,
  phone: String,
  department: String,
  date: String, // for simplicity store as ISO or string
  time: String,
  status: { type: String, default: 'pending' } // pending, confirmed, cancelled
}, { timestamps: true });

module.exports = mongoose.model('Appointment', AppointmentSchema);
