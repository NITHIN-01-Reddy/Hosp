// src/components/ChatbotPopup.jsx
import React, { useState } from "react";
import { Box, IconButton, Paper, Typography, TextField, List, ListItem, ListItemText, Slide } from "@mui/material";
import ChatIcon from "@mui/icons-material/Chat";
import CloseIcon from "@mui/icons-material/Close";
import SendIcon from "@mui/icons-material/Send";
import { motion } from "framer-motion";

export default function ChatbotPopup() {
  const [open, setOpen] = useState(false);
  const [msg, setMsg] = useState("");
  const [msgs, setMsgs] = useState([
    { from: "bot", text: "Hi! I can help you book appointments, check status, or answer FAQs." }
  ]);

  const toggle = () => setOpen(v => !v);

  const send = () => {
    if (!msg.trim()) return;
    const userMsg = { from: "user", text: msg.trim() };
    setMsgs(m => [...m, userMsg]);
    setMsg("");
    // Mock bot reply (replace with API call later)
    setTimeout(() => {
      setMsgs(m => [...m, { from: "bot", text: "Got it — I can book that. Say 'book' to start or ask for help." }]);
    }, 800);
  };

  return (
    <>
      {/* Toggle button */}
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        style={{ position: "fixed", right: 100, bottom: 24, zIndex: 1400 }}
      >
        <IconButton onClick={toggle} sx={{ bgcolor: "#fff", boxShadow: 3 }}>
          <ChatIcon color="primary" />
        </IconButton>
      </motion.div>

      {/* Chat panel */}
      <Slide direction="up" in={open} mountOnEnter unmountOnExit>
        <Paper elevation={6} sx={{
          position: "fixed",
          right: 24,
          bottom: 90,
          width: 320,
          maxHeight: 420,
          display: "flex",
          flexDirection: "column",
          overflow: "hidden",
          zIndex: 1500,
        }}>
          <Box sx={{ display: "flex", alignItems: "center", p: 1, borderBottom: "1px solid #eee" }}>
            <Typography sx={{ flex: 1, fontWeight: "600" }}>Assistant</Typography>
            <IconButton size="small" onClick={toggle}><CloseIcon /></IconButton>
          </Box>

          <List sx={{ p: 1, overflowY: "auto", flex: 1 }}>
            {msgs.map((m, i) => (
              <ListItem key={i} sx={{ justifyContent: m.from === "user" ? "flex-end" : "flex-start" }}>
                <ListItemText
                  primary={m.text}
                  sx={{
                    backgroundColor: m.from === "user" ? "#1976d2" : "#f1f1f1",
                    color: m.from === "user" ? "white" : "black",
                    borderRadius: 2,
                    p: 1,
                    maxWidth: "80%"
                  }}
                />
              </ListItem>
            ))}
          </List>

          <Box sx={{ display: "flex", gap: 1, p: 1 }}>
            <TextField fullWidth size="small" placeholder="Say or type a message" value={msg} onChange={(e) => setMsg(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") send(); }} />
            <IconButton color="primary" onClick={send}><SendIcon /></IconButton>
          </Box>
        </Paper>
      </Slide>
    </>
  );
}
