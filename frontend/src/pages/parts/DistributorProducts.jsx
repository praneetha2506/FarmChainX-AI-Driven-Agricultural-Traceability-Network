// src/pages/parts/DistributorProducts.jsx
import React, { useMemo, useState, useEffect } from "react";
import {
  Box,
  Grid,
  Paper,
  Typography,
  Avatar,
  Button,
  TextField,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
  Chip,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  Checkbox,
  IconButton,
  Drawer,
  Divider,
  Stack,
  Tooltip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from "@mui/material";

import Inventory2Icon from "@mui/icons-material/Inventory2";
import CategoryIcon from "@mui/icons-material/Category";
import WarningIcon from "@mui/icons-material/Warning";
import MonetizationOnIcon from "@mui/icons-material/MonetizationOn";
import SearchIcon from "@mui/icons-material/Search";
import AddIcon from "@mui/icons-material/Add";
import VisibilityIcon from "@mui/icons-material/Visibility";
import FileDownloadIcon from "@mui/icons-material/FileDownload";
import EditIcon from "@mui/icons-material/Edit";

// Helper: CSV export
function arrayToCSV(rows, columns) {
  const header = columns.join(",");
  const body = rows.map((r) =>
    columns.map((c) => `"${(r[c] ?? "").toString().replace(/"/g, '""')}"`).join(",")
  );
  return [header, ...body].join("\n");
}

// Mock initial products
function seedProducts() {
  return [
    { sku: "SKU-101", name: "Rice (Sona Masuri)", category: "Grains", stock: 250, price: 45, status: "OK" },
    { sku: "SKU-102", name: "Wheat (Dhwani)", category: "Grains", stock: 120, price: 40, status: "Low" },
    { sku: "SKU-103", name: "Moong Dal", category: "Pulses", stock: 600, price: 70, status: "Surplus" },
    { sku: "SKU-104", name: "Sunflower Oil", category: "Oils", stock: 80, price: 120, status: "Low" },
    { sku: "SKU-105", name: "Chilli Powder", category: "Spices", stock: 300, price: 150, status: "OK" },
  ];
}

export default function DistributorProducts() {
  const [products, setProducts] = useState(seedProducts());
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [selected, setSelected] = useState([]);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [activeProduct, setActiveProduct] = useState(null);
  const [dialogOpen, setDialogOpen] = useState(false);

  // Derived stats
  const stats = useMemo(() => {
    const total = products.length;
    const low = products.filter((p) => p.status === "Low").length;
    const categories = new Set(products.map((p) => p.category)).size;
    const totalValue = products.reduce((sum, p) => sum + p.stock * p.price, 0);
    return { total, low, categories, totalValue };
  }, [products]);

  // Filtered list
  const filtered = useMemo(() => {
    return products.filter((p) => {
      const matchSearch =
        !search ||
        p.name.toLowerCase().includes(search.toLowerCase()) ||
        p.sku.toLowerCase().includes(search.toLowerCase());
      const matchCategory = categoryFilter === "All" || p.category === categoryFilter;
      return matchSearch && matchCategory;
    });
  }, [products, search, categoryFilter]);

  // Export CSV
  const exportCSV = () => {
    const csv = arrayToCSV(products, ["sku", "name", "category", "stock", "price", "status"]);
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "products.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  // Toggle select
  const toggleSelect = (sku) => {
    setSelected((s) => (s.includes(sku) ? s.filter((x) => x !== sku) : [...s, sku]));
  };

  // Simulate live stock changes
  useEffect(() => {
    const t = setInterval(() => {
      setProducts((prev) =>
        prev.map((p) => {
          const change = Math.round((Math.random() - 0.5) * 10);
          const newStock = Math.max(0, p.stock + change);
          let status = "OK";
          if (newStock < 100) status = "Low";
          if (newStock > 500) status = "Surplus";
          return { ...p, stock: newStock, status };
        })
      );
    }, 15000);
    return () => clearInterval(t);
  }, []);

  // Add Product
  const [newProduct, setNewProduct] = useState({ sku: "", name: "", category: "", stock: "", price: "" });

  const handleAddProduct = () => {
    if (!newProduct.sku || !newProduct.name) return alert("Fill all fields");
    setProducts((prev) => [
      ...prev,
      { ...newProduct, stock: Number(newProduct.stock), price: Number(newProduct.price), status: "OK" },
    ]);
    setNewProduct({ sku: "", name: "", category: "", stock: "", price: "" });
    setDialogOpen(false);
  };

  return (
    <Box sx={{ p: { xs: 2, md: 4 }, maxWidth: 1300, mx: "auto" }}>
      {/* Header */}
      <Box sx={{ display: "flex", justifyContent: "space-between", mb: 3 }}>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 800 }}>
            Distributor Products
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Manage SKUs, monitor stock levels, and sync with shipments
          </Typography>
        </Box>
        <Box sx={{ display: "flex", gap: 1 }}>
          <Button variant="outlined" startIcon={<FileDownloadIcon />} onClick={exportCSV}>
            Export
          </Button>
          <Button variant="contained" startIcon={<AddIcon />} onClick={() => setDialogOpen(true)}>
            Add Product
          </Button>
        </Box>
      </Box>

      {/* Quick Stats */}
      <Grid container spacing={2} mb={3}>
        <Grid item xs={12} sm={6} md={3}>
          <Paper sx={{ p: 3, display: "flex", gap: 2, alignItems: "center" }}>
            <Avatar sx={{ bgcolor: "#2563eb", width: 56, height: 56 }}>
              <Inventory2Icon />
            </Avatar>
            <Box>
              <Typography variant="caption" color="text.secondary">Total SKUs</Typography>
              <Typography variant="h5" sx={{ fontWeight: 800 }}>{stats.total}</Typography>
            </Box>
          </Paper>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Paper sx={{ p: 3, display: "flex", gap: 2, alignItems: "center" }}>
            <Avatar sx={{ bgcolor: "#f59e0b", width: 56, height: 56 }}>
              <WarningIcon />
            </Avatar>
            <Box>
              <Typography variant="caption" color="text.secondary">Low stock</Typography>
              <Typography variant="h5" sx={{ fontWeight: 800, color: "warning.main" }}>{stats.low}</Typography>
            </Box>
          </Paper>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Paper sx={{ p: 3, display: "flex", gap: 2, alignItems: "center" }}>
            <Avatar sx={{ bgcolor: "#10b981", width: 56, height: 56 }}>
              <CategoryIcon />
            </Avatar>
            <Box>
              <Typography variant="caption" color="text.secondary">Categories</Typography>
              <Typography variant="h5" sx={{ fontWeight: 800 }}>{stats.categories}</Typography>
            </Box>
          </Paper>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Paper sx={{ p: 3, display: "flex", gap: 2, alignItems: "center" }}>
            <Avatar sx={{ bgcolor: "#7c3aed", width: 56, height: 56 }}>
              <MonetizationOnIcon />
            </Avatar>
            <Box>
              <Typography variant="caption" color="text.secondary">Total stock value</Typography>
              <Typography variant="h5" sx={{ fontWeight: 800 }}>₹{stats.totalValue.toLocaleString()}</Typography>
            </Box>
          </Paper>
        </Grid>
      </Grid>

      {/* Filters */}
      <Paper sx={{ p: 2, mb: 2 }}>
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              size="small"
              placeholder="Search by name or SKU"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              InputProps={{ startAdornment: <SearchIcon sx={{ mr: 1 }} /> }}
            />
          </Grid>
          <Grid item xs={12} md={3}>
            <FormControl size="small" fullWidth>
              <InputLabel>Category</InputLabel>
              <Select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)}>
                <MenuItem value="All">All</MenuItem>
                <MenuItem value="Grains">Grains</MenuItem>
                <MenuItem value="Pulses">Pulses</MenuItem>
                <MenuItem value="Oils">Oils</MenuItem>
                <MenuItem value="Spices">Spices</MenuItem>
              </Select>
            </FormControl>
          </Grid>
        </Grid>
      </Paper>

      {/* Table */}
      <Paper sx={{ overflow: "hidden" }}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell />
              <TableCell>SKU</TableCell>
              <TableCell>Product</TableCell>
              <TableCell>Category</TableCell>
              <TableCell>Stock</TableCell>
              <TableCell>Price</TableCell>
              <TableCell>Status</TableCell>
              <TableCell align="right">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {filtered.map((p) => (
              <TableRow key={p.sku} hover>
                <TableCell padding="checkbox">
                  <Checkbox checked={selected.includes(p.sku)} onChange={() => toggleSelect(p.sku)} />
                </TableCell>
                <TableCell>{p.sku}</TableCell>
                <TableCell>{p.name}</TableCell>
                <TableCell>{p.category}</TableCell>
                <TableCell>{p.stock}</TableCell>
                <TableCell>₹{p.price}</TableCell>
                <TableCell>
                  <Chip
                    label={p.status}
                    color={
                      p.status === "Low"
                        ? "warning"
                        : p.status === "Surplus"
                        ? "info"
                        : "success"
                    }
                  />
                </TableCell>
                <TableCell align="right">
                  <Tooltip title="View details">
                    <IconButton onClick={() => { setActiveProduct(p); setDrawerOpen(true); }}>
                      <VisibilityIcon />
                    </IconButton>
                  </Tooltip>
                  <Tooltip title="Edit">
                    <IconButton>
                      <EditIcon />
                    </IconButton>
                  </Tooltip>
                </TableCell>
              </TableRow>
            ))}
            {filtered.length === 0 && (
              <TableRow>
                <TableCell colSpan={8} align="center" sx={{ py: 4 }}>
                  <Typography color="text.secondary">No products found.</Typography>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </Paper>

      {/* Drawer: Product details */}
      <Drawer anchor="right" open={drawerOpen} onClose={() => setDrawerOpen(false)}>
        <Box sx={{ width: { xs: 300, md: 400 }, p: 3 }}>
          {!activeProduct ? (
            <Typography>Loading...</Typography>
          ) : (
            <>
              <Typography variant="h6" sx={{ fontWeight: 800 }}>{activeProduct.name}</Typography>
              <Divider sx={{ my: 2 }} />
              <Typography><b>SKU:</b> {activeProduct.sku}</Typography>
              <Typography><b>Category:</b> {activeProduct.category}</Typography>
              <Typography><b>Stock:</b> {activeProduct.stock}</Typography>
              <Typography><b>Price:</b> ₹{activeProduct.price}</Typography>
              <Typography><b>Status:</b> {activeProduct.status}</Typography>
            </>
          )}
        </Box>
      </Drawer>

      {/* Dialog: Add Product */}
      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)}>
        <DialogTitle>Add Product</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            <TextField label="SKU" value={newProduct.sku} onChange={(e) => setNewProduct({ ...newProduct, sku: e.target.value })} fullWidth />
            <TextField label="Name" value={newProduct.name} onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })} fullWidth />
            <TextField label="Category" value={newProduct.category} onChange={(e) => setNewProduct({ ...newProduct, category: e.target.value })} fullWidth />
            <TextField type="number" label="Stock" value={newProduct.stock} onChange={(e) => setNewProduct({ ...newProduct, stock: e.target.value })} fullWidth />
            <TextField type="number" label="Price" value={newProduct.price} onChange={(e) => setNewProduct({ ...newProduct, price: e.target.value })} fullWidth />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDialogOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleAddProduct}>Add</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}