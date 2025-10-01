// src/pages/parts/SettingsPanel.jsx
import React, { useEffect, useState, useRef } from "react";
import {
  Box,
  Paper,
  Typography,
  Grid,
  TextField,
  Button,
  Avatar,
  IconButton,
  Divider,
  FormControlLabel,
  Switch,
  Select,
  MenuItem,
  InputLabel,
  FormControl,
  Slider,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Tooltip
} from "@mui/material";
import { FiUpload, FiTrash2, FiDownload, FiUser, FiCpu, FiBell, FiSettings } from "react-icons/fi";

const LS_KEY = "farmchainx_settings_v1";

const DEFAULTS = {
  profile: { name: "Farmer", email: "farmer@example.com", avatar: "" },
  notifications: { email: true, push: true, sms: false },
  preferences: { units: "metric", defaultCity: "Amalapuram", language: "en" },
  farmDefaults: { defaultCropType: "Rice", defaultArea: "2.5", autoGenerateQR: true },
  alerts: { heavyRainThreshold: 60 }, // percent
  devices: [
    // example device
    { id: "device-1", name: "Soil Sensor 01", type: "Soil Probe", connected: true }
  ]
};

function loadSettings() {
  try {
    const raw = localStorage.getItem(LS_KEY);
    if (raw) return JSON.parse(raw);
  } catch (e) { /* ignore */ }
  return DEFAULTS;
}

function saveSettings(obj) {
  localStorage.setItem(LS_KEY, JSON.stringify(obj));
}

export default function SettingsPanel() {
  const [settings, setSettings] = useState(loadSettings());
  const [dirty, setDirty] = useState(false);
  const [openDelete, setOpenDelete] = useState(false);
  const [openImport, setOpenImport] = useState(false);
  const fileRef = useRef(null);

  useEffect(() => {
    // keep local copy when settings change (we save on Save button)
    setDirty(true);
  }, [settings]);

  // Profile avatar upload
  function handleAvatarChange(e) {
    const f = e.target.files?.[0];
    if (!f) return;
    const reader = new FileReader();
    reader.onload = () => {
      setSettings(s => ({ ...s, profile: { ...s.profile, avatar: reader.result } }));
    };
    reader.readAsDataURL(f);
  }

  // Export settings JSON
  function handleExport() {
    const blob = new Blob([JSON.stringify(settings, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "farmchainx-settings.json";
    a.click();
    URL.revokeObjectURL(url);
  }

  // Import settings
  function handleFileImport(e) {
    const f = e.target.files?.[0];
    if (!f) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(reader.result);
        setSettings(parsed);
        setOpenImport(false);
      } catch (err) {
        alert("Invalid JSON file");
      }
    };
    reader.readAsText(f);
  }

  // Save & persist
  function handleSave() {
    saveSettings(settings);
    setDirty(false);
    alert("Settings saved");
  }

  // Reset to defaults
  function handleReset() {
    if (!confirm("Reset all settings to defaults?")) return;
    setSettings(DEFAULTS);
    saveSettings(DEFAULTS);
    setDirty(false);
  }

  // Simulate delete account
  function handleDeleteAccount() {
    // For demo: clear data (localStorage keys) - we'll only clear settings key
    localStorage.removeItem(LS_KEY);
    // also optionally clear crops? but we won't in this demo
    setOpenDelete(false);
    alert("Account data cleared (demo). You would be logged out in a real app.");
    setSettings(DEFAULTS);
    setDirty(false);
  }

  // Device actions
  function handleAddDevice() {
    const id = `device-${Date.now()}`;
    const name = `Device ${settings.devices.length + 1}`;
    setSettings(s => ({ ...s, devices: [...s.devices, { id, name, type: "Unknown", connected: false }] }));
  }
  function handleRemoveDevice(id) {
    if (!confirm("Remove device?")) return;
    setSettings(s => ({ ...s, devices: s.devices.filter(d => d.id !== id) }));
  }
  function toggleDevice(id) {
    setSettings(s => ({ ...s, devices: s.devices.map(d => d.id === id ? { ...d, connected: !d.connected } : d) }));
  }

  return (
    <Box className="p-6">
      <Typography variant="h4" sx={{ fontWeight: 800 }}>Settings</Typography>
      <Typography variant="body2" sx={{ color: "text.secondary", mb: 3 }}>Manage application & farm preferences</Typography>

      <Grid container spacing={3}>
        {/* Left column: Profile & Account */}
        <Grid item xs={12} md={4}>
          <Paper sx={{ p: 3, mb: 3 }}>
            <Box sx={{ display: "flex", gap: 2, alignItems: "center" }}>
              <Avatar src={settings.profile.avatar || ""} sx={{ width: 72, height: 72, bgcolor: "#d1fae5" }}>
                {!settings.profile.avatar && <FiUser size={28} />}
              </Avatar>

              <Box>
                <Typography variant="h6" sx={{ fontWeight: 700 }}>{settings.profile.name || "Farmer"}</Typography>
                <Typography variant="body2" sx={{ color: "text.secondary" }}>{settings.profile.email}</Typography>
                <Box sx={{ mt: 1, display: "flex", gap: 1 }}>
                  <label style={{ display: "inline-block" }}>
                    <input type="file" accept="image/*" onChange={handleAvatarChange} style={{ display: "none" }} />
                    <Button variant="outlined" startIcon={<FiUpload />}>Upload</Button>
                  </label>
                  <Button variant="outlined" color="error" onClick={() => setSettings(s => ({ ...s, profile: { ...s.profile, avatar: "" } }))}><FiTrash2 /></Button>
                </Box>
              </Box>
            </Box>

            <Divider sx={{ my: 2 }} />

            <TextField
              fullWidth
              label="Name"
              value={settings.profile.name}
              onChange={(e) => setSettings(s => ({ ...s, profile: { ...s.profile, name: e.target.value } }))}
              sx={{ mb: 2 }}
            />
            <TextField
              fullWidth
              label="Email"
              value={settings.profile.email}
              onChange={(e) => setSettings(s => ({ ...s, profile: { ...s.profile, email: e.target.value } }))}
            />

            <Divider sx={{ my: 2 }} />

            <Typography variant="subtitle2" sx={{ mb: 1 }}>Account</Typography>
            <Button variant="contained" color="primary" sx={{ mr: 1 }} onClick={() => alert("Change password flow (demo)")} >Change password</Button>
            <Button variant="outlined" color="error" onClick={() => setOpenDelete(true)}>Delete account</Button>
          </Paper>

          <Paper sx={{ p: 3 }}>
            <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 1 }}>Connected Devices</Typography>
            <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
              {settings.devices.map(dev => (
                <Paper key={dev.id} sx={{ p: 1, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <Box>
                    <Typography variant="body2" sx={{ fontWeight: 700 }}>{dev.name}</Typography>
                    <Typography variant="caption" sx={{ color: "text.secondary" }}>{dev.type}</Typography>
                  </Box>
                  <Box sx={{ display: "flex", gap: 1 }}>
                    <Button size="small" variant={dev.connected ? "contained" : "outlined"} onClick={() => toggleDevice(dev.id)}>{dev.connected ? "Connected" : "Connect"}</Button>
                    <IconButton color="error" onClick={() => handleRemoveDevice(dev.id)}><FiTrash2 /></IconButton>
                  </Box>
                </Paper>
              ))}

              <Button variant="outlined" startIcon={<FiCpu />} onClick={handleAddDevice}>Add device</Button>
            </Box>
          </Paper>
        </Grid>

        {/* Right column: Preferences & Alerts */}
        <Grid item xs={12} md={8}>
          <Paper sx={{ p: 3, mb: 3 }}>
            <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 2 }}>
              <Typography variant="h6" sx={{ fontWeight: 700 }}>Preferences</Typography>
              <Box sx={{ display: "flex", gap: 1 }}>
                <Button variant="outlined" startIcon={<FiDownload />} onClick={() => { fileRef.current?.click(); setOpenImport(true); }}>Import</Button>
                <input type="file" accept="application/json" onChange={handleFileImport} ref={fileRef} style={{ display: "none" }} />
                <Button variant="contained" startIcon={<FiDownload />} onClick={handleExport}>Export</Button>
              </Box>
            </Box>

            <Grid container spacing={2}>
              <Grid item xs={12} md={6}>
                <FormControl fullWidth>
                  <InputLabel id="units-label">Units</InputLabel>
                  <Select
                    labelId="units-label"
                    label="Units"
                    value={settings.preferences.units}
                    onChange={(e) => setSettings(s => ({ ...s, preferences: { ...s.preferences, units: e.target.value } }))}
                  >
                    <MenuItem value="metric">Metric (°C, m/s)</MenuItem>
                    <MenuItem value="imperial">Imperial (°F, mph)</MenuItem>
                  </Select>
                </FormControl>
              </Grid>

              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Default city (used by Weather)"
                  value={settings.preferences.defaultCity}
                  onChange={(e) => setSettings(s => ({ ...s, preferences: { ...s.preferences, defaultCity: e.target.value } }))}
                />
              </Grid>

              <Grid item xs={12} md={6}>
                <FormControl fullWidth>
                  <InputLabel id="lang-label">Language</InputLabel>
                  <Select
                    labelId="lang-label"
                    label="Language"
                    value={settings.preferences.language}
                    onChange={(e) => setSettings(s => ({ ...s, preferences: { ...s.preferences, language: e.target.value } }))}
                  >
                    <MenuItem value="en">English</MenuItem>
                    <MenuItem value="te">Telugu</MenuItem>
                    <MenuItem value="hi">Hindi</MenuItem>
                    <MenuItem value="es">Spanish</MenuItem>
                  </Select>
                </FormControl>
              </Grid>

              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Default crop type"
                  value={settings.farmDefaults.defaultCropType}
                  onChange={(e) => setSettings(s => ({ ...s, farmDefaults: { ...s.farmDefaults, defaultCropType: e.target.value } }))}
                />
              </Grid>

              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Default area (acres)"
                  value={settings.farmDefaults.defaultArea}
                  onChange={(e) => setSettings(s => ({ ...s, farmDefaults: { ...s.farmDefaults, defaultArea: e.target.value } }))}
                />
              </Grid>

              <Grid item xs={12} md={6} sx={{ display: "flex", alignItems: "center" }}>
                <FormControlLabel
                  control={
                    <Switch
                      checked={settings.farmDefaults.autoGenerateQR}
                      onChange={(e) => setSettings(s => ({ ...s, farmDefaults: { ...s.farmDefaults, autoGenerateQR: e.target.checked } }))}
                    />
                  }
                  label="Auto-generate QR for new crops"
                />
              </Grid>
            </Grid>
          </Paper>

          <Paper sx={{ p: 3, mb: 3 }}>
            <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <Typography variant="h6" sx={{ fontWeight: 700 }}>Notifications & Alerts</Typography>
              <Tooltip title="Choose how you want to be notified">
                <FiBell />
              </Tooltip>
            </Box>

            <Box sx={{ display: "flex", gap: 2, mt: 2, mb: 2 }}>
              <FormControlLabel
                control={<Switch checked={settings.notifications.email} onChange={(e) => setSettings(s => ({ ...s, notifications: { ...s.notifications, email: e.target.checked } }))} />}
                label="Email"
              />
              <FormControlLabel
                control={<Switch checked={settings.notifications.push} onChange={(e) => setSettings(s => ({ ...s, notifications: { ...s.notifications, push: e.target.checked } }))} />}
                label="Push"
              />
              <FormControlLabel
                control={<Switch checked={settings.notifications.sms} onChange={(e) => setSettings(s => ({ ...s, notifications: { ...s.notifications, sms: e.target.checked } }))} />}
                label="SMS"
              />
            </Box>

            <Divider sx={{ my: 2 }} />

            <Typography variant="subtitle2" sx={{ mb: 1 }}>Heavy rain alert threshold</Typography>
            <Typography variant="caption" sx={{ color: "text.secondary", display: "block", mb: 1 }}>
              When daily precipitation chance exceeds this percent, highlight as heavy rain.
            </Typography>

            <Box sx={{ width: 320, mb: 1 }}>
              <Slider
                min={0}
                max={100}
                value={settings.alerts.heavyRainThreshold}
                onChange={(e, v) => setSettings(s => ({ ...s, alerts: { ...s.alerts, heavyRainThreshold: v } }))}
                valueLabelDisplay="auto"
              />
            </Box>
            <Typography variant="body2">Current threshold: <strong>{settings.alerts.heavyRainThreshold}%</strong></Typography>
          </Paper>

          <Box sx={{ display: "flex", gap: 2 }}>
            <Button variant="outlined" color="inherit" onClick={() => { setSettings(loadSettings()); setDirty(false); }}>Reload saved</Button>
            <Button variant="outlined" color="error" onClick={handleReset}>Reset to defaults</Button>
            <Box sx={{ flex: 1 }} />
            <Button variant="outlined" onClick={() => { alert("Cancelled"); setDirty(false); }}>Cancel</Button>
            <Button variant="contained" onClick={handleSave} disabled={!dirty}>Save</Button>
          </Box>
        </Grid>
      </Grid>

      {/* Delete confirmation dialog */}
      <Dialog open={openDelete} onClose={() => setOpenDelete(false)}>
        <DialogTitle>Delete account</DialogTitle>
        <DialogContent>
          <Typography variant="body2">This will clear account demo data from this browser (local). In a real app this would delete your account and data from the server. Proceed?</Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenDelete(false)}>Cancel</Button>
          <Button color="error" onClick={handleDeleteAccount}>Delete</Button>
        </DialogActions>
      </Dialog>

      {/* Import dialog (simple) */}
      <Dialog open={openImport} onClose={() => setOpenImport(false)}>
        <DialogTitle>Import settings</DialogTitle>
        <DialogContent>
          <Typography variant="body2" sx={{ mb: 2 }}>Choose a JSON settings file exported earlier. Import will overwrite current settings.</Typography>
          <input type="file" accept="application/json" onChange={handleFileImport} />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenImport(false)}>Close</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}