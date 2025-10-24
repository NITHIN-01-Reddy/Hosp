import React, { useContext } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthContext } from './context/AuthContext';
import Register from './pages/Register';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import BookAppointment from './pages/BookAppointment';
import Admin from './pages/Admin';
import DoctorAvailability from './pages/DoctorCalendar'; // New Page
import Sidebar from './components/Sidebar';
import { Box } from '@mui/material';
import DoctorCalendar from './pages/DoctorCalendar';

function PrivateRoute({ children }) {
  const { token } = useContext(AuthContext);
  return token ? children : <Navigate to="/login" />;
}

export default function App() {
  return (
    <BrowserRouter>
      <Box sx={{ display: 'flex', minHeight: '100vh' }}>
        <Sidebar />
        <Box component="main" sx={{ flex: 1, p: 3 }}>
          <Routes>
            <Route path="/register" element={<Register />} />
            <Route path="/login" element={<Login />} />
            <Route path="/" element={<PrivateRoute><Dashboard /></PrivateRoute>} />
            <Route path="/book" element={<PrivateRoute><BookAppointment /></PrivateRoute>} />
            <Route path="/doctors" element={<PrivateRoute><DoctorCalendar /></PrivateRoute>} />
            <Route path="/admin" element={<Admin />} /> {/* opens without login */}
          </Routes>
        </Box>
      </Box>
    </BrowserRouter>
  );
}
