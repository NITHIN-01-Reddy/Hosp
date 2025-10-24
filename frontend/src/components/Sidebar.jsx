import React, { useContext } from 'react';
import {
  Drawer,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Box,
  Button,
  Typography,
  Divider,
  Avatar,
  useTheme
} from '@mui/material';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import DashboardIcon from '@mui/icons-material/Dashboard';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import LogoutIcon from '@mui/icons-material/Logout';
import LocalHospitalIcon from '@mui/icons-material/LocalHospital';
import { AuthContext } from '../context/AuthContext';

const drawerWidth = 260;

export default function Sidebar() {
  const { user, logout } = useContext(AuthContext);
  const nav = useNavigate();
  const location = useLocation();
  const theme = useTheme();

  const handleLogout = () => {
    logout();
    nav('/login');
  };

  // Sidebar menu items
  const menuItems = [
    { text: 'Dashboard', icon: <DashboardIcon />, path: '/' },
    { text: 'Book Appointment', icon: <CalendarMonthIcon />, path: '/book' },
    { text: 'Doctor Availability', icon: <LocalHospitalIcon />, path: '/doctors' },
  ];

  return (
    <Drawer
      variant="permanent"
      anchor="left"
      sx={{
        width: drawerWidth,
        flexShrink: 0,
        '& .MuiDrawer-paper': {
          width: drawerWidth,
          boxSizing: 'border-box',
          p: 2,
          background: `linear-gradient(180deg, ${theme.palette.primary.main} 0%, ${theme.palette.primary.dark} 100%)`,
          color: 'white',
        },
      }}
    >
      {/* Logo */}
      <Box display="flex" alignItems="center" justifyContent="center" mb={2}>
        <LocalHospitalIcon sx={{ fontSize: 40, color: 'white', mr: 1 }} />
        <Typography variant="h6" fontWeight="bold">
          Smart Hospital
        </Typography>
      </Box>

      {/* User Info */}
      {user && (
        <Box
          sx={{
            textAlign: 'center',
            p: 2,
            backgroundColor: 'rgba(255,255,255,0.1)',
            borderRadius: 3,
            mb: 2,
          }}
        >
          <Avatar
            sx={{
              bgcolor: 'white',
              color: theme.palette.primary.main,
              width: 56,
              height: 56,
              margin: '0 auto',
              mb: 1,
              fontWeight: 'bold',
            }}
          >
            {user.name?.charAt(0).toUpperCase()}
          </Avatar>
          <Typography variant="subtitle1">{user.name}</Typography>
          <Typography variant="body2" sx={{ opacity: 0.8 }}>
            {user.email}
          </Typography>
        </Box>
      )}

      <Divider sx={{ mb: 1, bgcolor: 'rgba(255,255,255,0.2)' }} />

      {/* Sidebar Menu */}
      <List>
        {menuItems.map((item) => (
          <ListItemButton
            key={item.text}
            component={Link}
            to={item.path}
            sx={{
              color: 'white',
              borderRadius: 2,
              mb: 0.5,
              backgroundColor:
                location.pathname === item.path
                  ? 'rgba(255,255,255,0.15)'
                  : 'transparent',
              '&:hover': {
                backgroundColor: 'rgba(255,255,255,0.25)',
                transform: 'scale(1.02)',
              },
              transition: '0.3s',
            }}
          >
            <ListItemIcon sx={{ color: 'white', minWidth: 40 }}>
              {item.icon}
            </ListItemIcon>
            <ListItemText primary={item.text} />
          </ListItemButton>
        ))}
      </List>

      <Box sx={{ flexGrow: 1 }} />

      {/* Logout */}
      <Button
        variant="outlined"
        color="inherit"
        startIcon={<LogoutIcon />}
        onClick={handleLogout}
        sx={{
          borderColor: 'rgba(255,255,255,0.5)',
          color: 'white',
          mt: 2,
          '&:hover': {
            backgroundColor: 'rgba(255,255,255,0.2)',
          },
        }}
      >
        Logout
      </Button>
    </Drawer>
  );
}
