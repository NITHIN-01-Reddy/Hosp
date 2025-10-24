// src/components/VoiceAssistant.jsx
import React, { useState, useEffect } from "react";
import { Fab, Backdrop, Paper, Typography } from "@mui/material";
import MicIcon from "@mui/icons-material/Mic";
import MicOffIcon from "@mui/icons-material/MicOff";
import { motion } from "framer-motion";
import { useThemeContext } from "../context/ThemeContext";

export default function VoiceAssistant({ onConfirm }) {
  const { mode } = useThemeContext();
  const [listening, setListening] = useState(false);
  const [transcript, setTranscript] = useState("");

  // start/stop Web Speech Recognition
  const toggleListen = () => {
    if (listening) stopRec();
    else startRec();
  };

  const startRec = () => {
    const w = window;
    const SpeechRecognition = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("SpeechRecognition not supported in this browser (use Chrome/Edge).");
      return;
    }
    const rec = new SpeechRecognition();
    rec.lang = "en-US";
    rec.interimResults = false;
    rec.maxAlternatives = 1;

    rec.onstart = () => setListening(true);
    rec.onresult = (e) => {
      const txt = e.results[0][0].transcript;
      setTranscript(txt);
      // Basic check for confirm keywords to trigger handler
      if (/yes|confirm|sure|yeah|yep|confirming/i.test(txt)) {
        onConfirm && onConfirm();
      }
    };
    rec.onerror = () => setListening(false);
    rec.onend = () => setListening(false);
    rec.start();
    // store reference so we can stop it later
    window._app_rec = rec;
  };

  const stopRec = () => {
    try {
      window._app_rec?.stop();
    } catch (e) {}
    setListening(false);
  };

  useEffect(() => {
    // cleanup
    return () => {
      try { window._app_rec?.stop(); } catch (e) {}
    };
  }, []);

  return (
    <>
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        style={{ position: "fixed", bottom: 24, right: 24, zIndex: 1400 }}
      >
        <Fab
          onClick={toggleListen}
          sx={{
            bgcolor: listening ? (mode === "light" ? "#d32f2f" : "#ff5252") : (mode === "light" ? "#1976d2" : "#90caf9"),
            color: "white",
            boxShadow: listening ? "0 10px 30px rgba(0,0,0,0.3)" : undefined,
            "&:hover": { filter: "brightness(0.95)" },
          }}
          aria-label="voice-assistant"
        >
          {listening ? <MicOffIcon /> : <MicIcon />}
        </Fab>

        {/* pulsing circle when listening */}
        {listening && (
          <motion.div
            initial={{ opacity: 0.6, scale: 1 }}
            animate={{ opacity: [0.6, 0.1, 0.6], scale: [1, 1.8, 1] }}
            transition={{ duration: 1.4, repeat: Infinity }}
            style={{
              position: "absolute",
              right: -8,
              bottom: -8,
              width: 88,
              height: 88,
              borderRadius: "50%",
              zIndex: -1,
              background: mode === "light" ? "rgba(25,118,210,0.12)" : "rgba(144,202,249,0.10)",
            }}
          />
        )}
      </motion.div>

      {/* simple small overlay to show last transcript when listening */}
      <Backdrop open={listening} sx={{ zIndex: 1300, backgroundColor: "transparent", pointerEvents: "none" }}>
        <Paper elevation={6} sx={{
          position: "fixed",
          bottom: 110,
          right: 24,
          p: 2,
          minWidth: 260,
          backgroundColor: mode === "light" ? "rgba(255,255,255,0.9)" : "rgba(30,30,30,0.9)"
        }}>
          <Typography variant="subtitle2">Listening… say "yes" to confirm</Typography>
          <Typography variant="body2" sx={{ mt: 1 }}>{transcript || "..."}</Typography>
        </Paper>
      </Backdrop>
    </>
  );
}
