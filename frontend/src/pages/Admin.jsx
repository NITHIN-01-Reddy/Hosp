import React, { useEffect, useState, useContext } from 'react';
import { Box, Typography, List, ListItem, ListItemText, Divider } from '@mui/material';
import { AuthContext } from '../context/AuthContext';
import { apiFetch } from '../api';

export default function Admin() {
  const { token } = useContext(AuthContext);
  const [messagesByUser, setMessagesByUser] = useState({});

  useEffect(() => {
    if (!token) return;
    apiFetch('/messages/all', 'GET', null, token)
      .then((data) => setMessagesByUser(data))
      .catch(console.error);
  }, [token]);

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h5" sx={{ mb: 2 }}>User Messages</Typography>

      {Object.values(messagesByUser).map((group) => (
        <Box key={group.user._id} sx={{ mb: 4 }}>
          <Typography variant="h6">{group.user.name} ({group.user.email})</Typography>
          <List>
            {group.messages.map((m) => (
              <ListItem key={m._id} sx={{ flexDirection: 'column', alignItems: 'flex-start' }}>
                {m.content && <ListItemText primary={m.content} />}
                {m.fileUrl && <a href={m.fileUrl} target="_blank" rel="noreferrer">📎 View Report</a>}
                <Typography variant="caption" sx={{ color: 'gray' }}>{new Date(m.timestamp).toLocaleString()}</Typography>
              </ListItem>
            ))}
          </List>
          <Divider sx={{ mt: 2 }} />
        </Box>
      ))}
    </Box>
  );
}
