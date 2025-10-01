// src/pages/parts/RetailerOrders.jsx
import React, { useEffect, useMemo, useState } from "react";
import {
  Box, Paper, Typography, Grid, Button, IconButton, TextField,
  Select, MenuItem, FormControl, InputLabel, Chip, Table, TableHead,
  TableBody, TableRow, TableCell, Checkbox, TablePagination, Drawer,
  List, ListItem, ListItemText, Divider, Stack, Tooltip, Avatar
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import DownloadIcon from "@mui/icons-material/Download";
import RefreshIcon from "@mui/icons-material/Refresh";
import VisibilityIcon from "@mui/icons-material/Visibility";
import LocalShippingIcon from "@mui/icons-material/LocalShipping";
import CancelIcon from "@mui/icons-material/Cancel";
import FileDownloadIcon from "@mui/icons-material/FileDownload";
import FilterListIcon from "@mui/icons-material/FilterList";
import TrendingUpIcon from "@mui/icons-material/TrendingUp";
import { format } from "date-fns";

/* Helper: CSV export */
function arrayToCSV(rows, columns) {
  const header = columns.join(",");
  const body = rows.map(r => columns.map(c => {
    const v = r[c] ?? "";
    if (typeof v === "string" && v.includes(",")) return `"${v.replace(/"/g, '""')}"`;
    return v;
  }).join(","));
  return [header, ...body].join("\n");
}

/* status color mapping for MUI Chip */
const statusColor = (s) => {
  if (s === "Delivered") return "success";
  if (s === "Pending") return "warning";
  if (s === "Shipped") return "info";
  if (s === "Cancelled") return "error";
  return "default";
};

/* mock initial orders */
function seedOrders() {
  return [
    { id: "O1001", buyer: "Consumer A", amount: 1200, status: "Delivered", items: [{ name: "Rice", qty: 20 }], date: new Date(Date.now() - 1000 * 60 * 60 * 24 * 2), address: "Amalapuram", payment: "UPI" },
    { id: "O1002", buyer: "Consumer B", amount: 890, status: "Pending", items: [{ name: "Pulses", qty: 10 }], date: new Date(Date.now() - 1000 * 60 * 60 * 24 * 1), address: "Kakinada", payment: "COD" },
    { id: "O1003", buyer: "Retailer Y", amount: 420, status: "Shipped", items: [{ name: "Oil", qty: 50 }], date: new Date(Date.now() - 1000 * 60 * 60 * 5), address: "Rajahmundry", payment: "Online" },
  ];
}

export default function RetailerOrders() {
  const [orders, setOrders] = useState(seedOrders());
  const [q, setQ] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [sortBy, setSortBy] = useState("newest");
  const [selected, setSelected] = useState([]);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(6);

  // drawer state for order details
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [activeOrder, setActiveOrder] = useState(null);

  // Derived stats (must be defined before render usage)
  const stats = useMemo(() => {
    const total = orders.length;
    const pending = orders.filter(o => o.status === "Pending").length;
    const shipped = orders.filter(o => o.status === "Shipped").length;
    const delivered = orders.filter(o => o.status === "Delivered").length;
    return { total, pending, shipped, delivered };
  }, [orders]);

  // search+filter+sort results
  const filtered = useMemo(() => {
    let arr = orders.slice();
    if (q.trim()) {
      const QQ = q.trim().toLowerCase();
      arr = arr.filter(o =>
        o.id.toLowerCase().includes(QQ) ||
        o.buyer.toLowerCase().includes(QQ) ||
        (o.address || "").toLowerCase().includes(QQ)
      );
    }
    if (statusFilter !== "All") {
      arr = arr.filter(o => o.status === statusFilter);
    }
    if (sortBy === "newest") arr.sort((a, b) => b.date - a.date);
    if (sortBy === "oldest") arr.sort((a, b) => a.date - b.date);
    if (sortBy === "amount_desc") arr.sort((a, b) => b.amount - a.amount);
    return arr;
  }, [orders, q, statusFilter, sortBy]);

  // pagination slice
  const pageSlice = useMemo(() => {
    const start = page * rowsPerPage;
    return filtered.slice(start, start + rowsPerPage);
  }, [filtered, page, rowsPerPage]);

  // select toggle
  const toggleSelect = (id) => {
    setSelected(s => s.includes(id) ? s.filter(x => x !== id) : [...s, id]);
  };

  const toggleSelectAll = (checked) => {
    if (checked) {
      setSelected(pageSlice.map(r => r.id));
    } else {
      setSelected([]);
    }
  };

  // actions: mark shipped/delivered/cancel
  const updateStatus = (id, newStatus) => {
    setOrders(prev => prev.map(o => o.id === id ? { ...o, status: newStatus } : o));
  };

  // bulk export
  const exportSelectedCSV = () => {
    const rows = orders.filter(o => selected.includes(o.id));
    if (!rows.length) {
      alert("Select some orders first.");
      return;
    }
    const csv = arrayToCSV(rows, ["id", "buyer", "amount", "status", "date", "address", "payment"]);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "orders_export.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  // export all (current filtered view)
  const exportAllCSV = () => {
    const csv = arrayToCSV(filtered, ["id", "buyer", "amount", "status", "date", "address", "payment"]);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "orders_export_filtered.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  // simulate real-time new orders arriving every 25s (demo)
  useEffect(() => {
    const timer = setInterval(() => {
      const id = `O${Math.floor(1000 + Math.random() * 9000)}`;
      const newOrder = {
        id,
        buyer: ["New Consumer", "Walk-in", "Bulk Buyer"][Math.floor(Math.random() * 3)],
        amount: Math.floor(200 + Math.random() * 4000),
        status: "Pending",
        items: [{ name: "Rice", qty: Math.floor(5 + Math.random() * 50) }],
        date: new Date(),
        address: "Live location",
        payment: Math.random() > 0.5 ? "Online" : "COD",
      };
      setOrders(prev => [newOrder, ...prev]);
      console.info("New order arrived:", newOrder.id);
    }, 25000);
    return () => clearInterval(timer);
  }, []);

  // open details drawer
  const openDetails = (order) => {
    setActiveOrder(order);
    setDrawerOpen(true);
  };

  return (
    <Box sx={{ p: { xs: 2, md: 4 }, maxWidth: 1200, mx: "auto" }}>
      {/* Header + actions */}
      <Box sx={{ display: "flex", justifyContent: "space-between", mb: 3 }}>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 800 }}>Orders</Typography>
          <Typography variant="body2" color="text.secondary">Manage incoming orders, track status & export data</Typography>
        </Box>

        <Box sx={{ display: "flex", gap: 1, alignItems: "center" }}>
          <Button startIcon={<DownloadIcon />} variant="outlined" onClick={exportAllCSV}>Export view</Button>
          <Button startIcon={<RefreshIcon />} variant="contained" onClick={() => setOrders(seedOrders())}>Reset demo</Button>
        </Box>
      </Box>

      {/* Quick Stats row (uses stats defined above) */}
      <Grid container spacing={2} mb={2}>
        <Grid item xs={12} md={3}>
          <Paper sx={{ p: 2 }}>
            <Box sx={{ display: "flex", gap: 2, alignItems: "center" }}>
              <Avatar sx={{ bgcolor: "#2563eb", width: 56, height: 56 }}><DownloadIcon /></Avatar>
              <Box>
                <Typography variant="caption" color="text.secondary">Total orders</Typography>
                <Typography variant="h5" sx={{ fontWeight: 800 }}>{stats.total}</Typography>
              </Box>
            </Box>
          </Paper>
        </Grid>

        <Grid item xs={12} md={3}>
          <Paper sx={{ p: 2 }}>
            <Box sx={{ display: "flex", gap: 2, alignItems: "center" }}>
              <Avatar sx={{ bgcolor: "#f59e0b", width: 56, height: 56 }}><RefreshIcon /></Avatar>
              <Box>
                <Typography variant="caption" color="text.secondary">Pending</Typography>
                <Typography variant="h5" sx={{ fontWeight: 800, color: (stats.pending ? "warning.main" : "text.primary") }}>{stats.pending}</Typography>
              </Box>
            </Box>
          </Paper>
        </Grid>

        <Grid item xs={12} md={3}>
          <Paper sx={{ p: 2 }}>
            <Box sx={{ display: "flex", gap: 2, alignItems: "center" }}>
              <Avatar sx={{ bgcolor: "#0ea5e9", width: 56, height: 56 }}><LocalShippingIcon /></Avatar>
              <Box>
                <Typography variant="caption" color="text.secondary">Shipped</Typography>
                <Typography variant="h5" sx={{ fontWeight: 800, color: "info.main" }}>{stats.shipped}</Typography>
              </Box>
            </Box>
          </Paper>
        </Grid>

        <Grid item xs={12} md={3}>
          <Paper sx={{ p: 2 }}>
            <Box sx={{ display: "flex", gap: 2, alignItems: "center" }}>
              <Avatar sx={{ bgcolor: "#16a34a", width: 56, height: 56 }}><TrendingUpIcon /></Avatar>
              <Box>
                <Typography variant="caption" color="text.secondary">Delivered</Typography>
                <Typography variant="h5" sx={{ fontWeight: 800, color: "success.main" }}>{stats.delivered}</Typography>
              </Box>
            </Box>
          </Paper>
        </Grid>
      </Grid>

      {/* Controls */}
      <Paper sx={{ p: 2, mb: 2 }}>
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} md={4}>
            <Box sx={{ display: "flex", gap: 1 }}>
              <TextField
                size="small"
                fullWidth
                placeholder="Search by id, buyer or address"
                value={q}
                onChange={e => setQ(e.target.value)}
                InputProps={{ startAdornment: <SearchIcon sx={{ mr: 1 }} /> }}
              />
            </Box>
          </Grid>

          <Grid item xs={6} md={3}>
            <FormControl fullWidth size="small">
              <InputLabel>Status</InputLabel>
              <Select label="Status" value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
                <MenuItem value="All">All</MenuItem>
                <MenuItem value="Pending">Pending</MenuItem>
                <MenuItem value="Shipped">Shipped</MenuItem>
                <MenuItem value="Delivered">Delivered</MenuItem>
                <MenuItem value="Cancelled">Cancelled</MenuItem>
              </Select>
            </FormControl>
          </Grid>

          <Grid item xs={6} md={2}>
            <FormControl fullWidth size="small">
              <InputLabel>Sort</InputLabel>
              <Select label="Sort" value={sortBy} onChange={e => setSortBy(e.target.value)}>
                <MenuItem value="newest">Newest</MenuItem>
                <MenuItem value="oldest">Oldest</MenuItem>
                <MenuItem value="amount_desc">Amount (high → low)</MenuItem>
              </Select>
            </FormControl>
          </Grid>

          <Grid item xs={12} md={3} sx={{ display: "flex", justifyContent: "flex-end", gap: 1 }}>
            <Button variant="outlined" onClick={exportSelectedCSV} startIcon={<FileDownloadIcon />}>Export selected</Button>
            <Button
              variant="contained"
              onClick={() => {
                setOrders(prev => prev.map(o => selected.includes(o.id) ? { ...o, status: "Shipped" } : o));
                setSelected([]);
              }}
            >
              Mark Shipped
            </Button>
          </Grid>
        </Grid>
      </Paper>

      {/* Table */}
      <Paper sx={{ overflow: "hidden" }}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell padding="checkbox">
                <Checkbox
                  checked={selected.length > 0 && selected.length === pageSlice.length && pageSlice.length > 0}
                  indeterminate={selected.length > 0 && selected.length < pageSlice.length}
                  onChange={(e) => toggleSelectAll(e.target.checked)}
                />
              </TableCell>
              <TableCell><Typography sx={{ fontWeight: 700 }}>Order</Typography></TableCell>
              <TableCell><Typography sx={{ fontWeight: 700 }}>Buyer</Typography></TableCell>
              <TableCell><Typography sx={{ fontWeight: 700 }}>Amount</Typography></TableCell>
              <TableCell><Typography sx={{ fontWeight: 700 }}>Date</Typography></TableCell>
              <TableCell><Typography sx={{ fontWeight: 700 }}>Status</Typography></TableCell>
              <TableCell align="right"><Typography sx={{ fontWeight: 700 }}>Actions</Typography></TableCell>
            </TableRow>
          </TableHead>

          <TableBody>
            {pageSlice.map(row => (
              <TableRow key={row.id} hover>
                <TableCell padding="checkbox">
                  <Checkbox checked={selected.includes(row.id)} onChange={() => toggleSelect(row.id)} />
                </TableCell>

                <TableCell>
                  <Stack direction="column">
                    <Typography sx={{ fontWeight: 700 }}>{row.id}</Typography>
                    <Typography variant="caption" color="text.secondary">{row.payment} • {row.address}</Typography>
                  </Stack>
                </TableCell>

                <TableCell>
                  <Typography sx={{ fontWeight: 700 }}>{row.buyer}</Typography>
                </TableCell>

                <TableCell>₹{row.amount}</TableCell>

                <TableCell>{format(new Date(row.date), "dd MMM yyyy, hh:mm a")}</TableCell>

                <TableCell>
                  <Chip label={row.status} color={statusColor(row.status)} />
                </TableCell>

                <TableCell align="right">
                  <Tooltip title="View details"><IconButton onClick={() => openDetails(row)}><VisibilityIcon /></IconButton></Tooltip>

                  {row.status === "Pending" && (
                    <Tooltip title="Mark shipped">
                      <IconButton onClick={() => updateStatus(row.id, "Shipped")} color="info"><LocalShippingIcon /></IconButton>
                    </Tooltip>
                  )}

                  {row.status !== "Cancelled" && (
                    <Tooltip title="Cancel order">
                      <IconButton onClick={() => updateStatus(row.id, "Cancelled")} color="error"><CancelIcon /></IconButton>
                    </Tooltip>
                  )}
                </TableCell>
              </TableRow>
            ))}

            {pageSlice.length === 0 && (
              <TableRow>
                <TableCell colSpan={7} align="center" sx={{ py: 6 }}>
                  <Typography color="text.secondary">No orders found — try a different filter or search.</Typography>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>

        <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", p: 2 }}>
          <Typography variant="caption" color="text.secondary">Showing {filtered.length} orders</Typography>
          <TablePagination
            component="div"
            count={filtered.length}
            page={page}
            onPageChange={(e, p) => setPage(p)}
            rowsPerPage={rowsPerPage}
            onRowsPerPageChange={e => { setRowsPerPage(parseInt(e.target.value, 10)); setPage(0); }}
            rowsPerPageOptions={[5, 6, 10, 20]}
          />
        </Box>
      </Paper>

      {/* Drawer: Order details */}
      <Drawer anchor="right" open={drawerOpen} onClose={() => setDrawerOpen(false)}>
        <Box sx={{ width: { xs: 320, md: 480 }, p: 3 }}>
          {!activeOrder ? (
            <Typography>Loading...</Typography>
          ) : (
            <>
              <Box sx={{ display: "flex", justifyContent: "space-between", mb: 2 }}>
                <Typography variant="h6" sx={{ fontWeight: 800 }}>{activeOrder.id}</Typography>
                <Chip label={activeOrder.status} color={statusColor(activeOrder.status)} />
              </Box>

              <Typography variant="subtitle2" color="text.secondary">Buyer</Typography>
              <Typography sx={{ fontWeight: 700 }}>{activeOrder.buyer}</Typography>
              <Typography variant="body2" color="text.secondary">{activeOrder.address}</Typography>

              <Divider sx={{ my: 2 }} />

              <Typography variant="subtitle2" color="text.secondary">Items</Typography>
              <List dense>
                {activeOrder.items.map((it, idx) => (
                  <ListItem key={idx}>
                    <ListItemText primary={`${it.name} × ${it.qty}`} secondary={it.note || ""} />
                  </ListItem>
                ))}
              </List>

              <Divider sx={{ my: 2 }} />

              <Typography variant="subtitle2" color="text.secondary">Payment</Typography>
              <Typography>{activeOrder.payment} • ₹{activeOrder.amount}</Typography>

              <Divider sx={{ my: 2 }} />

              <Typography variant="subtitle2" color="text.secondary">Timeline</Typography>
              <List>
                <ListItem><ListItemText primary="Order placed" secondary={format(new Date(activeOrder.date), "dd MMM yyyy, hh:mm a")} /></ListItem>
                {activeOrder.status !== "Pending" && <ListItem><ListItemText primary={activeOrder.status} /></ListItem>}
              </List>

              <Box sx={{ display: "flex", gap: 1, mt: 2 }}>
                {activeOrder.status === "Pending" && <Button variant="contained" onClick={() => { updateStatus(activeOrder.id, "Shipped"); setActiveOrder(o => ({ ...o, status: "Shipped" })); }}>Mark shipped</Button>}
                {activeOrder.status !== "Delivered" && <Button variant="outlined" color="error" onClick={() => { updateStatus(activeOrder.id, "Cancelled"); setActiveOrder(o => ({ ...o, status: "Cancelled" })); }}>Cancel</Button>}
              </Box>
            </>
          )}
        </Box>
      </Drawer>
    </Box>
  );
}