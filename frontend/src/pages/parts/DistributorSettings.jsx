// src/pages/parts/DistributorSettings.jsx
import React, { useEffect, useState } from "react";
import {
  Box,
  Paper,
  Typography,
  Avatar,
  TextField,
  Button,
  Grid,
  Divider,
  Switch,
  FormControlLabel,
  MenuItem,
  Select,
  InputLabel,
  FormControl,
  IconButton,
  List,
  ListItem,
  ListItemText,
  ListItemSecondaryAction,
  Snackbar,
  Alert,
  Stack,
  Chip,
} from "@mui/material";
import SaveIcon from "@mui/icons-material/Save";
import LockResetIcon from "@mui/icons-material/LockReset";
import NotificationsIcon from "@mui/icons-material/Notifications";
import Brightness4Icon from "@mui/icons-material/Brightness4";
import Brightness7Icon from "@mui/icons-material/Brightness7";
import DeleteIcon from "@mui/icons-material/Delete";
import AddIcon from "@mui/icons-material/Add";
import CreditCardIcon from "@mui/icons-material/CreditCard";
import AccountBalanceIcon from "@mui/icons-material/AccountBalance";
import QrCodeIcon from "@mui/icons-material/QrCode";

/**
 * DistributorSettings
 *
 * - Persists profile/preferences/payment methods to localStorage (demo-ready)
 * - Buttons/flows show Snackbars for confirmation/errors
 * - Add payment methods (card, bank, UPI) with very small validation
 */

const LS_PROFILE = "farmchainx_distributor_profile_v1";
const LS_PREFS = "farmchainx_distributor_prefs_v1";
const LS_PAYMENTS = "farmchainx_distributor_payments_v1";

const defaultProfile = {
  name: "DistributorX",
  email: "distributorx@example.com",
  region: "East",
};

const defaultPrefs = {
  darkMode: false,
  emailNotifications: true,
  smsNotifications: false,
};

export default function DistributorSettings() {
  // load from localStorage or fallback defaults
  const [profile, setProfile] = useState(() => {
    try {
      const raw = localStorage.getItem(LS_PROFILE);
      return raw ? JSON.parse(raw) : defaultProfile;
    } catch (e) {
      return defaultProfile;
    }
  });

  const [prefs, setPrefs] = useState(() => {
    try {
      const raw = localStorage.getItem(LS_PREFS);
      return raw ? JSON.parse(raw) : defaultPrefs;
    } catch (e) {
      return defaultPrefs;
    }
  });

  const [payments, setPayments] = useState(() => {
    try {
      const raw = localStorage.getItem(LS_PAYMENTS);
      return raw ? JSON.parse(raw) : []; // array of { id, type, label, details }
    } catch (e) {
      return [];
    }
  });

  // small form state for adding a payment method
  const [payType, setPayType] = useState("card"); // card | bank | upi
  const [payLabel, setPayLabel] = useState("");
  const [payDetails, setPayDetails] = useState(""); // card number or account or upi id

  // snackbar state
  const [snack, setSnack] = useState({ open: false, severity: "success", message: "" });

  // persist whenever profile/prefs/payments change
  useEffect(() => {
    localStorage.setItem(LS_PROFILE, JSON.stringify(profile));
  }, [profile]);

  useEffect(() => {
    localStorage.setItem(LS_PREFS, JSON.stringify(prefs));
  }, [prefs]);

  useEffect(() => {
    localStorage.setItem(LS_PAYMENTS, JSON.stringify(payments));
  }, [payments]);

  // handlers
  const handleProfileChange = (field, value) => {
    setProfile((p) => ({ ...p, [field]: value }));
  };

  const handlePrefChange = (field, value) => {
    setPrefs((p) => ({ ...p, [field]: value }));
  };

  const showSnack = (message, severity = "success") => {
    setSnack({ open: true, message, severity });
  };

  const handleSaveProfile = () => {
    if (!profile.name?.trim() || !profile.email?.trim()) {
      showSnack("Please provide name & email.", "error");
      return;
    }
    // basic email pattern check
    const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(profile.email);
    if (!emailOk) {
      showSnack("Enter a valid email address.", "error");
      return;
    }
    localStorage.setItem(LS_PROFILE, JSON.stringify(profile));
    showSnack("Profile saved.");
  };

  const handleSavePrefs = () => {
    localStorage.setItem(LS_PREFS, JSON.stringify(prefs));
    showSnack("Preferences saved.");
  };

  const handleResetPassword = () => {
    // in real app: call backend to send reset link; here we simulate
    showSnack("Password reset link sent to your email (simulated).");
  };

  const validatePayment = () => {
    if (!payLabel.trim() || !payDetails.trim()) {
      showSnack("Fill label and details for the payment method.", "error");
      return false;
    }
    if (payType === "card") {
      const digits = payDetails.replace(/\s+/g, "");
      if (!/^\d{12,19}$/.test(digits)) {
        showSnack("Enter a valid card number (12-19 digits).", "error");
        return false;
      }
    }
    if (payType === "upi") {
      if (!/^[\w.-]+@[\w]+$/.test(payDetails)) {
        showSnack("Enter a valid UPI ID (e.g., name@bank).", "error");
        return false;
      }
    }
    if (payType === "bank") {
      if (payDetails.length < 6) {
        showSnack("Enter a valid account number.", "error");
        return false;
      }
    }
    return true;
  };

  const handleAddPayment = () => {
    if (!validatePayment()) return;
    const id = `pm-${Date.now()}`;
    setPayments((p) => [{ id, type: payType, label: payLabel.trim(), details: payDetails.trim() }, ...p]);
    setPayLabel("");
    setPayDetails("");
    setPayType("card");
    showSnack("Payment method added.");
  };

  const handleRemovePayment = (id) => {
    setPayments((p) => p.filter(x => x.id !== id));
    showSnack("Payment method removed.", "info");
  };

  const handleUsePayment = (pm) => {
    // demo: copy to clipboard or open "use" flow
    navigator.clipboard?.writeText(pm.details).then(() => {
      showSnack(`${pm.label} details copied to clipboard.`);
    }, () => {
      showSnack("Couldn't copy to clipboard — manually copy.", "warning");
    });
  };

  return (
    <Box sx={{ p: { xs: 2, md: 4 }, maxWidth: 1100, mx: "auto" }}>
      {/* Header */}
      <Typography variant="h4" sx={{ fontWeight: 800, mb: 3 }}>
        Distributor Settings
      </Typography>

      <Grid container spacing={3}>
        {/* Profile */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3 }}>
            <Box sx={{ display: "flex", gap: 2, alignItems: "center", mb: 2 }}>
              <Avatar sx={{ bgcolor: "#16a34a", width: 64, height: 64 }}>{profile.name?.[0]?.toUpperCase() || "D"}</Avatar>
              <Box>
                <Typography sx={{ fontWeight: 800 }}>{profile.name}</Typography>
                <Typography variant="caption" color="text.secondary">Distributor profile</Typography>
              </Box>
            </Box>

            <TextField
              label="Name"
              value={profile.name}
              onChange={(e) => handleProfileChange("name", e.target.value)}
              fullWidth
              sx={{ mb: 2 }}
            />
            <TextField
              label="Email"
              value={profile.email}
              onChange={(e) => handleProfileChange("email", e.target.value)}
              fullWidth
              sx={{ mb: 2 }}
            />
            <FormControl fullWidth sx={{ mb: 2 }}>
              <InputLabel>Region</InputLabel>
              <Select value={profile.region} label="Region" onChange={(e) => handleProfileChange("region", e.target.value)}>
                <MenuItem value="North">North</MenuItem>
                <MenuItem value="South">South</MenuItem>
                <MenuItem value="East">East</MenuItem>
                <MenuItem value="West">West</MenuItem>
              </Select>
            </FormControl>

            <Stack direction="row" spacing={1}>
              <Button variant="contained" startIcon={<SaveIcon />} onClick={handleSaveProfile}>
                Save Profile
              </Button>
              <Button variant="outlined" color="error" startIcon={<LockResetIcon />} onClick={handleResetPassword}>
                Reset Password
              </Button>
            </Stack>
          </Paper>
        </Grid>

        {/* Preferences & Notifications */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" sx={{ mb: 1 }}>Preferences</Typography>

            <FormControlLabel
              control={<Switch checked={prefs.darkMode} onChange={(e) => handlePrefChange("darkMode", e.target.checked)} />}
              label={prefs.darkMode ? (<Box sx={{ display: "flex", alignItems: "center", gap: 1 }}><Brightness4Icon /> Dark mode</Box>) : (<Box sx={{ display: "flex", alignItems: "center", gap: 1 }}><Brightness7Icon /> Light mode</Box>)}
              sx={{ mb: 1 }}
            />

            <FormControlLabel
              control={<Switch checked={prefs.emailNotifications} onChange={(e) => handlePrefChange("emailNotifications", e.target.checked)} />}
              label={<Box sx={{ display: "flex", alignItems: "center", gap: 1 }}><NotificationsIcon /> Email notifications</Box>}
              sx={{ mb: 1 }}
            />

            <FormControlLabel
              control={<Switch checked={prefs.smsNotifications} onChange={(e) => handlePrefChange("smsNotifications", e.target.checked)} />}
              label="SMS notifications"
              sx={{ mb: 2 }}
            />

            <Box>
              <Button variant="contained" onClick={handleSavePrefs} startIcon={<SaveIcon />}>Save preferences</Button>
            </Box>
          </Paper>
        </Grid>

        {/* Payment methods */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" sx={{ mb: 2 }}>Payment methods</Typography>

            <Grid container spacing={1} alignItems="center">
              <Grid item xs={12} sm={4}>
                <FormControl fullWidth size="small">
                  <InputLabel>Type</InputLabel>
                  <Select value={payType} label="Type" onChange={(e) => setPayType(e.target.value)}>
                    <MenuItem value="card"><CreditCardIcon sx={{ mr: 1 }} /> Card</MenuItem>
                    <MenuItem value="bank"><AccountBalanceIcon sx={{ mr: 1 }} /> Bank</MenuItem>
                    <MenuItem value="upi"><QrCodeIcon sx={{ mr: 1 }} /> UPI</MenuItem>
                  </Select>
                </FormControl>
              </Grid>

              <Grid item xs={12} sm={4}>
                <TextField size="small" placeholder="Label (e.g., Axis Card)" value={payLabel} onChange={e => setPayLabel(e.target.value)} fullWidth />
              </Grid>

              <Grid item xs={12} sm={4}>
                <TextField size="small" placeholder={payType === "card" ? "Card number" : payType === "bank" ? "Account number" : "UPI ID (name@bank)"} value={payDetails} onChange={e => setPayDetails(e.target.value)} fullWidth />
              </Grid>

              <Grid item xs={12} sx={{ display: "flex", gap: 1, mt: 1 }}>
                <Button startIcon={<AddIcon />} variant="contained" onClick={handleAddPayment}>Add method</Button>
                <Button variant="outlined" onClick={() => { setPayLabel(""); setPayDetails(""); setPayType("card"); }}>Reset form</Button>
              </Grid>
            </Grid>

            <Divider sx={{ my: 2 }} />

            <Typography variant="subtitle2" sx={{ mb: 1 }}>Saved methods</Typography>

            {payments.length === 0 ? (
              <Typography color="text.secondary">No payment methods yet. Add one above.</Typography>
            ) : (
              <List dense>
                {payments.map(pm => (
                  <ListItem key={pm.id} divider>
                    <ListItemText
                      primary={<Box sx={{ display: "flex", gap: 1, alignItems: "center" }}>
                        <Chip label={pm.type.toUpperCase()} size="small" sx={{ mr: 1 }} />
                        <Box>
                          <Typography sx={{ fontWeight: 700 }}>{pm.label}</Typography>
                          <Typography variant="caption" color="text.secondary">{pm.type === "card" ? `•••• ${pm.details.slice(-4)}` : (pm.details.length > 24 ? pm.details.slice(0,24)+"..." : pm.details)}</Typography>
                        </Box>
                      </Box>}
                    />
                    <ListItemSecondaryAction>
                      <Stack direction="row" spacing={1}>
                        <Button size="small" variant="outlined" onClick={() => handleUsePayment(pm)}>Use</Button>
                        <IconButton edge="end" color="error" onClick={() => handleRemovePayment(pm.id)}><DeleteIcon /></IconButton>
                      </Stack>
                    </ListItemSecondaryAction>
                  </ListItem>
                ))}
              </List>
            )}
          </Paper>
        </Grid>

        {/* Additional settings / support */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6">Other settings</Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              Configure integrations, API keys and billing details.
            </Typography>

            <TextField label="Integration API Key (optional)" placeholder="sk_live_xxx..." fullWidth sx={{ mb: 2 }} />
            <TextField label="Billing Email" placeholder={profile.email} fullWidth sx={{ mb: 2 }} />

            <Box sx={{ display: "flex", gap: 1 }}>
              <Button variant="contained" startIcon={<SaveIcon />}>Save integration</Button>
              <Button variant="outlined" color="error">Delete integration</Button>
            </Box>
          </Paper>
        </Grid>
      </Grid>

      {/* Snackbars */}
      <Snackbar open={snack.open} autoHideDuration={3500} onClose={() => setSnack(s => ({ ...s, open: false }))} anchorOrigin={{ vertical: "bottom", horizontal: "right" }}>
        <Alert severity={snack.severity} onClose={() => setSnack(s => ({ ...s, open: false }))} sx={{ width: "100%" }}>
          {snack.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}