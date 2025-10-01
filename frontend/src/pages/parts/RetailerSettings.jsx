// src/pages/parts/RetailerSettings.jsx
import React, { useEffect, useState } from "react";
import {
  Box,
  Grid,
  Paper,
  Typography,
  Avatar,
  TextField,
  Button,
  Divider,
  Switch,
  FormControlLabel,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
  List,
  ListItem,
  ListItemText,
  IconButton,
  Tooltip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Snackbar,
  Alert,
  Stack,
} from "@mui/material";
import AccountCircleIcon from "@mui/icons-material/AccountCircle";
import SaveIcon from "@mui/icons-material/Save";
import CloudSyncIcon from "@mui/icons-material/CloudSync";
import KeyIcon from "@mui/icons-material/Key";
import PaymentIcon from "@mui/icons-material/Payment";
import NotificationsActiveIcon from "@mui/icons-material/NotificationsActive";
import SettingsSuggestIcon from "@mui/icons-material/SettingsSuggest";
import DeleteIcon from "@mui/icons-material/Delete";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";

// simple helper
const genApiKey = () =>
  Math.random().toString(36).slice(2, 10).toUpperCase() + "-" + Math.random().toString(36).slice(2, 8).toUpperCase();

export default function RetailerSettings() {
  // profile
  const [profile, setProfile] = useState({
    storeName: "RetailerX",
    owner: "Raju",
    phone: "9876543210",
    city: "Amalapuram",
    timezone: "Asia/Kolkata",
  });

  // prefs
  const [prefs, setPrefs] = useState({
    notifications: true,
    lowStockThreshold: 50,
    autoReorder: false,
    currency: "INR",
  });

  const [payments, setPayments] = useState([
    { id: "pm_1", type: "UPI", details: "raju@upi", active: true },
    { id: "pm_2", type: "NetBanking", details: "State Bank", active: false },
  ]);

  const [apiKey, setApiKey] = useState(localStorage.getItem("retailer_api_key") || "");
  const [apiDialogOpen, setApiDialogOpen] = useState(false);
  const [connected, setConnected] = useState(true);
  const [snack, setSnack] = useState({ open: false, severity: "success", message: "" });

  useEffect(() => {
    const ping = setInterval(() => {
      if (Math.random() > 0.95) setConnected(false);
      else if (Math.random() > 0.6) setConnected(true);
    }, 8000);
    return () => clearInterval(ping);
  }, []);

  const handleSaveAll = () => {
    localStorage.setItem("retailer_profile", JSON.stringify(profile));
    localStorage.setItem("retailer_prefs", JSON.stringify(prefs));
    setSnack({ open: true, severity: "success", message: "Settings saved." });
  };

  const handleCreateApiKey = () => {
    const newKey = genApiKey();
    setApiKey(newKey);
    localStorage.setItem("retailer_api_key", newKey);
    setSnack({ open: true, severity: "success", message: "API key created." });
  };
  const handleRevokeApiKey = () => {
    setApiKey("");
    localStorage.removeItem("retailer_api_key");
    setSnack({ open: true, severity: "info", message: "API key revoked." });
  };

  const addPaymentMethod = () => {
    const id = `pm_${Math.floor(Math.random() * 9999)}`;
    setPayments((p) => [...p, { id, type: "UPI", details: "new@upi", active: false }]);
  };
  const removePayment = (id) => setPayments((p) => p.filter((x) => x.id !== id));
  const togglePaymentActive = (id) => setPayments((p) => p.map((x) => (x.id === id ? { ...x, active: !x.active } : x)));

  const handleQuickReorder = () =>
    setSnack({ open: true, severity: "info", message: "Quick reorder requested. Check Orders." });

  const copyApiKey = async () => {
    if (!apiKey) return setSnack({ open: true, severity: "warning", message: "No API key to copy." });
    await navigator.clipboard.writeText(apiKey);
    setSnack({ open: true, severity: "success", message: "API key copied to clipboard." });
  };

  return (
    <Box sx={{ p: { xs: 2, md: 4 }, maxWidth: 1100, mx: "auto" }}>
      {/* Header */}
      <Box sx={{ display: "flex", justifyContent: "space-between", mb: 3, alignItems: "center" }}>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 800 }}>
            Settings
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Profile, preferences, API access and quick actions for your retail account.
          </Typography>
        </Box>

        <Box sx={{ display: "flex", gap: 1, alignItems: "center" }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <CloudSyncIcon color={connected ? "success" : "disabled"} />
            <Typography variant="body2" color={connected ? "success.main" : "text.secondary"}>
              {connected ? "Connected (live)" : "Disconnected — reconnecting..."}
            </Typography>
          </Box>

          <Button variant="contained" startIcon={<SaveIcon />} onClick={handleSaveAll}>
            Save changes
          </Button>
        </Box>
      </Box>

      <Grid container spacing={2}>
        {/* Left */}
        <Grid item xs={12} md={7}>
          <Paper sx={{ p: 2, mb: 2 }}>
            <Box sx={{ display: "flex", gap: 2, alignItems: "center", mb: 1 }}>
              <Avatar sx={{ bgcolor: "#2563eb", width: 64, height: 64 }}>
                <AccountCircleIcon sx={{ fontSize: 36 }} />
              </Avatar>
              <Box>
                <Typography variant="h6" sx={{ fontWeight: 700 }}>
                  {profile.storeName}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Owner: {profile.owner}
                </Typography>
              </Box>
            </Box>

            <Divider sx={{ my: 1 }} />

            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <TextField label="Store name" fullWidth size="small" value={profile.storeName} onChange={(e) => setProfile((p) => ({ ...p, storeName: e.target.value }))} />
              </Grid>

              <Grid item xs={12} sm={6}>
                <TextField label="Owner" fullWidth size="small" value={profile.owner} onChange={(e) => setProfile((p) => ({ ...p, owner: e.target.value }))} />
              </Grid>

              <Grid item xs={12} sm={6}>
                <TextField label="Phone" fullWidth size="small" value={profile.phone} onChange={(e) => setProfile((p) => ({ ...p, phone: e.target.value }))} />
              </Grid>

              <Grid item xs={12} sm={6}>
                <TextField label="City" fullWidth size="small" value={profile.city} onChange={(e) => setProfile((p) => ({ ...p, city: e.target.value }))} />
              </Grid>

              <Grid item xs={12} sm={6}>
                <FormControl fullWidth size="small">
                  <InputLabel>Timezone</InputLabel>
                  <Select value={profile.timezone} label="Timezone" onChange={(e) => setProfile((p) => ({ ...p, timezone: e.target.value }))}>
                    <MenuItem value="Asia/Kolkata">Asia/Kolkata</MenuItem>
                    <MenuItem value="Asia/Kathmandu">Asia/Kathmandu</MenuItem>
                    <MenuItem value="UTC">UTC</MenuItem>
                  </Select>
                </FormControl>
              </Grid>

              <Grid item xs={12} sm={6} sx={{ display: "flex", alignItems: "center" }}>
                <Button variant="outlined" startIcon={<KeyIcon />} onClick={() => setApiDialogOpen(true)}>
                  Manage API key
                </Button>
                <Box sx={{ ml: 1 }}>
                  <Tooltip title="Create quick reorder">
                    <Button variant="contained" onClick={handleQuickReorder}>
                      Quick reorder
                    </Button>
                  </Tooltip>
                </Box>
              </Grid>
            </Grid>
          </Paper>

          <Paper sx={{ p: 2 }}>
            <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 1 }}>
              <Box sx={{ display: "flex", gap: 1, alignItems: "center" }}>
                <NotificationsActiveIcon />
                <Typography variant="h6">Notifications & preferences</Typography>
              </Box>
            </Box>

            <Divider sx={{ mb: 1 }} />

            <FormControlLabel control={<Switch checked={prefs.notifications} onChange={(e) => setPrefs((s) => ({ ...s, notifications: e.target.checked }))} />} label="Enable notifications (email & in-app)" />

            <Box sx={{ display: "flex", gap: 2, mt: 2 }}>
              <TextField label="Low stock threshold (units)" size="small" type="number" value={prefs.lowStockThreshold} onChange={(e) => setPrefs((s) => ({ ...s, lowStockThreshold: Number(e.target.value) }))} />

              <FormControlLabel control={<Switch checked={prefs.autoReorder} onChange={(e) => setPrefs((s) => ({ ...s, autoReorder: e.target.checked }))} />} label="Enable auto-reorder" />

              <FormControl size="small" sx={{ minWidth: 120 }}>
                <InputLabel>Currency</InputLabel>
                <Select value={prefs.currency} label="Currency" onChange={(e) => setPrefs((s) => ({ ...s, currency: e.target.value }))}>
                  <MenuItem value="INR">INR</MenuItem>
                  <MenuItem value="USD">USD</MenuItem>
                </Select>
              </FormControl>
            </Box>

            <Box sx={{ mt: 2 }}>
              <Typography variant="body2" color="text.secondary">
                Tip: When auto-reorder is enabled the system will attempt to place replenishment orders automatically when stock &lt; low threshold.
              </Typography>
            </Box>
          </Paper>
        </Grid>

        {/* Right */}
        <Grid item xs={12} md={5}>
          <Paper sx={{ p: 2, mb: 2 }}>
            <Box sx={{ display: "flex", justifyContent: "space-between", mb: 1 }}>
              <Typography variant="h6">API Access</Typography>
              <Typography variant="caption" color="text.secondary">
                For integrations
              </Typography>
            </Box>

            <Divider sx={{ mb: 1 }} />

            <Stack spacing={1}>
              <Typography variant="body2" color="text.secondary">
                Use the API key to connect third-party systems (orders, inventory sync).
              </Typography>
              <Box sx={{ display: "flex", gap: 1, alignItems: "center" }}>
                <TextField size="small" fullWidth value={apiKey || "No API key created"} InputProps={{ readOnly: true }} />
                <Tooltip title="Copy key">
                  <IconButton onClick={copyApiKey} size="small">
                    <ContentCopyIcon />
                  </IconButton>
                </Tooltip>
                <Tooltip title="Create new key">
                  <Button size="small" variant="contained" onClick={handleCreateApiKey} startIcon={<KeyIcon />}>
                    Create
                  </Button>
                </Tooltip>
                <Tooltip title="Revoke">
                  <IconButton color="error" onClick={handleRevokeApiKey}>
                    <DeleteIcon />
                  </IconButton>
                </Tooltip>
              </Box>
            </Stack>
          </Paper>

          <Paper sx={{ p: 2, mb: 2 }}>
            <Box sx={{ display: "flex", justifyContent: "space-between", mb: 1 }}>
              <Typography variant="h6">Payment methods</Typography>
              <Button size="small" onClick={addPaymentMethod} startIcon={<PaymentIcon />}>
                Add
              </Button>
            </Box>

            <Divider sx={{ mb: 1 }} />

            <List dense>
              {payments.map((pm) => (
                <ListItem key={pm.id} secondaryAction={
                  <Box>
                    <Button size="small" onClick={() => togglePaymentActive(pm.id)} sx={{ mr: 1 }}>
                      {pm.active ? "Active" : "Activate"}
                    </Button>
                    <IconButton edge="end" onClick={() => removePayment(pm.id)}>
                      <DeleteIcon />
                    </IconButton>
                  </Box>
                }>
                  <ListItemText primary={`${pm.type} — ${pm.details}`} />
                </ListItem>
              ))}
            </List>
          </Paper>

          <Paper sx={{ p: 2 }}>
            <Typography variant="h6" mb={1}>
              <SettingsSuggestIcon sx={{ mr: 1 }} />
              Quick actions
            </Typography>
            <Divider sx={{ mb: 1 }} />
            <Stack spacing={1}>
              <Button variant="outlined" onClick={() => setSnack({ open: true, severity: "info", message: "Inventory sync requested." })}>
                Sync inventory now
              </Button>
              <Button variant="outlined" onClick={() => setSnack({ open: true, severity: "info", message: "Price update pushed to POS." })}>
                Push price updates
              </Button>
              <Button variant="contained" onClick={handleQuickReorder}>
                Place quick reorder
              </Button>
            </Stack>
          </Paper>
        </Grid>
      </Grid>

      <Dialog open={apiDialogOpen} onClose={() => setApiDialogOpen(false)}>
        <DialogTitle>API key & usage</DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="text.secondary" mb={1}>
            An API key allows programmatic access to your inventory and orders. Keep it secret. Regenerate if compromised.
          </Typography>

          <Box sx={{ mt: 1, display: "flex", gap: 1 }}>
            <TextField fullWidth label="API key" value={apiKey || ""} InputProps={{ readOnly: true }} />
            <Button onClick={copyApiKey}>Copy</Button>
          </Box>
        </DialogContent>

        <DialogActions>
          <Button onClick={() => setApiDialogOpen(false)}>Close</Button>
        </DialogActions>
      </Dialog>

      <Snackbar open={snack.open} autoHideDuration={2500} onClose={() => setSnack((s) => ({ ...s, open: false }))}>
        <Alert onClose={() => setSnack((s) => ({ ...s, open: false }))} severity={snack.severity} sx={{ width: "100%" }}>
          {snack.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}