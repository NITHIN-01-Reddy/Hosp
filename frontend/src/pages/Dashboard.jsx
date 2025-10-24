import React, { useContext, useEffect, useState } from "react";
import {
  Box,
  Typography,
  Card,
  CardContent,
  Divider,
  Button,
  Drawer,
  Grid,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  List,
  ListItem,
  ListItemText,
} from "@mui/material";
import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  LineChart,
  Line,
  ResponsiveContainer,
} from "recharts";
import ChatIcon from "@mui/icons-material/Chat";
import { AuthContext } from "../context/AuthContext";
import { apiFetch } from "../api";
import ChatSidebar from "../components/ChatSidebar";
import { useNavigate } from "react-router-dom";
import DocterImage from '../assets/Docter.png';

export default function Dashboard() {
  const { token, user } = useContext(AuthContext);
  const navigate = useNavigate();
  const [appointments, setAppointments] = useState([]);
  const [chatOpen, setChatOpen] = useState(false);
  const [viewAppointmentsOpen, setViewAppointmentsOpen] = useState(false);

  // Fetch appointments
  useEffect(() => {
    if (!token) return;
    apiFetch("/appointments/me", "GET", null, token)
      .then((d) => setAppointments(d.appointments))
      .catch(() => {});
  }, [token]);

  // Cancel/Delete appointment
  const handleCancel = async (appointmentId) => {
    if (!appointmentId) return;
    try {
      const response = await apiFetch(
        `/appointments/${appointmentId}`,
        "DELETE",
        null,
        token
      );
      if (!response || response.error) return;
      setAppointments((prev) => prev.filter((a) => a._id !== appointmentId));
    } catch (err) {
      console.error(err);
    }
  };

  // Derived values
  const total = appointments.length;
  const confirmed = appointments.filter((a) => a.status === "confirmed").length;
  const pending = total - confirmed;

  const departmentCounts = appointments.reduce((acc, cur) => {
    acc[cur.department] = (acc[cur.department] || 0) + 1;
    return acc;
  }, {});
  const deptData = Object.entries(departmentCounts).map(([name, count]) => ({
    name,
    count,
  }));

  const dateCounts = appointments.reduce((acc, cur) => {
    acc[cur.date] = (acc[cur.date] || 0) + 1;
    return acc;
  }, {});
  const dateData = Object.entries(dateCounts).map(([date, count]) => ({
    date,
    count,
  }));

  const COLORS = ["#4caf50", "#f44336"];

  return (
    <Box sx={{ p: 0, position: "relative" }}>
      {/* Closure Section */}
      <Box sx={{ position: "relative", height: "400px", overflow: "hidden" }}>
        <img
          src={DocterImage}
          alt="Hospital"
          style={{ width: "100%", height: "100%", objectFit: "cover" }}
        />
        <Box
          sx={{
            position: "absolute",
            top: 0,
            left: 0,
            width: "100%",
            height: "100%",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            opacity: 0,
            transition: "opacity 0.3s",
            "&:hover": { opacity: 1 },
            gap: 2,
            backgroundColor: "rgba(0,0,0,0.3)",
          }}
        >
          <Button
            variant="contained"
            color="primary"
            onClick={() => navigate("/book")}
          >
            Book Appointment
          </Button>
          <Button
            variant="contained"
            color="secondary"
            onClick={() => navigate("/doctors")}
          >
            Doctor Availability
          </Button>
        </Box>
      </Box>

      {/* Welcome & Chat */}
      <Box sx={{ p: 3 }}>
        <Typography variant="h4" gutterBottom fontWeight="bold">
          Welcome, {user?.name}
        </Typography>

        <Box sx={{ display: "flex", justifyContent: "flex-end", mb: 2 }}>
          <Button
            variant="contained"
            startIcon={<ChatIcon />}
            onClick={() => setChatOpen(true)}
            sx={{ bgcolor: "#1976d2", "&:hover": { bgcolor: "#1565c0" }, borderRadius: 3 }}
          >
            Chat with Doctor
          </Button>
        </Box>

        {/* Summary Cards */}
        <Grid container spacing={3}>
          <Grid>
            <Card
              sx={{ textAlign: "center", bgcolor: "#e3f2fd", cursor: "pointer" }}
              onClick={() => setViewAppointmentsOpen(true)}
            >
              <CardContent>
                <Typography variant="h6">Total Appointments</Typography>
                <Typography variant="h3" sx={{ color: "#1976d2" }}>{total}</Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid>
            <Card sx={{ textAlign: "center", bgcolor: "#e8f5e9" }}>
              <CardContent>
                <Typography variant="h6">Confirmed</Typography>
                <Typography variant="h3" sx={{ color: "#4caf50" }}>{confirmed}</Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid>
            <Card sx={{ textAlign: "center", bgcolor: "#ffebee" }}>
              <CardContent>
                <Typography variant="h6">Pending</Typography>
                <Typography variant="h3" sx={{ color: "#f44336" }}>{pending}</Typography>
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        <Divider sx={{ my: 4 }} />

        {/* Charts */}
        <Grid container spacing={4}>
          <Grid>
            <Card sx={{ p: 2 }}>
              <Typography variant="h6" align="center" sx={{ mb: 2 }}>
                Confirmation Status
              </Typography>
              <ResponsiveContainer width="100%" height={250}>
                <PieChart>
                  <Pie
                    data={[
                      { name: "Confirmed", value: confirmed },
                      { name: "Pending", value: pending },
                    ]}
                    cx="50%"
                    cy="50%"
                    outerRadius={80}
                    dataKey="value"
                    label
                  >
                    {COLORS.map((c, i) => (
                      <Cell key={i} fill={c} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </Card>
          </Grid>

          <Grid>
            <Card sx={{ p: 2 }}>
              <Typography variant="h6" align="center" sx={{ mb: 2 }}>
                Department-wise Appointments
              </Typography>
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={deptData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="count" fill="#1976d2" />
                </BarChart>
              </ResponsiveContainer>
            </Card>
          </Grid>

          <Grid>
            <Card sx={{ p: 2 }}>
              <Typography variant="h6" align="center" sx={{ mb: 2 }}>
                Appointments Over Time
              </Typography>
              <ResponsiveContainer width="100%" height={250}>
                <LineChart data={dateData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Line type="monotone" dataKey="count" stroke="#4caf50" />
                </LineChart>
              </ResponsiveContainer>
            </Card>
          </Grid>
        </Grid>
      </Box>

      {/* Chat Drawer */}
      <Drawer
        anchor="right"
        open={chatOpen}
        onClose={() => setChatOpen(false)}
        PaperProps={{ sx: { width: 350 } }}
      >
        <ChatSidebar
          open={chatOpen}
          onClose={() => setChatOpen(false)}
          doctorId={"ADMIN_USER_ID"}
        />
      </Drawer>

      {/* View Appointments Dialog */}
      <Dialog
        open={viewAppointmentsOpen}
        onClose={() => setViewAppointmentsOpen(false)}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle>Your Appointments</DialogTitle>
        <DialogContent>
          <List>
            {appointments.length === 0 && (
              <Typography>No appointments booked yet.</Typography>
            )}
            {appointments.map((a) => (
              <ListItem key={a._id} sx={{ flexDirection: "column", alignItems: "flex-start", mb: 2 }}>
                <ListItemText
                  primary={`${a.doctorName} (${a.department})`}
                  secondary={`Date: ${a.date} | Time: ${a.time} | Status: ${a.status}`}
                />
                <Button
                  variant="outlined"
                  color="error"
                  size="small"
                  sx={{ mt: 1 }}
                  onClick={() => handleCancel(a._id)}
                >
                  Cancel Appointment
                </Button>
              </ListItem>
            ))}
          </List>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setViewAppointmentsOpen(false)}>Close</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
