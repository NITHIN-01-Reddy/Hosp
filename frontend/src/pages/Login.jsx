import React, { useState, useContext } from "react";
import {
  Box,
  TextField,
  Button,
  Typography,
  Link as MuiLink
} from "@mui/material";
import { Link, useNavigate } from "react-router-dom";
import { apiFetch } from "../api";
import { AuthContext } from "../context/AuthContext";

export default function Login() {
  const [form, setForm] = useState({ email: "", password: "" });
  const { setToken, setUser } = useContext(AuthContext);
  const nav = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const data = await apiFetch("/auth/login", "POST", form);
      setToken(data.token);
      setUser(data.user);
      nav("/");
    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <Box
      sx={{
        maxWidth: 420,
        mx: "auto",
        mt: 8,
        p: 3,
        boxShadow: 3,
        borderRadius: 2,
        bgcolor: "#fff"
      }}
    >
      <Typography variant="h5" gutterBottom fontWeight="bold" align="center">
        Login
      </Typography>

      <form onSubmit={handleSubmit}>
        <TextField
          fullWidth
          label="Email"
          margin="normal"
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
        />
        <TextField
          fullWidth
          label="Password"
          margin="normal"
          type="password"
          value={form.password}
          onChange={(e) => setForm({ ...form, password: e.target.value })}
        />
        <Button
          type="submit"
          variant="contained"
          fullWidth
          sx={{ mt: 2, py: 1.2, borderRadius: 2 }}
        >
          Login
        </Button>
      </form>

      {/* Register Link */}
      <Typography
        variant="body2"
        sx={{ mt: 2, textAlign: "center", color: "text.secondary" }}
      >
        Don't have an account?{" "}
        <MuiLink
          component={Link}
          to="/register"
          underline="hover"
          sx={{ color: "#1976d2", fontWeight: "bold", cursor: "pointer" }}
        >
          Register
        </MuiLink>
      </Typography>
    </Box>
  );
}
