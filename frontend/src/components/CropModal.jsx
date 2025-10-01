// src/components/CropModal.jsx
import React, { useState } from "react";
import {
  Dialog, DialogTitle, DialogContent, DialogActions, Button,
  TextField, Grid, MenuItem, InputLabel, FormControl, Select
} from "@mui/material";

export default function CropModal({ open, onClose, onSave }) {
  const initial = {
    name: "", area: "", status: "Growing", type: "", soil: "", planted: "", expected: "", gps: "", image: ""
  };
  const [form, setForm] = useState(initial);

  function handleChange(e) {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
  }

  function handleSave() {
    // minimal validation
    if (!form.name || !form.area) return alert("Please fill required fields");
    onSave(form);
    setForm(initial);
  }

  return (
    <Dialog open={open} onClose={onClose} maxWidth="lg" fullWidth>
      <DialogTitle>Add New Crop</DialogTitle>
      <DialogContent dividers>
        <Grid container spacing={2}>
          <Grid item xs={6}>
            <TextField label="Crop Name *" name="name" value={form.name} onChange={handleChange} fullWidth />
          </Grid>
          <Grid item xs={6}>
            <TextField label="Area (acres) *" name="area" value={form.area} onChange={handleChange} fullWidth placeholder="e.g., 2.5" />
          </Grid>

          <Grid item xs={6}>
            <FormControl fullWidth>
              <InputLabel>Status</InputLabel>
              <Select label="Status" name="status" value={form.status} onChange={handleChange}>
                <MenuItem value="Growing">Growing</MenuItem>
                <MenuItem value="Harvested">Harvested</MenuItem>
                <MenuItem value="Planted">Planted</MenuItem>
              </Select>
            </FormControl>
          </Grid>

          <Grid item xs={6}>
            <TextField label="Crop Type" name="type" value={form.type} onChange={handleChange} fullWidth placeholder="e.g., Rice" />
          </Grid>

          <Grid item xs={6}>
            <TextField label="Soil Type" name="soil" value={form.soil} onChange={handleChange} fullWidth />
          </Grid>

          <Grid item xs={6}>
            <TextField label="Planted Date" name="planted" value={form.planted} onChange={handleChange} fullWidth placeholder="YYYY-MM-DD" />
          </Grid>

          <Grid item xs={6}>
            <TextField label="Expected Harvest Date" name="expected" value={form.expected} onChange={handleChange} fullWidth />
          </Grid>

          <Grid item xs={6}>
            <TextField label="GPS Coordinates" name="gps" value={form.gps} onChange={handleChange} fullWidth placeholder="e.g., 21.1458, 79.0882" />
          </Grid>

          <Grid item xs={6}>
            <TextField label="Image URL" name="image" value={form.image} onChange={handleChange} fullWidth placeholder="/assets/paddy.jpg" />
          </Grid>
        </Grid>
      </DialogContent>

      <DialogActions>
        <Button onClick={onClose}>Cancel</Button>
        <Button variant="contained" color="success" onClick={handleSave}>Save</Button>
      </DialogActions>
    </Dialog>
  );
}