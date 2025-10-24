import React, { useState, useContext, useRef } from 'react';
import {
  Box,
  TextField,
  Button,
  MenuItem,
  Typography,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  IconButton,
  Tooltip,
  Paper,
} from '@mui/material';
import { Mic, MicOff } from '@mui/icons-material';
import { AuthContext } from '../context/AuthContext';
import { apiFetch } from '../api';

const departments = [
  'General Medicine',
  'Cardiology',
  'Scanning',
  'Teeth Care',
  'Orthopedic',
];

export default function BookAppointment() {
  const { token, user } = useContext(AuthContext);
  const [form, setForm] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: '',
    department: departments[0],
    date: '',
    time: '',
  });

  const [listening, setListening] = useState(false);
  const [openDialog, setOpenDialog] = useState(false);
  const [voiceBookingActive, setVoiceBookingActive] = useState(false);
  const [voiceStage, setVoiceStage] = useState(0);
  const recRef = useRef(null);

  // -----------------------------
  // Text-To-Speech
  // -----------------------------
  const speakText = (text, onEnd) => {
    const synth = window.speechSynthesis;
    if (!synth) return alert('Speech synthesis not supported');
    const utter = new SpeechSynthesisUtterance(text);
    utter.rate = 1;
    utter.pitch = 1;
    utter.onend = onEnd || null;
    synth.cancel();
    synth.speak(utter);
  };

  // -----------------------------
  // Speech Recognition
  // -----------------------------
  const startRecognition = (onResult) => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) return alert('Speech recognition not supported in this browser');

    const rec = new SR();
    rec.lang = 'en-US';
    rec.interimResults = false;
    rec.maxAlternatives = 1;

    rec.onresult = (e) => {
      const txt = e.results[0][0].transcript.trim();
      console.log('heard:', txt);
      stopRecognition();
      onResult(txt);
    };

    rec.onerror = (e) => {
      console.error('Speech error:', e);
      if (e.error === 'no-speech') {
        speakText("I didn't hear you, please try again.", () =>
          startRecognition(onResult)
        );
      }
      setListening(false);
    };

    rec.onend = () => setListening(false);
    rec.start();
    recRef.current = rec;
    setListening(true);
  };

  const stopRecognition = () => {
    try {
      recRef.current?.stop();
    } catch {}
    setListening(false);
  };

  // -----------------------------
  // Confirm Appointment
  // -----------------------------
  const confirmAppointment = async () => {
    try {
      await apiFetch('/appointments', 'POST', form, token);
      speakText('Your appointment has been booked successfully!');
      alert('✅ Appointment confirmed and email sent.');
      setOpenDialog(false);
      setVoiceBookingActive(false);
      setVoiceStage(0);
    } catch (err) {
      alert('❌ Error: ' + err.message);
    }
  };

  // -----------------------------
  // Voice Booking Flow
  // -----------------------------
  const handleVoiceBooking = () => {
    setVoiceBookingActive(true);
    setVoiceStage(1);
    speakText(
      'Welcome to Smart Hospital. Would you like to book an appointment?',
      () => startRecognition(handleVoiceResponse)
    );
  };

  const handleVoiceResponse = (txtRaw) => {
    const txt = txtRaw.toLowerCase().trim();
    if (!voiceBookingActive) return;

    // ✅ Step 1 - Ask to start booking
    if (voiceStage === 1) {
      if (txt.includes('yes')) {
        setVoiceStage(2);
        speakText('Please tell me your full name.', () =>
          startRecognition(handleVoiceResponse)
        );
      } else {
        speakText('Okay, booking cancelled.');
        setVoiceBookingActive(false);
      }
      return;
    }

    // ✅ Step 2 - Capture name
    if (voiceStage === 2) {
      setForm((prev) => ({ ...prev, name: txt }));
      setVoiceStage(3);
      speakText('Please tell me your email address.', () =>
        startRecognition(handleVoiceResponse)
      );
      return;
    }

    // ✅ Step 3 - Capture email
    if (voiceStage === 3) {
      setForm((prev) => ({ ...prev, email: txt }));
      setVoiceStage(4);
      speakText('Please say your phone number.', () =>
        startRecognition(handleVoiceResponse)
      );
      return;
    }

    // ✅ Step 4 - Capture phone
    if (voiceStage === 4) {
      setForm((prev) => ({ ...prev, phone: txt.replace(/\D/g, '') }));
      setVoiceStage(5);
      speakText(
        'Which department would you like? Options are General Medicine, Cardiology, Scanning, Teeth Care, or Orthopedic.',
        () => startRecognition(handleVoiceResponse)
      );
      return;
    }

    // ✅ Step 5 - Capture department
    if (voiceStage === 5) {
      const dep = departments.find((d) =>
        txt.includes(d.toLowerCase().split(' ')[0])
      );
      setForm((prev) => ({ ...prev, department: dep || departments[0] }));
      setVoiceStage(6);
      speakText(
        'Please say the appointment date, like 25 October 2025.',
        () => startRecognition(handleVoiceResponse)
      );
      return;
    }

    // ✅ Step 6 - Capture date
    if (voiceStage === 6) {
      setForm((prev) => ({ ...prev, date: txt }));
      setVoiceStage(7);
      speakText('Please say the time, like 10 AM or 3:30 PM.', () =>
        startRecognition(handleVoiceResponse)
      );
      return;
    }

    // ✅ Step 7 - Capture time
    if (voiceStage === 7) {
      setForm((prev) => {
        const updated = { ...prev, time: txt };
        const summary = `Please confirm your appointment.
          Name: ${updated.name}.
          Email: ${updated.email}.
          Phone: ${updated.phone}.
          Department: ${updated.department}.
          Date: ${updated.date}.
          Time: ${updated.time}.
          Say confirm to book or cancel to exit.`;
        speakText(summary, () => startRecognition(handleVoiceResponse));
        return updated;
      });
      setVoiceStage(8);
      return;
    }

    // ✅ Step 8 - Confirmation
    if (voiceStage === 8) {
      if (txt.includes('yes') || txt.includes('confirm')) {
        confirmAppointment();
      } else {
        speakText('Okay, appointment cancelled.');
        setVoiceBookingActive(false);
      }
      setVoiceStage(0);
      return;
    }
  };

  // -----------------------------
  // Manual Form Submission
  // -----------------------------
  const handleSubmit = (e) => {
    e.preventDefault();
    const summary = `You are booking an appointment.
      Name: ${form.name}.
      Email: ${form.email}.
      Phone: ${form.phone}.
      Department: ${form.department}.
      Date: ${form.date}.
      Time: ${form.time}.
      Please say yes to confirm or no to cancel.`;
    speakText(summary, () => {
      setTimeout(() => {
        setOpenDialog(true);
        startRecognition((txt) => {
          if (txt.includes('yes') || txt.includes('confirm')) confirmAppointment();
          else {
            speakText('Appointment cancelled.');
            setOpenDialog(false);
          }
        });
      }, 800);
    });
  };

  // -----------------------------
  // UI
  // -----------------------------
  return (
    <Box
      sx={{
        minHeight: '100vh',
        backgroundImage:
          'url(https://images.unsplash.com/photo-1588776814546-ec7d8e866e9b?auto=format&fit=crop&w=1740&q=80)',
        backgroundSize: 'cover',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        p: 2,
      }}
    >
      <Paper
        elevation={6}
        sx={{
          width: '100%',
          maxWidth: 640,
          p: 4,
          borderRadius: 4,
          backdropFilter: 'blur(8px)',
          backgroundColor: 'rgba(255, 255, 255, 0.85)',
        }}
      >
        {/* ---- Voice Booking ---- */}
        <Box sx={{ textAlign: 'center', mb: 3 }}>
          <Button
            variant="contained"
            color="secondary"
            onClick={handleVoiceBooking}
            startIcon={<Mic />}
          >
            🎙 Start Voice Booking
          </Button>
          {voiceBookingActive && (
            <Typography sx={{ mt: 1, fontStyle: 'italic', color: 'green' }}>
              Voice booking in progress... Please speak clearly.
            </Typography>
          )}
        </Box>

        {/* ---- Millis AI Tool iframe ---- */}
        <Box sx={{ mb: 3, height: 400 }}>
          <iframe
            src="https://app.millis.ai/agents/embedded?id=-OcISoyjVRI2qJmdkE6J&k=3YRQKs3evSVOLSFyTlVmmRcIV5Sl93QM&c=eJxlkN9qwyAUxl9FhEECSRpD0632so%2FQ292YaKzUaPCc0LHSd98JGQujIML3%2Bfk7fx4cHXoDXD54H0MwPbpgueTnP1FVFS%2B4096QfUGVkGSaQ1iDF4wTf1KAvr9iUHXeJKkjwgYZ3uXo%2Bn%2BU1SrBK7gutG5GjOEMsLw5j8RgOsWphKvS8Z7VrGZNO32xZDuVicORVMNEc2Q71tZveX76DJ3qbzbFOejSjcoaybwLRqXSJqWdCZgJ0WpjiwWS7Q9sPTsmaiK8uB%2FNLzYmvbQjqDpE7%2FTaQ9O2Bduuumr2%2BYlmHGIa1zlIbC2tGtw3LUQc6oJjUgH65CbkclAeDK3HWBcDJWco7waQP38AWNKEnQ%3D%3D"
            width="100%"
            height="100%"
            allow="microphone"
            style={{ border: 'none', borderRadius: 8 }}
          ></iframe>
        </Box>

        {/* ---- Manual Form ---- */}
        <Typography
          variant="h5"
          sx={{ mb: 2, fontWeight: 'bold', color: '#0077b6' }}
        >
          Book Appointment
        </Typography>

        <form onSubmit={handleSubmit}>
          <TextField
            fullWidth
            label="Name"
            margin="normal"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
          <TextField
            fullWidth
            label="Email"
            margin="normal"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
          />
          <TextField
            fullWidth
            label="Phone"
            margin="normal"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
          />
          <TextField
            select
            fullWidth
            label="Department"
            margin="normal"
            value={form.department}
            onChange={(e) => setForm({ ...form, department: e.target.value })}
          >
            {departments.map((d) => (
              <MenuItem key={d} value={d}>
                {d}
              </MenuItem>
            ))}
          </TextField>
          <TextField
            fullWidth
            type="date"
            margin="normal"
            InputLabelProps={{ shrink: true }}
            value={form.date}
            onChange={(e) => setForm({ ...form, date: e.target.value })}
          />
          <TextField
            fullWidth
            type="time"
            margin="normal"
            InputLabelProps={{ shrink: true }}
            value={form.time}
            onChange={(e) => setForm({ ...form, time: e.target.value })}
          />

          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mt: 3 }}>
            <Button
              variant="contained"
              type="submit"
              sx={{
                bgcolor: '#0077b6',
                '&:hover': { bgcolor: '#005f87' },
              }}
            >
              Submit & Voice Confirm
            </Button>
            <Tooltip title={listening ? 'Listening...' : 'Voice Assistant'}>
              <IconButton color={listening ? 'error' : 'primary'}>
                {listening ? <Mic /> : <MicOff />}
              </IconButton>
            </Tooltip>
          </Box>

          <Typography
            sx={{
              mt: 2,
              fontStyle: 'italic',
              color: listening ? 'green' : 'text.secondary',
            }}
          >
            {listening
              ? '🎤 Listening...'
              : 'Click submit to confirm appointment.'}
          </Typography>
        </form>

        {/* ---- Confirmation Dialog ---- */}
        <Dialog open={openDialog} onClose={() => setOpenDialog(false)}>
          <DialogTitle>Confirm Appointment</DialogTitle>
          <DialogContent dividers>
            {Object.entries(form).map(([key, value]) => (
              <Typography key={key}>
                <strong>{key.charAt(0).toUpperCase() + key.slice(1)}:</strong>{' '}
                {value}
              </Typography>
            ))}
            <Typography sx={{ mt: 2, fontStyle: 'italic' }}>
              You can say “Yes” or “No”, or click a button below.
            </Typography>
          </DialogContent>
          <DialogActions>
            <Button onClick={confirmAppointment}>Yes, Confirm</Button>
            <Button
              color="error"
              onClick={() => {
                setOpenDialog(false);
                speakText('Appointment cancelled.');
              }}
            >
              No, Cancel
            </Button>
          </DialogActions>
        </Dialog>
      </Paper>
    </Box>
  );
}
