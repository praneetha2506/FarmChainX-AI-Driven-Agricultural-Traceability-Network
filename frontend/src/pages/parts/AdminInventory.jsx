// src/pages/parts/AdminInventory.jsx
import React, { useState, useMemo } from "react";
import {
  Box,
  Typography,
  Paper,
  Grid,
  Avatar,
  Chip,
  TextField,
  Button,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Divider,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  Tooltip,
  Stack,
} from "@mui/material";

import AddIcon from "@mui/icons-material/Add";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import DownloadIcon from "@mui/icons-material/Download";
import CategoryIcon from "@mui/icons-material/Category";
import Inventory2Icon from "@mui/icons-material/Inventory2";
import WarningIcon from "@mui/icons-material/Warning";
import LayersIcon from "@mui/icons-material/Layers";

import { saveAs } from "file-saver";

// Seed demo inventory
function seedInventory() {
  return [
    { id: "P-1001", name: "Basmati Rice", category: "Grains", stock: 450, price: 52, reorderLevel: 100 },
    { id: "P-1002", name: "Wheat Flour", category: "Grains", stock: 90, price: 32, reorderLevel: 80 },
    { id: "P-1003", name: "Sunflower Oil", category: "Oils", stock: 120, price: 110, reorderLevel: 60 },
    { id: "P-1004", name: "Toor Dal", category: "Pulses", stock: 70, price: 85, reorderLevel: 100 },
    { id: "P-1005", name: "Sugar", category: "Essentials", stock: 300, price: 45, reorderLevel: 150 },
  ];
}

export default function AdminInventory() {
  const [inventory, setInventory] = useState(() => seedInventory());
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState("All");

  // Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ id: "", name: "", category: "", stock: "", price: "", reorderLevel: "" });

  // derived KPIs
  const kpis = useMemo(() => {
    const totalSkus = inventory.length;
    const totalUnits = inventory.reduce((a, b) => a + b.stock, 0);
    const lowStock = inventory.filter(p => p.stock <= p.reorderLevel).length;
    const categories = new Set(inventory.map(p => p.category)).size;
    return { totalSkus, totalUnits, lowStock, categories };
  }, [inventory]);

  // filtered list
  const filtered = useMemo(() => {
    let arr = [...inventory];
    if (q.trim()) {
      const Q = q.trim().toLowerCase();
      arr = arr.filter(p => p.name.toLowerCase().includes(Q) || p.category.toLowerCase().includes(Q));
    }
    if (filter === "Low Stock") arr = arr.filter(p => p.stock <= p.reorderLevel);
    if (filter === "In Stock") arr = arr.filter(p => p.stock > p.reorderLevel);
    return arr;
  }, [inventory, q, filter]);

  // Handlers
  function openModal(item) {
    if (item) {
      setEditing(item.id);
      setForm(item);
    } else {
      setEditing(null);
      setForm({ id: `P-${1000 + Math.floor(Math.random() * 9000)}`, name: "", category: "", stock: "", price: "", reorderLevel: "" });
    }
    setModalOpen(true);
  }
  function saveItem() {
    if (!form.name || !form.category) return alert("Enter all required fields.");
    if (editing) {
      setInventory(prev => prev.map(p => (p.id === editing ? form : p)));
    } else {
      setInventory(prev => [...prev, form]);
    }
    setModalOpen(false);
  }
  function deleteItem(id) {
    if (window.confirm("Delete this item?")) setInventory(prev => prev.filter(p => p.id !== id));
  }
  function exportCSV() {
    const cols = ["id", "name", "category", "stock", "price", "reorderLevel"];
    const csv = [cols.join(","), ...filtered.map(r => cols.map(c => r[c]).join(","))].join("\n");
    saveAs(new Blob([csv], { type: "text/csv;charset=utf-8;" }), "inventory.csv");
  }

  return (
    <Box sx={{ p: { xs: 2, md: 4 } }}>
      {/* header */}
      <Box sx={{ display: "flex", justifyContent: "space-between", mb: 3 }}>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 800 }}>Inventory Management</Typography>
          <Typography variant="body2" color="text.secondary">Track and update all products in real-time.</Typography>
        </Box>
        <Box sx={{ display: "flex", gap: 1 }}>
          <Button startIcon={<DownloadIcon />} variant="outlined" onClick={exportCSV}>Export</Button>
          <Button startIcon={<AddIcon />} variant="contained" onClick={() => openModal(null)}>Add Product</Button>
        </Box>
      </Box>

      {/* KPIs */}
      <Grid container spacing={2} mb={3}>
        <Grid item xs={12} sm={6} md={3}>
          <Paper sx={{ p: 2, display: "flex", gap: 2, alignItems: "center" }}>
            <Avatar sx={{ bgcolor: "#2563eb" }}><Inventory2Icon /></Avatar>
            <Box>
              <Typography variant="caption" color="text.secondary">Total SKUs</Typography>
              <Typography variant="h5" sx={{ fontWeight: 700 }}>{kpis.totalSkus}</Typography>
            </Box>
          </Paper>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Paper sx={{ p: 2, display: "flex", gap: 2, alignItems: "center" }}>
            <Avatar sx={{ bgcolor: "#34d399" }}><LayersIcon /></Avatar>
            <Box>
              <Typography variant="caption" color="text.secondary">Total Units</Typography>
              <Typography variant="h5" sx={{ fontWeight: 700 }}>{kpis.totalUnits}</Typography>
            </Box>
          </Paper>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Paper sx={{ p: 2, display: "flex", gap: 2, alignItems: "center" }}>
            <Avatar sx={{ bgcolor: "#f59e0b" }}><WarningIcon /></Avatar>
            <Box>
              <Typography variant="caption" color="text.secondary">Low Stock</Typography>
              <Typography variant="h5" sx={{ fontWeight: 700 }}>{kpis.lowStock}</Typography>
            </Box>
          </Paper>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Paper sx={{ p: 2, display: "flex", gap: 2, alignItems: "center" }}>
            <Avatar sx={{ bgcolor: "#7c3aed" }}><CategoryIcon /></Avatar>
            <Box>
              <Typography variant="caption" color="text.secondary">Categories</Typography>
              <Typography variant="h5" sx={{ fontWeight: 700 }}>{kpis.categories}</Typography>
            </Box>
          </Paper>
        </Grid>
      </Grid>

      {/* Filters */}
      <Paper sx={{ p: 2, mb: 2 }}>
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} md={6}>
            <TextField
              size="small"
              fullWidth
              placeholder="Search by product or category"
              value={q}
              onChange={e => setQ(e.target.value)}
            />
          </Grid>
          <Grid item xs={12} md={3}>
            <FormControl fullWidth size="small">
              <InputLabel>Filter</InputLabel>
              <Select value={filter} label="Filter" onChange={e => setFilter(e.target.value)}>
                <MenuItem value="All">All</MenuItem>
                <MenuItem value="In Stock">In Stock</MenuItem>
                <MenuItem value="Low Stock">Low Stock</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} md={3} sx={{ textAlign: "right" }}>
            <Typography variant="caption" color="text.secondary">Showing {filtered.length}</Typography>
          </Grid>
        </Grid>
      </Paper>

      {/* Table */}
      <Paper>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Product</TableCell>
              <TableCell>Category</TableCell>
              <TableCell>Stock</TableCell>
              <TableCell>Unit Price</TableCell>
              <TableCell>Reorder Level</TableCell>
              <TableCell>Status</TableCell>
              <TableCell align="right">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {filtered.map(p => (
              <TableRow key={p.id} hover>
                <TableCell>
                  <Typography sx={{ fontWeight: 700 }}>{p.name}</Typography>
                  <Typography variant="caption" color="text.secondary">{p.id}</Typography>
                </TableCell>
                <TableCell>{p.category}</TableCell>
                <TableCell>{p.stock}</TableCell>
                <TableCell>₹{p.price}</TableCell>
                <TableCell>{p.reorderLevel}</TableCell>
                <TableCell>
                  {p.stock <= p.reorderLevel ? (
                    <Chip label="Low Stock" color="error" />
                  ) : (
                    <Chip label="In Stock" color="success" />
                  )}
                </TableCell>
                <TableCell align="right">
                  <Stack direction="row" spacing={1} justifyContent="flex-end">
                    <Tooltip title="Edit">
                      <IconButton onClick={() => openModal(p)}><EditIcon /></IconButton>
                    </Tooltip>
                    <Tooltip title="Delete">
                      <IconButton color="error" onClick={() => deleteItem(p.id)}><DeleteIcon /></IconButton>
                    </Tooltip>
                  </Stack>
                </TableCell>
              </TableRow>
            ))}

            {filtered.length === 0 && (
              <TableRow>
                <TableCell colSpan={7} align="center" sx={{ py: 6 }}>
                  <Typography color="text.secondary">No products found</Typography>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </Paper>

      {/* Add/Edit Modal */}
      <Dialog open={modalOpen} onClose={() => setModalOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>{editing ? "Edit Product" : "Add Product"}</DialogTitle>
        <DialogContent dividers>
          <Stack spacing={2} sx={{ mt: 1 }}>
            <TextField label="Product ID" size="small" value={form.id} disabled />
            <TextField label="Name" size="small" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
            <TextField label="Category" size="small" value={form.category} onChange={e => setForm({ ...form, category: e.target.value })} />
            <TextField label="Stock Units" size="small" type="number" value={form.stock} onChange={e => setForm({ ...form, stock: parseInt(e.target.value, 10) || 0 })} />
            <TextField label="Unit Price" size="small" type="number" value={form.price} onChange={e => setForm({ ...form, price: parseFloat(e.target.value) || 0 })} />
            <TextField label="Reorder Level" size="small" type="number" value={form.reorderLevel} onChange={e => setForm({ ...form, reorderLevel: parseInt(e.target.value, 10) || 0 })} />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setModalOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={saveItem}>{editing ? "Save Changes" : "Add Product"}</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}