// src/pages/parts/RetailerInventory.jsx
import React, { useMemo, useState } from "react";
import {
  Box,
  Grid,
  Paper,
  Typography,
  Avatar,
  Button,
  IconButton,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  TextField,
  Chip,
  Stack,
  Tooltip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  MenuItem
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import DownloadIcon from "@mui/icons-material/Download";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";
import Inventory2Icon from "@mui/icons-material/Inventory2";
import LocalShippingIcon from "@mui/icons-material/LocalShipping";
import AttachMoneyIcon from "@mui/icons-material/AttachMoney";
import CategoryIcon from "@mui/icons-material/Category";
import SearchIcon from "@mui/icons-material/Search";

/**
 * Upgraded RetailerInventory:
 * - bigger colourful stat cards
 * - highlighted headings
 * - table with icons in headers
 * - Add Inventory modal (adds item to table)
 * - Export CSV, search, low-stock filter
 */

// small stat card
// bright stat card
function StatCard({ title, value, icon, bg, color }) {
  return (
    <Paper
      sx={{
        p: 3,
        display: "flex",
        gap: 2,
        alignItems: "center",
        borderRadius: 3,
        bgcolor: bg,
        color: color,
        boxShadow: "0 3px 10px rgba(0,0,0,0.08)",
      }}
    >
      <Avatar
        sx={{
          width: 64,
          height: 64,
          bgcolor: color,
          color: "#fff",
          fontSize: 30,
        }}
      >
        {icon}
      </Avatar>
      <Box>
        <Typography variant="caption" color="text.secondary">
          {title}
        </Typography>
        <Typography variant="h4" sx={{ fontWeight: 900 }}>
          {value}
        </Typography>
      </Box>
    </Paper>
  );
}
export default function RetailerInventory() {
  // demo inventory list (replace with API)
  const [items, setItems] = useState([
    { id: "P-001", name: "Rice", category: "Grains", qty: 42, unit: "kg", price: 40, status: "Low" },
    { id: "P-002", name: "Wheat", category: "Grains", qty: 300, unit: "kg", price: 38, status: "OK" },
    { id: "P-003", name: "Pulses", category: "Pulses", qty: 150, unit: "kg", price: 80, status: "OK" },
    { id: "P-004", name: "Oil", category: "Oils", qty: 520, unit: "L", price: 210, status: "Surplus" },
    { id: "P-005", name: "Spices", category: "Condiments", qty: 60, unit: "kg", price: 350, status: "OK" },
  ]);

  const [query, setQuery] = useState("");
  const [showLowOnly, setShowLowOnly] = useState(false);

  // Add Inventory modal state
  const [openAdd, setOpenAdd] = useState(false);
  const [form, setForm] = useState({
    id: "",
    name: "",
    category: "",
    qty: "",
    unit: "kg",
    price: "",
    status: "OK",
  });

  const categories = ["Grains", "Pulses", "Oils", "Condiments", "Others"];

  const resetForm = () => setForm({ id: "", name: "", category: "", qty: "", unit: "kg", price: "", status: "OK" });

  // derived stats
  const stats = useMemo(() => {
    const totalUnits = items.reduce((s, it) => s + Number(it.qty || 0), 0);
    const uniqueProducts = items.length;
    const lowCount = items.filter(i => i.status === "Low").length;
    return { totalUnits, uniqueProducts, lowCount };
  }, [items]);

  // filtered items
  const filtered = items.filter(it => {
    if (showLowOnly && it.status !== "Low") return false;
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      it.id.toLowerCase().includes(q) ||
      it.name.toLowerCase().includes(q) ||
      it.category.toLowerCase().includes(q)
    );
  });

  function handleExportCSV() {
    const header = ["ID", "Name", "Category", "Qty", "Unit", "Price", "Status"];
    const rows = items.map(i => [i.id, i.name, i.category, i.qty, i.unit, i.price, i.status]);
    const csv = [header, ...rows].map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "inventory-export.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  function handleReorder(itemId) {
    alert(`Reorder triggered for ${itemId} — prefill create-order form here.`);
  }

  function handleDelete(id) {
    if (!confirm("Delete this item?")) return;
    setItems(prev => prev.filter(p => p.id !== id));
  }

  function handleAddSubmit() {
    // basic validation
    if (!form.id || !form.name || !form.category || !form.qty) {
      alert("Please fill required fields (ID, name, category, qty).");
      return;
    }
    const newItem = {
      id: form.id,
      name: form.name,
      category: form.category,
      qty: Number(form.qty),
      unit: form.unit,
      price: Number(form.price || 0),
      status: Number(form.qty) <= 50 ? "Low" : "OK",
    };
    setItems(prev => [newItem, ...prev]);
    setOpenAdd(false);
    resetForm();
  }

  return (
    <Box sx={{ p: { xs: 2, md: 4 }, maxWidth: 1200, mx: "auto" }}>
      {/* Header with highlighted title */}
      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", mb: 3 }}>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 900, letterSpacing: "-0.5px" }}>
            Inventory
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
            Manage stock levels, reorder quickly and export your inventory for reporting.
          </Typography>
        </Box>

        <Stack direction="row" spacing={1} alignItems="center">
          <Button variant="outlined" startIcon={<DownloadIcon />} onClick={handleExportCSV}>
            Export CSV
          </Button>

          <Button
            variant="contained"
            color="primary"
            startIcon={<AddIcon />}
            onClick={() => setOpenAdd(true)}
          >
            Add inventory
          </Button>
        </Stack>
      </Box>

      {/* Quick stat cards */}
      <Grid container spacing={2} mb={3}>
        <Grid item xs={12} sm={6} md={4}>
          <StatCard
            title="Total units"
            value={stats.totalUnits}
            icon={<Inventory2Icon sx={{ fontSize: 30 }} />}
            bg="#e0f2fe"
          />
        </Grid>

        <Grid item xs={12} sm={6} md={4}>
          <StatCard
            title="Products listed"
            value={stats.uniqueProducts}
            icon={<CategoryIcon sx={{ fontSize: 30 }} />}
            bg="#f3e8ff"
          />
        </Grid>

        <Grid item xs={12} sm={12} md={4}>
          <StatCard
            title="Low-stock items"
            value={stats.lowCount}
            icon={<WarningAmberIcon sx={{ fontSize: 30 }} />}
            bg="#fff7ed"
          />
        </Grid>
      </Grid>

      {/* Controls panel */}
      <Paper sx={{ p: 2, mb: 2, display: "flex", gap: 2, alignItems: "center", flexWrap: "wrap" }}>
        <Box sx={{ display: "flex", gap: 1, alignItems: "center", px: 1, borderRadius: 1, bgcolor: "#fafafa", border: "1px solid #f0f0f0" }}>
          <SearchIcon color="action" />
          <TextField
            size="small"
            placeholder="Search by id, product or category"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            sx={{ minWidth: 260, border: 0, "& .MuiInputBase-input": { p: 0.5 } }}
          />
        </Box>

        <Button variant={showLowOnly ? "contained" : "outlined"} color="warning" onClick={() => setShowLowOnly(s => !s)}>
          {showLowOnly ? "Showing low-stock items" : "Show low-stock items"}
        </Button>

        <Box sx={{ flex: 1 }} />

        <Tooltip title="Export all inventory">
          <IconButton onClick={handleExportCSV}><DownloadIcon /></IconButton>
        </Tooltip>
      </Paper>

      {/* Inventory Table */}
      <Paper sx={{ p: 1 }}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell sx={{ fontWeight: 800, minWidth: 260 }}>
                <Typography variant="subtitle2" sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                  <Inventory2Icon fontSize="small" /> Product
                </Typography>
              </TableCell>
              <TableCell sx={{ fontWeight: 800 }}>
                <Typography variant="subtitle2" sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                  <CategoryIcon fontSize="small" /> Category
                </Typography>
              </TableCell>
              <TableCell sx={{ fontWeight: 800, textAlign: "right" }}>
                <Typography variant="subtitle2">Qty</Typography>
              </TableCell>
              <TableCell sx={{ fontWeight: 800, textAlign: "right" }}>
                <Typography variant="subtitle2">Unit price</Typography>
              </TableCell>
              <TableCell sx={{ fontWeight: 800 }}>
                <Typography variant="subtitle2">Status</Typography>
              </TableCell>
              <TableCell sx={{ fontWeight: 800, textAlign: "center" }}>
                <Typography variant="subtitle2">Actions</Typography>
              </TableCell>
            </TableRow>
          </TableHead>

          <TableBody>
            {filtered.map(row => (
              <TableRow key={row.id}>
                <TableCell>
                  <Box sx={{ display: "flex", gap: 2, alignItems: "center" }}>
                    <Avatar sx={{ bgcolor: "#c7f9cc" }}>{row.name[0]}</Avatar>
                    <Box>
                      <Typography sx={{ fontWeight: 700 }}>{row.name}</Typography>
                      <Typography variant="caption" color="text.secondary">{row.id}</Typography>
                    </Box>
                  </Box>
                </TableCell>

                <TableCell>{row.category}</TableCell>

                <TableCell sx={{ textAlign: "right", fontWeight: 700 }}>
                  {row.qty} {row.unit}
                </TableCell>

                <TableCell sx={{ textAlign: "right" }}>₹{row.price}</TableCell>

                <TableCell>
                  <Chip
                    label={row.status}
                    color={row.status === "Low" ? "warning" : row.status === "Surplus" ? "info" : "success"}
                    size="small"
                    icon={row.status === "Low" ? <WarningAmberIcon /> : undefined}
                  />
                </TableCell>

                <TableCell sx={{ textAlign: "center" }}>
                  <Stack direction="row" spacing={1} justifyContent="center">
                    <Button size="small" variant="outlined" onClick={() => handleReorder(row.id)} startIcon={<LocalShippingIcon />}>
                      Reorder
                    </Button>
                    <Tooltip title="Edit item">
                      <IconButton size="small"><EditIcon /></IconButton>
                    </Tooltip>
                    <Tooltip title="Delete item">
                      <IconButton size="small" onClick={() => handleDelete(row.id)} color="error"><DeleteIcon /></IconButton>
                    </Tooltip>
                  </Stack>
                </TableCell>
              </TableRow>
            ))}

            {filtered.length === 0 && (
              <TableRow>
                <TableCell colSpan={6} align="center" sx={{ py: 6, color: "text.secondary" }}>
                  No items found
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </Paper>

      {/* Add Inventory Dialog */}
      <Dialog open={openAdd} onClose={() => setOpenAdd(false)} fullWidth maxWidth="sm">
        <DialogTitle>Add inventory item</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            <TextField label="Product ID" size="small" value={form.id} onChange={(e) => setForm(s => ({ ...s, id: e.target.value }))} fullWidth />
            <TextField label="Product name" size="small" value={form.name} onChange={(e) => setForm(s => ({ ...s, name: e.target.value }))} fullWidth />
            <TextField
              select
              label="Category"
              size="small"
              value={form.category}
              onChange={(e) => setForm(s => ({ ...s, category: e.target.value }))}
              fullWidth
            >
              {categories.map(c => <MenuItem key={c} value={c}>{c}</MenuItem>)}
            </TextField>

            <Box sx={{ display: "flex", gap: 1 }}>
              <TextField label="Quantity" type="number" size="small" value={form.qty} onChange={(e) => setForm(s => ({ ...s, qty: e.target.value }))} sx={{ flex: 1 }} />
              <TextField label="Unit" size="small" value={form.unit} onChange={(e) => setForm(s => ({ ...s, unit: e.target.value }))} sx={{ width: 120 }} />
            </Box>

            <TextField label="Unit price (₹)" type="number" size="small" value={form.price} onChange={(e) => setForm(s => ({ ...s, price: e.target.value }))} fullWidth />
            <TextField
              select
              label="Status"
              size="small"
              value={form.status}
              onChange={(e) => setForm(s => ({ ...s, status: e.target.value }))}
            >
              <MenuItem value="Low">Low</MenuItem>
              <MenuItem value="OK">OK</MenuItem>
              <MenuItem value="Surplus">Surplus</MenuItem>
            </TextField>
          </Stack>
        </DialogContent>

        <DialogActions sx={{ pr: 3, pb: 2 }}>
          <Button onClick={() => setOpenAdd(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleAddSubmit}>Add item</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}