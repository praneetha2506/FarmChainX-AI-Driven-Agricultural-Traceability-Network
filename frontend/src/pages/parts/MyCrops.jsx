// MyCrops.jsx - full page (uses qrcode.react + file-saver)
// drop into src/pages/MyCrops.jsx

import React, { useState, useEffect, useRef } from "react";
import {
  Box, Button, Paper, Typography, Table, TableHead, TableRow, TableCell, TableBody,
  Avatar, TextField, Dialog, DialogTitle, DialogContent, DialogActions, MenuItem,
  Select, InputLabel, FormControl
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import DownloadIcon from "@mui/icons-material/Download";
import { QRCodeCanvas } from "qrcode.react";
import { saveAs } from "file-saver";
import { useNavigate } from "react-router-dom";

const LS_KEY = "farmchainx_crops_v1";

// helper to create QR URL: we encode crop JSON as base64 and then encodeURIComponent
function buildQrUrlForCrop(crop) {
  try {
    const json = JSON.stringify(crop);
    // base64 encode UTF-8 safely
    const bytes = new TextEncoder().encode(json);
    let binary = "";
    for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]);
    const b64 = btoa(binary);
    // encodeURIComponent to make safe for query-string
    const encoded = encodeURIComponent(b64);
    // use window.location.origin (ensure dev server run with --host so phone can reach)
    const origin = window.location.origin;
    return `${origin}/crop?data=${encoded}`;
  } catch (e) {
    console.warn("QR build failed", e);
    return `${window.location.origin}/crop`; // fallback
  }
}

function downloadDataURL(dataUrl, filename = "qr.png") {
  fetch(dataUrl).then(res => res.blob()).then(blob => saveAs(blob, filename));
}

export default function MyCrops(){
  const navigate = useNavigate();
  const qrRef = useRef(null);

  // initial load from localStorage or sample data
  const [crops, setCrops] = useState(() => {
    try {
      const raw = localStorage.getItem(LS_KEY);
      if (raw) return JSON.parse(raw);
    } catch (e) { /* ignore */ }
    return [
      {
        id: "crop-1",
        name: "paddy",
        area: "2.5 ac",
        status: "Harvested",
        type: "Rice",
        soil: "Black",
        planted: "2025-05-25",
        expected: "2025-08-26",
        gps: "21.1458, 79.0882",
        image: ""
      }
    ];
  });

  useEffect(() => {
    localStorage.setItem(LS_KEY, JSON.stringify(crops));
  }, [crops]);

  const [search, setSearch] = useState("");
  const [openAdd, setOpenAdd] = useState(false);
  const [form, setForm] = useState({
    name: "", area: "", status: "Growing", type: "", soil: "", planted: "", expected: "", gps: "", image: ""
  });

  const [openQR, setOpenQR] = useState(false);
  const [qrCrop, setQrCrop] = useState(null);

  function openQrDialog(crop) {
    setQrCrop(crop);
    setOpenQR(true);
  }

  function downloadQr() {
    const canvas = document.querySelector("canvas.qr-canvas");
    if (canvas) {
      const dataUrl = canvas.toDataURL("image/png");
      downloadDataURL(dataUrl, `${qrCrop.name}-qr.png`);
      return;
    }
    // fallback attempt using ref
    if (qrRef.current && qrRef.current.toDataURL) {
      const dataUrl = qrRef.current.toDataURL();
      downloadDataURL(dataUrl, `${qrCrop.name}-qr.png`);
    }
  }

  function handleFileChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setForm(f => ({ ...f, image: reader.result }));
    };
    reader.readAsDataURL(file);
  }

  function handleAddSave() {
    if (!form.name || !form.area) {
      alert("Please enter at least name and area.");
      return;
    }
    const newCrop = {
      id: `crop-${Date.now()}`,
      ...form
    };
    setCrops(prev => [newCrop, ...prev]);
    setForm({ name: "", area: "", status: "Growing", type: "", soil: "", planted: "", expected: "", gps: "", image: "" });
    setOpenAdd(false);
  }

  function handleDelete(id) {
    if (!confirm("Delete this crop?")) return;
    setCrops(prev => prev.filter(c => c.id !== id));
  }

  const filtered = crops.filter(c =>
    c.name?.toLowerCase().includes(search.toLowerCase()) ||
    c.type?.toLowerCase().includes(search.toLowerCase()) ||
    c.status?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <Box className="p-6">
      <Box className="flex items-center justify-between mb-6">
        <Typography variant="h4" sx={{ fontWeight: 800, color: "var(--brand-green)" }}>My Crops</Typography>

        <Box className="flex gap-3">
          <TextField size="small" placeholder="Search by name, type or status" value={search} onChange={e => setSearch(e.target.value)} />
          <Button variant="contained" color="success" startIcon={<AddIcon />} onClick={() => setOpenAdd(true)}>
            Add New Crop
          </Button>
        </Box>
      </Box>

      <Paper elevation={0} className="rounded-lg overflow-hidden p-0">
        <Table>
          <TableHead>
            <TableRow sx={{ background: "#f8fafc" }}>
              <TableCell sx={{ fontWeight: 700 }}>Image</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>Name</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>Area</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>Status</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>Type</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>Soil</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>Planted</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>QR</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>Actions</TableCell>
            </TableRow>
          </TableHead>

          <TableBody>
            {filtered.map(c => (
              <TableRow key={c.id}>
                <TableCell>
                  <Avatar variant="rounded" src={c.image} sx={{ width: 64, height: 48 }} />
                </TableCell>
                <TableCell sx={{ fontWeight: 600 }}>{c.name}</TableCell>
                <TableCell>{c.area}</TableCell>
                <TableCell>
                  <span style={{
                    display: "inline-block",
                    padding: "6px 12px",
                    borderRadius: 999,
                    fontSize: 13,
                    background: c.status === "Harvested" ? "#FEF3C7" : "#ECFDF5",
                    color: c.status === "Harvested" ? "#92400E" : "#065F46"
                  }}>
                    {c.status}
                  </span>
                </TableCell>
                <TableCell>{c.type}</TableCell>
                <TableCell>{c.soil}</TableCell>
                <TableCell>{c.planted}</TableCell>
                <TableCell>
                  <Box sx={{ display: "flex", gap: 1 }}>
                    <Button size="small" onClick={() => openQrDialog(c)}>View</Button>
                    <Button size="small" onClick={() => navigate(`/crop/${c.id}`)}>Open</Button>
                  </Box>
                </TableCell>
                <TableCell>
                  <Box sx={{ display: "flex", gap: 1 }}>
                    <Button size="small" onClick={() => {
                      setForm({ ...c });
                      setOpenAdd(true);
                    }}>Edit</Button>
                    <Button size="small" color="error" onClick={() => handleDelete(c.id)}>Delete</Button>
                  </Box>
                </TableCell>
              </TableRow>
            ))}

            {filtered.length === 0 && (
              <TableRow>
                <TableCell colSpan={9} align="center" sx={{ py: 8, color: "#6b7280" }}>No crops to show</TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </Paper>

      {/* Add / Edit Crop Dialog */}
      <Dialog open={openAdd} onClose={() => setOpenAdd(false)} fullWidth maxWidth="md">
        <DialogTitle>{form.id ? "Edit Crop" : "Add New Crop"}</DialogTitle>
        <DialogContent dividers>
          <Box className="grid grid-cols-2 gap-4">
            <TextField label="Crop Name *" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} fullWidth />
            <TextField label="Crop Type" value={form.type} onChange={e => setForm(f => ({ ...f, type: e.target.value }))} fullWidth />

            <TextField label="Area (acres) *" value={form.area} onChange={e => setForm(f => ({ ...f, area: e.target.value }))} fullWidth />
            <FormControl fullWidth>
              <InputLabel id="soil-label">Soil Type</InputLabel>
              <Select labelId="soil-label" label="Soil Type" value={form.soil} onChange={e => setForm(f => ({ ...f, soil: e.target.value }))}>
                <MenuItem value="">Select Soil Type</MenuItem>
                <MenuItem value="Black">Black</MenuItem>
                <MenuItem value="Loamy">Loamy</MenuItem>
                <MenuItem value="Sandy">Sandy</MenuItem>
              </Select>
            </FormControl>

            <FormControl fullWidth>
              <InputLabel id="status-label">Status</InputLabel>
              <Select labelId="status-label" label="Status" value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value }))}>
                <MenuItem value="Growing">Growing</MenuItem>
                <MenuItem value="Harvested">Harvested</MenuItem>
                <MenuItem value="Planted">Planted</MenuItem>
              </Select>
            </FormControl>

            <TextField label="Planted Date" value={form.planted} onChange={e => setForm(f => ({ ...f, planted: e.target.value }))} fullWidth placeholder="YYYY-MM-DD" />
            <TextField label="Expected Harvest Date" value={form.expected} onChange={e => setForm(f => ({ ...f, expected: e.target.value }))} fullWidth placeholder="YYYY-MM-DD" />

            <TextField label="GPS Coordinates" value={form.gps} onChange={e => setForm(f => ({ ...f, gps: e.target.value }))} fullWidth placeholder="e.g., 21.1458, 79.0882" />

            <Box>
              <div style={{ marginBottom: 8 }}>Crop Image</div>
              <input type="file" accept="image/*" onChange={handleFileChange} />
              {form.image && <img src={form.image} alt="preview" style={{ marginTop: 8, width: 160, borderRadius: 8, boxShadow: "0 6px 18px rgba(0,0,0,0.08)" }} />}
            </Box>
          </Box>
        </DialogContent>

        <DialogActions>
          <Button onClick={() => setOpenAdd(false)}>Cancel</Button>
          <Button variant="contained" onClick={() => {
            // if editing existing id, replace; otherwise add
            if (form.id) {
              setCrops(prev => prev.map(p => p.id === form.id ? form : p));
              setForm({ name: "", area: "", status: "Growing", type: "", soil: "", planted: "", expected: "", gps: "", image: "" });
              setOpenAdd(false);
              return;
            }
            handleAddSave();
          }}>{form.id ? "Save changes" : "Save"}</Button>
        </DialogActions>
      </Dialog>

      {/* QR dialog */}
      <Dialog open={openQR} onClose={() => setOpenQR(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Crop QR</DialogTitle>
        <DialogContent dividers>
          {qrCrop && (
            <Box sx={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 2 }}>
              <div style={{ width: 240, height: 240, boxShadow: "0 8px 24px rgba(0,0,0,0.12)" }}>
                <QRCodeCanvas
                  value={buildQrUrlForCrop(qrCrop)}
                  size={240}
                  bgColor="#ffffff"
                  className="qr-canvas"
                  ref={qrRef}
                />
              </div>

              <Box sx={{ width: "100%" }}>
                <Typography variant="h6" sx={{ fontWeight: 700 }}>{qrCrop.name}</Typography>
                <Typography variant="body2">Area: {qrCrop.area}</Typography>
                <Typography variant="body2">Status: {qrCrop.status}</Typography>
                <Typography variant="body2">Type: {qrCrop.type}</Typography>
                <Typography variant="body2">Soil: {qrCrop.soil}</Typography>
                <Typography variant="body2">Planted: {qrCrop.planted}</Typography>
                <Typography variant="body2">Expected: {qrCrop.expected}</Typography>
                <Typography variant="body2">GPS: {qrCrop.gps}</Typography>
              </Box>
            </Box>
          )}
        </DialogContent>

        <DialogActions>
          <Button onClick={() => setOpenQR(false)}>Close</Button>
          <Button variant="contained" color="success" startIcon={<DownloadIcon />} onClick={downloadQr}>Download QR</Button>
          <Button variant="outlined" onClick={() => {
            if (qrCrop) navigate(`/crop/${qrCrop.id}`);
            setOpenQR(false);
          }}>Open Crop Page</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}