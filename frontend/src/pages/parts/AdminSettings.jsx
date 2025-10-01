// src/pages/parts/AdminSettings.jsx
import React, { useState } from "react";
import {
  Box,
  Paper,
  Grid,
  Typography,
  TextField,
  Switch,
  FormControlLabel,
  Divider,
  Button,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
  Chip,
  Stack,
  Tooltip,
  Avatar,
} from "@mui/material";

import SaveIcon from "@mui/icons-material/Save";
import RestartAltIcon from "@mui/icons-material/RestartAlt";
import PaymentIcon from "@mui/icons-material/Payment";
import NotificationsActiveIcon from "@mui/icons-material/NotificationsActive";
import SettingsApplicationsIcon from "@mui/icons-material/SettingsApplications";
import SupportAgentIcon from "@mui/icons-material/SupportAgent";
import PaletteIcon from "@mui/icons-material/Palette";
import ReplayIcon from "@mui/icons-material/Replay";

/*
  AdminSettings.jsx
  - Demo settings page (in-memory). Replace save/reset with API calls when ready.
*/

const initialSettings = {
  orgName: "FarmChainX",
  supportEmail: "support@farmchainx.example",
  supportPhone: "+91-9000000000",
  maintenance: false,
  defaultTheme: "light", // 'light' | 'dark'
  paymentOptions: { upi: true, card: true, wallet: false },
  notifications: { email: true, sms: false, push: true },
  refundPolicy: "standard", // 'standard' | 'instant'
};

export default function AdminSettings() {
  const [form, setForm] = useState(initialSettings);
  const [saved, setSaved] = useState(false);
  const [errors, setErrors] = useState({});

  // small client-side validation
  function validate(values) {
    const err = {};
    if (!values.orgName || values.orgName.trim().length < 2) err.orgName = "Enter a valid organization name";
    if (!values.supportEmail || !/^\S+@\S+\.\S+$/.test(values.supportEmail)) err.supportEmail = "Enter a valid email";
    if (!values.supportPhone || !/^[0-9+\-()\s]{7,20}$/.test(values.supportPhone)) err.supportPhone = "Enter a valid phone";
    return err;
  }

  function handleChange(field, value) {
    setForm(f => ({ ...f, [field]: value }));
    setErrors(e => ({ ...e, [field]: undefined }));
    setSaved(false);
  }

  function togglePayment(key) {
    setForm(f => ({ ...f, paymentOptions: { ...f.paymentOptions, [key]: !f.paymentOptions[key] } }));
    setSaved(false);
  }

  function toggleNotif(key) {
    setForm(f => ({ ...f, notifications: { ...f.notifications, [key]: !f.notifications[key] } }));
    setSaved(false);
  }

  function handleSave() {
    const err = validate(form);
    if (Object.keys(err).length) {
      setErrors(err);
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    // Demo: pretend to save to server (replace with fetch/axios)
    console.info("Saving settings:", form);
    setSaved(true);

    // small success flash
    setTimeout(() => setSaved(false), 3000);
  }

  function handleReset() {
    setForm(initialSettings);
    setErrors({});
    setSaved(false);
  }

  // simulate a "test refund" action to show interactivity
  function handleTestRefund() {
    // In real app: call /admin/test-refund or similar
    alert("Test refund executed (demo). Check logs or transactions page.");
  }

  return (
    <Box sx={{ p: { xs: 2, md: 4 }, maxWidth: 1100, mx: "auto" }}>
      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", mb: 3 }}>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 800 }}>Admin Settings</Typography>
          <Typography variant="body2" color="text.secondary">Configure organization, payments, notifications and runtime flags.</Typography>
        </Box>

        <Stack direction="row" spacing={1}>
          <Tooltip title="Reset to defaults">
            <Button variant="outlined" startIcon={<RestartAltIcon />} onClick={handleReset}>Reset</Button>
          </Tooltip>
          <Tooltip title="Save changes">
            <Button variant="contained" startIcon={<SaveIcon />} onClick={handleSave}>{saved ? "Saved" : "Save"}</Button>
          </Tooltip>
        </Stack>
      </Box>

      {/* top summary / quick toggles */}
      <Grid container spacing={2} mb={2}>
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 2, display: "flex", gap: 2, alignItems: "center" }}>
            <Avatar sx={{ bgcolor: "#2563eb" }}><SettingsApplicationsIcon /></Avatar>
            <Box>
              <Typography variant="subtitle2" color="text.secondary">Organization</Typography>
              <Typography sx={{ fontWeight: 700, fontSize: 18 }}>{form.orgName}</Typography>
              <Typography variant="caption" color="text.secondary">{form.supportEmail} • {form.supportPhone}</Typography>
            </Box>
          </Paper>
        </Grid>

        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 2, display: "flex", alignItems: "center", justifyContent: "space-between", gap: 2 }}>
            <Box>
              <Typography variant="subtitle2" color="text.secondary">Runtime</Typography>
              <Stack direction="row" spacing={1} alignItems="center">
                <Chip label={form.maintenance ? "Maintenance: ON" : "Maintenance: OFF"} color={form.maintenance ? "warning" : "success"} />
                <Chip label={`Theme: ${form.defaultTheme}`} icon={<PaletteIcon />} />
              </Stack>
            </Box>

            <Stack direction="row" spacing={1} alignItems="center">
              <FormControlLabel
                control={<Switch checked={form.maintenance} onChange={() => handleChange("maintenance", !form.maintenance)} />}
                label="Maintenance"
              />

              <FormControl size="small" sx={{ minWidth: 160 }}>
                <InputLabel>Theme</InputLabel>
                <Select
                  label="Theme"
                  value={form.defaultTheme}
                  onChange={(e) => handleChange("defaultTheme", e.target.value)}
                >
                  <MenuItem value="light">Light</MenuItem>
                  <MenuItem value="dark">Dark</MenuItem>
                </Select>
              </FormControl>
            </Stack>
          </Paper>
        </Grid>
      </Grid>

      <Grid container spacing={2}>
        {/* left: org & contact */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 2, mb: 2 }}>
            <Typography variant="h6" sx={{ mb: 1 }}>Organization & Support</Typography>

            <TextField
              label="Organization name"
              fullWidth
              margin="normal"
              value={form.orgName}
              onChange={(e) => handleChange("orgName", e.target.value)}
              error={!!errors.orgName}
              helperText={errors.orgName}
            />

            <TextField
              label="Support email"
              fullWidth
              margin="normal"
              value={form.supportEmail}
              onChange={(e) => handleChange("supportEmail", e.target.value)}
              error={!!errors.supportEmail}
              helperText={errors.supportEmail}
            />

            <TextField
              label="Support phone"
              fullWidth
              margin="normal"
              value={form.supportPhone}
              onChange={(e) => handleChange("supportPhone", e.target.value)}
              error={!!errors.supportPhone}
              helperText={errors.supportPhone}
            />

            <Box sx={{ mt: 1, display: "flex", gap: 1 }}>
              <Button startIcon={<SupportAgentIcon />} variant="outlined" onClick={() => alert("Open support config (demo)")}>Support settings</Button>
              <Button startIcon={<ReplayIcon />} variant="outlined" onClick={() => alert("Rotate API keys (demo)")}>Rotate API keys</Button>
            </Box>
          </Paper>

          <Paper sx={{ p: 2 }}>
            <Typography variant="h6" sx={{ mb: 1 }}>Payment & Refund</Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>Toggle payment methods available to marketplace users.</Typography>

            <Stack direction="row" spacing={2} sx={{ mb: 1 }}>
              <FormControlLabel
                control={<Switch checked={form.paymentOptions.upi} onChange={() => togglePayment("upi")} />}
                label="UPI"
              />
              <FormControlLabel
                control={<Switch checked={form.paymentOptions.card} onChange={() => togglePayment("card")} />}
                label="Card"
              />
              <FormControlLabel
                control={<Switch checked={form.paymentOptions.wallet} onChange={() => togglePayment("wallet")} />}
                label="Wallet"
              />
            </Stack>

            <Divider sx={{ my: 1 }} />
            <Typography variant="subtitle2" sx={{ mb: 1 }}>Refund policy</Typography>
            <FormControl size="small" fullWidth sx={{ mb: 1 }}>
              <Select value={form.refundPolicy} onChange={(e) => handleChange("refundPolicy", e.target.value)}>
                <MenuItem value="standard">Standard (3-5 business days)</MenuItem>
                <MenuItem value="instant">Instant (wallet, charges apply)</MenuItem>
              </Select>
            </FormControl>

            <Box sx={{ display: "flex", gap: 1 }}>
              <Button variant="contained" startIcon={<PaymentIcon />} onClick={() => alert("Open payment provider settings (demo)")}>Providers</Button>
              <Button variant="outlined" startIcon={<ReplayIcon />} onClick={handleTestRefund}>Test refund</Button>
            </Box>
          </Paper>
        </Grid>

        {/* right: notifications / misc */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 2, mb: 2 }}>
            <Typography variant="h6" sx={{ mb: 1 }}>Notifications</Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>Control site-wide notification channels.</Typography>

            <Stack direction="column" spacing={1} sx={{ mb: 2 }}>
              <FormControlLabel
                control={<Switch checked={form.notifications.email} onChange={() => toggleNotif("email")} />}
                label={<><NotificationsActiveIcon sx={{ mr: 1 }} /> Email</>}
              />
              <FormControlLabel
                control={<Switch checked={form.notifications.sms} onChange={() => toggleNotif("sms")} />}
                label={<><NotificationsActiveIcon sx={{ mr: 1 }} /> SMS</>}
              />
              <FormControlLabel
                control={<Switch checked={form.notifications.push} onChange={() => toggleNotif("push")} />}
                label={<><NotificationsActiveIcon sx={{ mr: 1 }} /> Push</>}
              />
            </Stack>

            <Divider sx={{ my: 1 }} />
            <Typography variant="subtitle2" sx={{ mb: 1 }}>Notification templates</Typography>
            <TextField
              label="Order confirmation subject (preview)"
              fullWidth
              size="small"
              placeholder="Your order {{orderId}} is confirmed"
              value={`Your order is confirmed — ${form.orgName}`}
              InputProps={{ readOnly: true }}
            />
          </Paper>

          <Paper sx={{ p: 2 }}>
            <Typography variant="h6" sx={{ mb: 1 }}>Advanced</Typography>

            <FormControlLabel
              sx={{ display: "block", mb: 1 }}
              control={<Switch checked={form.maintenance} onChange={() => handleChange("maintenance", !form.maintenance)} />}
              label="Maintenance mode"
            />

            <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
              Dark/light theme selection and runtime toggles.
            </Typography>

            <Box sx={{ display: "flex", gap: 1, alignItems: "center", mt: 1 }}>
              <FormControl size="small" sx={{ minWidth: 160 }}>
                <InputLabel>Runtime theme</InputLabel>
                <Select label="Runtime theme" value={form.defaultTheme} onChange={(e) => handleChange("defaultTheme", e.target.value)}>
                  <MenuItem value="light">Light</MenuItem>
                  <MenuItem value="dark">Dark</MenuItem>
                </Select>
              </FormControl>

              <Button variant="outlined" onClick={() => alert("Reload UI theme (demo)")}>Apply</Button>
            </Box>
          </Paper>
        </Grid>
      </Grid>

      <Divider sx={{ my: 2 }} />

      {/* footer actions */}
      <Box sx={{ display: "flex", justifyContent: "flex-end", gap: 1 }}>
        <Button startIcon={<RestartAltIcon />} onClick={handleReset} variant="outlined">Reset</Button>
        <Button startIcon={<SaveIcon />} onClick={handleSave} variant="contained">Save changes</Button>
      </Box>
    </Box>
  );
}