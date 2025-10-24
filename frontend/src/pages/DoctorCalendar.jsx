import React, { useState } from "react";
import {
  Box,
  Typography,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  List,
  ListItem,
  ListItemText,
} from "@mui/material";
import { StaticDatePicker } from "@mui/x-date-pickers/StaticDatePicker";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import dayjs from "dayjs";

// Dummy doctor data
const doctors = [
  { id: 1, name: "Dr. Meena Rao", department: "Cardiology", available: ["10:00 AM", "2:00 PM"] },
  { id: 2, name: "Dr. Arjun Sharma", department: "Dermatology", available: ["11:00 AM", "4:00 PM"] },
  { id: 3, name: "Dr. Priya Nair", department: "Pediatrics", available: ["9:00 AM", "1:00 PM"] },
];

export default function DoctorCalendar() {
  const [selectedDate, setSelectedDate] = useState(dayjs());
  const [open, setOpen] = useState(false);

  const handleDateChange = (newValue) => {
    setSelectedDate(newValue);
    setOpen(true);
  };

  const handleBook = (doctor, time) => {
    alert(`Appointment booked with ${doctor.name} at ${time} on ${selectedDate.format("DD MMM YYYY")}`);
    setOpen(false);
  };

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" gutterBottom fontWeight="bold">
        Book Appointment
      </Typography>

      <Box sx={{ display: "flex", justifyContent: "center", mt: 3 }}>
        <LocalizationProvider dateAdapter={AdapterDayjs}>
          <StaticDatePicker
            displayStaticWrapperAs="desktop"
            value={selectedDate}
            onChange={handleDateChange}
          />
        </LocalizationProvider>
      </Box>

      <Dialog open={open} onClose={() => setOpen(false)} fullWidth>
        <DialogTitle>
          Available Doctors on {selectedDate.format("DD MMM YYYY")}
        </DialogTitle>
        <DialogContent>
          <List>
            {doctors.map((doctor) => (
              <ListItem key={doctor.id} sx={{ flexDirection: "column", alignItems: "flex-start" }}>
                <ListItemText
                  primary={`${doctor.name} (${doctor.department})`}
                  secondary={`Available: ${doctor.available.join(", ")}`}
                />
                {doctor.available.map((time) => (
                  <Button
                    key={time}
                    variant="outlined"
                    size="small"
                    sx={{ mt: 1, mr: 1 }}
                    onClick={() => handleBook(doctor, time)}
                  >
                    Book {time}
                  </Button>
                ))}
              </ListItem>
            ))}
          </List>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpen(false)}>Close</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
