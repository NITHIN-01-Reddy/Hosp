import React, { useEffect, useState, useContext, useRef } from 'react';
import { Drawer, Box, Typography, TextField, IconButton, List, ListItem, ListItemText } from '@mui/material';
import SendIcon from '@mui/icons-material/Send';
import AttachFileIcon from '@mui/icons-material/AttachFile';
import { io } from 'socket.io-client';
import { AuthContext } from '../context/AuthContext';

const socket = io(import.meta.env.VITE_API_BASE.replace('/api', ''));

export default function ChatSidebar({ open, onClose, doctorId }) {
  const { user } = useContext(AuthContext);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [file, setFile] = useState(null);
  const roomId = [user?._id, doctorId].sort().join('-');
  const bottomRef = useRef();

  useEffect(() => {
    // join room
    socket.emit('joinRoom', roomId);

    // fetch existing messages
    fetch(`${import.meta.env.VITE_API_BASE}/messages/room/${roomId}`)
      .then((res) => res.json())
      .then((data) => setMessages(data));

    // listen for new messages
    socket.on('receiveMessage', (msg) => setMessages((prev) => [...prev, msg]));

    return () => socket.off('receiveMessage');
  }, [roomId]);

  const sendMessage = async () => {
    if (!input && !file) return;

    let fileUrl = '';
    if (file) {
      const formData = new FormData();
      formData.append('file', file);
      const res = await fetch(`${import.meta.env.VITE_API_BASE}/upload`, { method: 'POST', body: formData });
      const data = await res.json();
      fileUrl = data.fileUrl;
      setFile(null);
    }

    const msgData = {
      roomId,
      sender: user._id,
      receiver: doctorId,
      content: input,
      fileUrl,
    };

    socket.emit('sendMessage', msgData);
    setMessages((prev) => [...prev, msgData]);
    setInput('');
  };

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  return (
    <Drawer anchor="right" open={open} onClose={onClose}>
      <Box sx={{ width: 350, p: 2, height: '100%', display: 'flex', flexDirection: 'column' }}>
        <Typography variant="h6" sx={{ mb: 2 }}>Chat with Doctor</Typography>
        <List sx={{ flex: 1, overflowY: 'auto' }}>
          {messages.map((m, i) => (
            <ListItem key={i} sx={{ textAlign: m.sender._id === user._id ? 'right' : 'left' }}>
              {m.content && <ListItemText primary={m.content} secondary={`From: ${m.sender.name}`} />}
              {m.fileUrl && <a href={m.fileUrl} target="_blank" rel="noreferrer">📎 View Report</a>}
            </ListItem>
          ))}
          <div ref={bottomRef} />
        </List>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <IconButton component="label">
            <AttachFileIcon />
            <input type="file" hidden onChange={(e) => setFile(e.target.files[0])} />
          </IconButton>
          <TextField size="small" fullWidth value={input} onChange={(e) => setInput(e.target.value)} placeholder="Type message..." />
          <IconButton color="primary" onClick={sendMessage}><SendIcon /></IconButton>
        </Box>
      </Box>
    </Drawer>
  );
}
