// src/pages/parts/ConsumerComplaints.jsx
import React, { useEffect, useState, useRef } from "react";
import {
  Box,
  Paper,
  Typography,
  TextField,
  MenuItem,
  Select,
  InputLabel,
  FormControl,
  Button,
  Grid,
  Avatar,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  IconButton,
  Chip,
  Divider,
  Snackbar,
  Alert,
  Tooltip,
  Stack,
} from "@mui/material";
import UploadIcon from "@mui/icons-material/Upload";
import DeleteIcon from "@mui/icons-material/Delete";
import FileOpenIcon from "@mui/icons-material/FileOpen";
import ReportProblemIcon from "@mui/icons-material/ReportProblem";
import DoneAllIcon from "@mui/icons-material/DoneAll";
import CancelIcon from "@mui/icons-material/Cancel";
import SaveAltIcon from "@mui/icons-material/SaveAlt";

/*
  ConsumerComplaints.jsx
  - Demo-only UI that persists complaints to localStorage.
  - Paste into src/pages/parts and route '/consumer/complaints'
*/

const STORAGE_KEY = "fcx_consumer_complaints_v1";

// utils
function uid() {
  return `C-${Date.now().toString(36)}-${Math.floor(Math.random() * 9000 + 1000)}`;
}

function exportCSV(rows) {
  if (!rows || rows.length === 0) {
    alert("No complaints to export.");
    return;
  }
  const header = ["id", "title", "category", "priority", "status", "createdAt", "notes"];
  const csvRows = rows.map(r =>
    header.map(h => `"${(r[h] ?? "").toString().replace(/"/g, '""')}"`).join(",")
  );
  const csv = [header.join(","), ...csvRows].join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "consumer_complaints.csv";
  a.click();
  URL.revokeObjectURL(url);
}

export default function ConsumerComplaints() {
  // form
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Order");
  const [priority, setPriority] = useState("Medium");
  const [notes, setNotes] = useState("");
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);

  // complaints list
  const [complaints, setComplaints] = useState([]);
  const [filterStatus, setFilterStatus] = useState("All");

  // snackbar
  const [snack, setSnack] = useState({ open: false, severity: "success", message: "" });

  const fileInputRef = useRef();

  useEffect(() => {
    // load from localStorage
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setComplaints(JSON.parse(raw));
    } catch (e) {
      console.error("Failed to load complaints:", e);
    }
  }, []);

  useEffect(() => {
    // persist
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(complaints));
    } catch (e) {
      console.error("Failed to save complaints:", e);
    }
  }, [complaints]);

  // image preview on change
  useEffect(() => {
    if (!imageFile) {
      setImagePreview(null);
      return;
    }
    const url = URL.createObjectURL(imageFile);
    setImagePreview(url);
    return () => URL.revokeObjectURL(url);
  }, [imageFile]);

  const resetForm = () => {
    setTitle("");
    setCategory("Order");
    setPriority("Medium");
    setNotes("");
    setImageFile(null);
    if (fileInputRef.current) fileInputRef.current.value = null;
  };

  const validateAndSubmit = (e) => {
    e.preventDefault();
    if (!title.trim()) {
      setSnack({ open: true, severity: "error", message: "Please provide a short title for the complaint." });
      return;
    }
    const newC = {
      id: uid(),
      title: title.trim(),
      category,
      priority,
      notes: notes.trim(),
      status: "Open",
      createdAt: new Date().toISOString(),
      image: null, // will store base64 small preview for demo
    };

    // if imageFile provided, read as base64 (small) for demo persistence
    if (imageFile) {
      const reader = new FileReader();
      reader.onload = () => {
        newC.image = reader.result;
        setComplaints(prev => [newC, ...prev]);
        setSnack({ open: true, severity: "success", message: "Complaint submitted — admin notified." });
        resetForm();

        // simulate notify admin (replace with real API in prod)
        console.info("Notify admin: new complaint", newC.id, newC.title);
      };
      reader.onerror = () => {
        console.warn("Image read failed, submitting without image.");
        setComplaints(prev => [newC, ...prev]);
        setSnack({ open: true, severity: "success", message: "Complaint submitted (image failed)." });
        resetForm();
      };
      reader.readAsDataURL(imageFile);
    } else {
      setComplaints(prev => [newC, ...prev]);
      setSnack({ open: true, severity: "success", message: "Complaint submitted — admin notified." });
      resetForm();
      console.info("Notify admin: new complaint", newC.id, newC.title);
    }
  };

  const updateStatus = (id, newStatus) => {
    setComplaints(prev => prev.map(c => c.id === id ? { ...c, status: newStatus } : c));
    setSnack({ open: true, severity: "info", message: `Complaint ${newStatus}` });
  };

  const removeComplaint = (id) => {
    if (!window.confirm("Delete this complaint permanently?")) return;
    setComplaints(prev => prev.filter(c => c.id !== id));
    setSnack({ open: true, severity: "warning", message: "Complaint deleted." });
  };

  const filtered = complaints.filter(c => {
    if (filterStatus === "All") return true;
    return c.status === filterStatus;
  });

  const counts = complaints.reduce((acc, c) => {
    acc.total++;
    acc[c.status] = (acc[c.status] || 0) + 1;
    return acc;
  }, { total: 0 });

  return (
    <Box sx={{ p: { xs: 2, md: 4 }, maxWidth: 1100, mx: "auto" }}>
      <Typography variant="h4" sx={{ fontWeight: 800, mb: 1 }}>
        Raise a Complaint
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        Tell us what went wrong — our support team will review and respond. Attach a picture if it helps.
      </Typography>

      <Grid container spacing={2}>
        {/* Left: form */}
        <Grid item xs={12} md={5}>
          <Paper sx={{ p: 2 }}>
            <form onSubmit={validateAndSubmit}>
              <TextField
                label="Short title"
                required
                fullWidth
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                sx={{ mb: 2 }}
                placeholder="e.g. Missing items in order #O1002"
              />

              <Grid container spacing={1} sx={{ mb: 2 }}>
                <Grid item xs={6}>
                  <FormControl fullWidth size="small">
                    <InputLabel>Category</InputLabel>
                    <Select value={category} label="Category" onChange={(e) => setCategory(e.target.value)}>
                      <MenuItem value="Order">Order</MenuItem>
                      <MenuItem value="Product">Product</MenuItem>
                      <MenuItem value="Payment">Payment</MenuItem>
                      <MenuItem value="Delivery">Delivery</MenuItem>
                      <MenuItem value="Other">Other</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>

                <Grid item xs={6}>
                  <FormControl fullWidth size="small">
                    <InputLabel>Priority</InputLabel>
                    <Select value={priority} label="Priority" onChange={(e) => setPriority(e.target.value)}>
                      <MenuItem value="Low">Low</MenuItem>
                      <MenuItem value="Medium">Medium</MenuItem>
                      <MenuItem value="High">High</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
              </Grid>

              <TextField
                label="Describe the issue (details)"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                fullWidth
                multiline
                minRows={4}
                sx={{ mb: 2 }}
                placeholder="Provide context, order id, images or any helpful detail..."
              />

              <Box sx={{ display: "flex", gap: 1, alignItems: "center", mb: 2 }}>
                <input
                  ref={fileInputRef}
                  accept="image/*"
                  style={{ display: "none" }}
                  id="complaint-image"
                  type="file"
                  onChange={(e) => setImageFile(e.target.files?.[0] || null)}
                />
                <label htmlFor="complaint-image">
                  <Button variant="outlined" component="span" startIcon={<UploadIcon />}>
                    Attach image
                  </Button>
                </label>

                {imagePreview && (
                  <Box sx={{ display: "flex", gap: 1, alignItems: "center" }}>
                    <Avatar variant="rounded" src={imagePreview} sx={{ width: 56, height: 56 }} />
                    <Button size="small" color="error" onClick={() => { setImageFile(null); if (fileInputRef.current) fileInputRef.current.value = null; }}>
                      Remove
                    </Button>
                  </Box>
                )}
              </Box>

              <Stack direction="row" spacing={1}>
                <Button variant="contained" type="submit">Submit complaint</Button>
                <Button variant="outlined" onClick={resetForm}>Reset</Button>
                <Button variant="text" startIcon={<SaveAltIcon />} onClick={() => exportCSV(complaints)}>Export CSV</Button>
              </Stack>
            </form>
          </Paper>

          {/* Quick stats */}
          <Paper sx={{ p: 2, mt: 2 }}>
            <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>Your complaints</Typography>
            <Box sx={{ display: "flex", gap: 1, mt: 1, flexWrap: "wrap" }}>
              <Chip label={`Total: ${counts.total || 0}`} color="primary" />
              <Chip label={`Open: ${counts.Open || 0}`} color="warning" />
              <Chip label={`In Progress: ${counts["In Progress"] || 0}`} color="info" />
              <Chip label={`Resolved: ${counts.Resolved || 0}`} color="success" />
              <Chip label={`Cancelled: ${counts.Cancelled || 0}`} color="default" />
            </Box>

            <Box sx={{ mt: 2 }}>
              <FormControl size="small" fullWidth>
                <InputLabel>Filter by status</InputLabel>
                <Select value={filterStatus} label="Filter by status" onChange={(e) => setFilterStatus(e.target.value)}>
                  <MenuItem value="All">All</MenuItem>
                  <MenuItem value="Open">Open</MenuItem>
                  <MenuItem value="In Progress">In Progress</MenuItem>
                  <MenuItem value="Resolved">Resolved</MenuItem>
                  <MenuItem value="Cancelled">Cancelled</MenuItem>
                </Select>
              </FormControl>
            </Box>
          </Paper>
        </Grid>

        {/* Right: list */}
        <Grid item xs={12} md={7}>
          <Paper sx={{ p: 2, minHeight: 400 }}>
            <Typography variant="h6" sx={{ mb: 1 }}>Recent complaints</Typography>

            {filtered.length === 0 ? (
              <Box sx={{ py: 8, textAlign: "center" }}>
                <ReportProblemIcon sx={{ fontSize: 48, color: "text.disabled" }} />
                <Typography color="text.secondary" sx={{ mt: 1 }}>No complaints found for this filter.</Typography>
              </Box>
            ) : (
              <List>
                {filtered.map((c) => (
                  <React.Fragment key={c.id}>
                    <ListItem alignItems="flex-start" sx={{ py: 1.25 }}>
                      <ListItemAvatar>
                        <Avatar sx={{
                          bgcolor: c.priority === "High" ? "#ef4444" : c.priority === "Medium" ? "#f59e0b" : "#60a5fa",
                          width: 56,
                          height: 56,
                          fontWeight: 700
                        }}>
                          {c.title?.[0]?.toUpperCase() || "C"}
                        </Avatar>
                      </ListItemAvatar>

                      <ListItemText
                        primary={
                          <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 1 }}>
                            <Box>
                              <Typography sx={{ fontWeight: 700 }}>{c.title}</Typography>
                              <Typography variant="caption" color="text.secondary">
                                {c.category} • #{c.id} • {new Date(c.createdAt).toLocaleString()}
                              </Typography>
                            </Box>

                            <Box sx={{ display: "flex", gap: 1, alignItems: "center" }}>
                              <Chip label={c.priority} color={c.priority === "High" ? "error" : c.priority === "Medium" ? "warning" : "info"} />
                              <Chip label={c.status} color={c.status === "Resolved" ? "success" : c.status === "Open" ? "warning" : "info"} />
                            </Box>
                          </Box>
                        }
                        secondary={
                          <>
                            <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>{c.notes}</Typography>

                            {c.image && (
                              <Box sx={{ mt: 1, display: "flex", gap: 1, alignItems: "center" }}>
                                <Avatar variant="rounded" src={c.image} sx={{ width: 96, height: 64 }} />
                                <Button size="small" startIcon={<FileOpenIcon />} onClick={() => window.open(c.image, "_blank")}>Open image</Button>
                              </Box>
                            )}
                          </>
                        }
                      />

                      <Box sx={{ ml: 1, display: "flex", flexDirection: "column", gap: 1 }}>
                        <Tooltip title="Mark In Progress">
                          <IconButton size="small" color="info" onClick={() => updateStatus(c.id, "In Progress")} disabled={c.status !== "Open"}>
                            <DoneAllIcon />
                          </IconButton>
                        </Tooltip>

                        <Tooltip title="Mark Resolved">
                          <IconButton size="small" color="success" onClick={() => updateStatus(c.id, "Resolved")} disabled={c.status === "Resolved"}>
                            <DoneAllIcon />
                          </IconButton>
                        </Tooltip>

                        <Tooltip title="Cancel">
                          <IconButton size="small" color="warning" onClick={() => updateStatus(c.id, "Cancelled")} disabled={c.status === "Cancelled"}>
                            <CancelIcon />
                          </IconButton>
                        </Tooltip>

                        <Tooltip title="Delete">
                          <IconButton size="small" color="error" onClick={() => removeComplaint(c.id)}>
                            <DeleteIcon />
                          </IconButton>
                        </Tooltip>
                      </Box>
                    </ListItem>
                    <Divider component="li" />
                  </React.Fragment>
                ))}
              </List>
            )}
          </Paper>
        </Grid>
      </Grid>

      {/* snackbar */}
      <Snackbar
        open={snack.open}
        autoHideDuration={3000}
        onClose={() => setSnack(s => ({ ...s, open: false }))}
      >
        <Alert onClose={() => setSnack(s => ({ ...s, open: false }))} severity={snack.severity} sx={{ width: "100%" }}>
          {snack.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}