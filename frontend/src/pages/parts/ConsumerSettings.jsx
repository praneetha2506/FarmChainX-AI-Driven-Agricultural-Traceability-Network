// src/pages/parts/ConsumerSettings.jsx
import React, { useState } from "react";
import {
  Box,
  Typography,
  Paper,
  TextField,
  Button,
  Switch,
  FormControlLabel,
  Divider,
  Snackbar,
  Alert,
} from "@mui/material";

export default function ConsumerSettings() {
  const [name, setName] = useState("Praneetha");
  const [email, setEmail] = useState("praneetha@example.com");
  const [phone, setPhone] = useState("+91 9876543210");

  const [darkMode, setDarkMode] = useState(false);
  const [notifications, setNotifications] = useState(true);

  const [toast, setToast] = useState(null);

  const handleSaveProfile = () => {
    setToast({ severity: "success", msg: "Profile updated successfully!" });
  };

  const handleSavePreferences = () => {
    setToast({ severity: "info", msg: "Preferences updated." });
  };

  const handleChangePassword = () => {
    setToast({ severity: "success", msg: "Password changed (demo only)." });
  };

  const handleDeleteAccount = () => {
    if (window.confirm("Are you sure you want to delete your account?")) {
      setToast({ severity: "error", msg: "Account deleted (demo only)." });
    }
  };

  return (
    <Box sx={{ p: { xs: 2, md: 4 }, maxWidth: 700, mx: "auto" }}>
      <Typography variant="h4" sx={{ fontWeight: 800, mb: 3 }}>
        Settings
      </Typography>

      {/* Profile Settings */}
      <Paper sx={{ p: 3, mb: 3 }}>
        <Typography variant="h6" gutterBottom>
          Profile Information
        </Typography>
        <TextField
          fullWidth
          label="Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          sx={{ mb: 2 }}
        />
        <TextField
          fullWidth
          label="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          sx={{ mb: 2 }}
        />
        <TextField
          fullWidth
          label="Phone"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          sx={{ mb: 2 }}
        />
        <Button variant="contained" onClick={handleSaveProfile}>
          Save Profile
        </Button>
      </Paper>

      {/* Preferences */}
      <Paper sx={{ p: 3, mb: 3 }}>
        <Typography variant="h6" gutterBottom>
          Preferences
        </Typography>
        <FormControlLabel
          control={<Switch checked={darkMode} onChange={() => setDarkMode(!darkMode)} />}
          label="Dark Mode"
        />
        <br />
        <FormControlLabel
          control={<Switch checked={notifications} onChange={() => setNotifications(!notifications)} />}
          label="Enable Notifications"
        />
        <br />
        <Button variant="outlined" onClick={handleSavePreferences}>
          Save Preferences
        </Button>
      </Paper>

      {/* Security */}
      <Paper sx={{ p: 3, mb: 3 }}>
        <Typography variant="h6" gutterBottom>
          Security
        </Typography>
        <TextField
          type="password"
          fullWidth
          label="New Password"
          sx={{ mb: 2 }}
        />
        <Button variant="contained" color="primary" onClick={handleChangePassword}>
          Change Password
        </Button>
      </Paper>

      {/* Danger Zone */}
      <Paper sx={{ p: 3, bgcolor: "#fef2f2" }}>
        <Typography variant="h6" gutterBottom color="error">
          Danger Zone
        </Typography>
        <Button variant="contained" color="error" onClick={handleDeleteAccount}>
          Delete Account
        </Button>
      </Paper>

      {/* Toast */}
      <Snackbar
        open={!!toast}
        autoHideDuration={2500}
        onClose={() => setToast(null)}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      >
        <Alert severity={toast?.severity || "info"}>{toast?.msg}</Alert>
      </Snackbar>
    </Box>
  );
}