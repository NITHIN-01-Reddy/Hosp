import React, { useState, useContext } from 'react';
import { Box, TextField, Button, Typography } from '@mui/material';
import { apiFetch } from '../api';
import { AuthContext } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

export default function Register() {
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const { setToken, setUser } = useContext(AuthContext);
  const nav = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const data = await apiFetch('/auth/register', 'POST', form);
      setToken(data.token); setUser(data.user);
      nav('/');
    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <Box sx={{ maxWidth: 420 }}>
      <Typography variant="h5">Register</Typography>
      <form onSubmit={handleSubmit}>
        <TextField fullWidth label="Name" margin="normal" value={form.name} onChange={e => setForm({...form, name: e.target.value})} />
        <TextField fullWidth label="Email" margin="normal" value={form.email} onChange={e => setForm({...form, email: e.target.value})} />
        <TextField fullWidth label="Password" margin="normal" type="password" value={form.password} onChange={e => setForm({...form, password: e.target.value})} />
        <Button type="submit" variant="contained" sx={{ mt: 2 }}>Register</Button>
      </form>
    </Box>
  );
}
