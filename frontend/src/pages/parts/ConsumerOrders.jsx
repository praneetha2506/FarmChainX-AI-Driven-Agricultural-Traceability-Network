// src/pages/parts/ConsumerOrders.jsx
import React, { useEffect, useMemo, useState } from "react";
import {
  Box,
  Paper,
  Typography,
  Grid,
  Button,
  TextField,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  MenuItem,
  Select,
  InputLabel,
  FormControl,
  Snackbar,
  Alert,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  Chip,
  Avatar,
  IconButton,
  Stack,
} from "@mui/material";
import AddShoppingCartIcon from "@mui/icons-material/AddShoppingCart";
import DownloadIcon from "@mui/icons-material/Download";
import PaidIcon from "@mui/icons-material/Paid";
import ReceiptLongIcon from "@mui/icons-material/ReceiptLong";
import CancelIcon from "@mui/icons-material/Cancel";

const LS_ORDERS = "consumer_orders_v1";
const LS_WALLET = "consumer_wallet_balance_v1";

function formatCurrency(v) {
  return `₹${Number(v).toLocaleString()}`;
}

function generateId() {
  return `O-${Math.floor(1000 + Math.random() * 9000)}`;
}

// helper: download CSV
function downloadCSV(filename, headers, rows) {
  const csv = [headers.join(",")]
    .concat(rows.map(r => headers.map(h => `"${(r[h] ?? "").toString().replace(/"/g, '""')}"`).join(",")))
    .join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export default function ConsumerOrders() {
  // wallet (persist)
  const [wallet, setWallet] = useState(() => {
    const raw = localStorage.getItem(LS_WALLET);
    return raw ? Number(raw) : 1500; // default balance
  });

  // orders (persist)
  const [orders, setOrders] = useState(() => {
    const raw = localStorage.getItem(LS_ORDERS);
    if (raw) {
      try { return JSON.parse(raw); } catch (e) { /* ignore */ }
    }
    // seed demo orders
    return [
      { id: "O-3001", product: "Wheat - 25kg", qty: 1, price: 1200, total: 1200, date: "2025-09-16", status: "Delivered", payment: "UPI" },
      { id: "O-3002", product: "Sunflower Oil - 5L", qty: 1, price: 520, total: 520, date: "2025-09-18", status: "Shipped", payment: "Wallet" },
      { id: "O-3003", product: "Moong Dal - 10kg", qty: 1, price: 760, total: 760, date: "2025-09-20", status: "Pending", payment: "COD" },
    ];
  });

  // UI state
  const [tab, setTab] = useState("All");
  const [q, setQ] = useState("");
  const [openNew, setOpenNew] = useState(false);
  const [notif, setNotif] = useState({ open: false, severity: "info", message: "" });

  // new order form
  const [form, setForm] = useState({ product: "", qty: 1, price: 0, payment: "Wallet" });
  const [processingOrderId, setProcessingOrderId] = useState(null);

  // persist orders & wallet
  useEffect(() => {
    localStorage.setItem(LS_ORDERS, JSON.stringify(orders));
  }, [orders]);

  useEffect(() => {
    localStorage.setItem(LS_WALLET, String(wallet));
  }, [wallet]);

  // derived filtered list
  const filtered = useMemo(() => {
    const ql = q.trim().toLowerCase();
    return orders.filter(o => {
      if (tab !== "All" && o.status !== tab) return false;
      if (!ql) return true;
      return (
        o.id.toLowerCase().includes(ql) ||
        (o.product || "").toLowerCase().includes(ql)
      );
    });
  }, [orders, tab, q]);

  // create order
  function placeOrder() {
    if (!form.product || !form.qty || !form.price) {
      setNotif({ open: true, severity: "warning", message: "Please provide product, qty and price." });
      return;
    }

    const total = Number(form.qty) * Number(form.price);
    const id = generateId();
    const date = new Date().toISOString();

    // create order with initial status depending on payment:
    let initialStatus = "Pending";
    if (form.payment === "Wallet") {
      if (wallet < total) {
        setNotif({ open: true, severity: "error", message: "Insufficient wallet balance. Top-up or choose different payment." });
        return;
      } else {
        // deduct immediately and mark Paid -> Processing
        setWallet(w => Number((w - total).toFixed(2)));
        initialStatus = "Processing";
        setNotif({ open: true, severity: "success", message: `Paid ₹${total} from wallet. Order placed.` });
      }
    } else if (form.payment === "UPI") {
      // simulate external payment -> set Processing after simulated success
      initialStatus = "Processing";
      setNotif({ open: true, severity: "info", message: `Payment via UPI simulated. Order placed.` });
    } else {
      // COD
      initialStatus = "Pending";
      setNotif({ open: true, severity: "info", message: `Order placed with Cash on Delivery.` });
    }

    const newOrder = {
      id,
      product: form.product,
      qty: Number(form.qty),
      price: Number(form.price),
      total,
      date,
      status: initialStatus,
      payment: form.payment
    };

    setOrders(prev => [newOrder, ...prev]);
    setOpenNew(false);
    // reset form
    setForm({ product: "", qty: 1, price: 0, payment: "Wallet" });

    // simulate processing -> shipped -> delivered for non-COD quickly to show activity
    if (initialStatus === "Processing") {
      setProcessingOrderId(id);
      setTimeout(() => {
        setOrders(prev => prev.map(o => o.id === id ? { ...o, status: "Shipped" } : o));
        setTimeout(() => {
          setOrders(prev => prev.map(o => o.id === id ? { ...o, status: "Delivered" } : o));
        }, 3500);
      }, 2000);
    }
  }

  function cancelOrder(id) {
    setOrders(prev => prev.map(o => o.id === id ? { ...o, status: "Cancelled" } : o));
    setNotif({ open: true, severity: "info", message: "Order cancelled." });
  }

  function topUp(amount) {
    setWallet(w => Number((w + Number(amount)).toFixed(2)));
    setNotif({ open: true, severity: "success", message: `Wallet topped up by ₹${amount}` });
  }

  // simulate incoming unrelated order/events to create real-time feel
  useEffect(() => {
    const t = setInterval(() => {
      if (Math.random() > 0.7) {
        const id = generateId();
        const sample = {
          id,
          product: ["Wheat - 10kg", "Rice - 5kg", "Pulses - 2kg"][Math.floor(Math.random() * 3)],
          qty: 1,
          price: [420, 260, 180][Math.floor(Math.random() * 3)],
          total: 0,
          date: new Date().toISOString(),
          status: ["Pending", "Processing", "Shipped"][Math.floor(Math.random() * 3)],
          payment: ["UPI", "COD", "Wallet"][Math.floor(Math.random() * 3)],
        };
        sample.total = sample.qty * sample.price;
        setOrders(prev => [sample, ...prev].slice(0, 40)); // cap
      }
    }, 12000);
    return () => clearInterval(t);
  }, []);

  // Export filtered orders as CSV
  function exportOrdersCSV() {
    const headers = ["id", "product", "qty", "total", "status", "payment", "date"];
    downloadCSV("orders_export.csv", headers, filtered.map(o => ({
      id: o.id, product: o.product, qty: o.qty, total: o.total, status: o.status, payment: o.payment, date: o.date
    })));
  }

  return (
    <Box sx={{ p: { xs: 2, md: 4 }, maxWidth: 1100, mx: "auto" }}>
      {/* Header */}
      <Box sx={{ mb: 3, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 800 }}>My Orders</Typography>
          <Typography variant="body2" color="text.secondary">Place orders, pay from wallet and track delivery status in real time.</Typography>
        </Box>

        <Stack direction="row" spacing={2} alignItems="center">
          <Paper sx={{ px: 3, py: 1.5, display: "flex", alignItems: "center", gap: 2 }}>
            <PaidIcon />
            <Box>
              <Typography variant="caption" color="text.secondary">Wallet balance</Typography>
              <Typography sx={{ fontWeight: 800 }}>{formatCurrency(wallet)}</Typography>
            </Box>
          </Paper>

          <Button variant="contained" startIcon={<AddShoppingCartIcon />} onClick={() => setOpenNew(true)}>
            Place order
          </Button>

          <Button variant="outlined" startIcon={<DownloadIcon />} onClick={exportOrdersCSV}>
            Export
          </Button>
        </Stack>
      </Box>

      {/* Filters row */}
      <Grid container spacing={2} mb={2} alignItems="center">
        <Grid item xs={12} md={4}>
          <TextField fullWidth size="small" placeholder="Search by order id or product" value={q} onChange={(e) => setQ(e.target.value)} />
        </Grid>

        <Grid item xs={12} md={4}>
          <FormControl fullWidth size="small">
            <InputLabel>Status</InputLabel>
            <Select label="Status" value={tab} onChange={(e) => setTab(e.target.value)}>
              <MenuItem value="All">All</MenuItem>
              <MenuItem value="Pending">Pending</MenuItem>
              <MenuItem value="Processing">Processing</MenuItem>
              <MenuItem value="Shipped">Shipped</MenuItem>
              <MenuItem value="Delivered">Delivered</MenuItem>
              <MenuItem value="Cancelled">Cancelled</MenuItem>
            </Select>
          </FormControl>
        </Grid>

        <Grid item xs={12} md={4} sx={{ display: "flex", justifyContent: "flex-end", gap: 1 }}>
          <Button onClick={() => topUp(500)} variant="contained">Top-up +₹500</Button>
          <Button onClick={() => topUp(1000)} variant="outlined">Top-up +₹1000</Button>
        </Grid>
      </Grid>

      {/* Orders table */}
      <Paper sx={{ p: 1 }}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Order</TableCell>
              <TableCell>Items</TableCell>
              <TableCell>Amount</TableCell>
              <TableCell>Date</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Payment</TableCell>
              <TableCell align="right">Actions</TableCell>
            </TableRow>
          </TableHead>

          <TableBody>
            {filtered.map(o => (
              <TableRow key={o.id}>
                <TableCell>
                  <Stack direction="row" spacing={1} alignItems="center">
                    <Avatar sx={{ bgcolor: "#2563eb" }}>{o.product?.[0] ?? "P"}</Avatar>
                    <Box>
                      <Typography sx={{ fontWeight: 700 }}>{o.id}</Typography>
                      <Typography variant="caption" color="text.secondary">{o.product}</Typography>
                    </Box>
                  </Stack>
                </TableCell>

                <TableCell>{o.qty} × ₹{o.price ?? (o.total / (o.qty || 1)).toFixed(2)}</TableCell>
                <TableCell>{formatCurrency(o.total)}</TableCell>
                <TableCell>{new Date(o.date).toLocaleString()}</TableCell>

                <TableCell>
                  <Chip
                    label={o.status}
                    color={
                      o.status === "Delivered" ? "success" :
                      o.status === "Shipped" ? "info" :
                      o.status === "Processing" ? "primary" :
                      o.status === "Pending" ? "warning" :
                      o.status === "Cancelled" ? "error" : "default"
                    }
                    size="small"
                  />
                </TableCell>

                <TableCell>{o.payment}</TableCell>

                <TableCell align="right">
                  <Button size="small" onClick={() => {
                    // simulate invoice download (small JSON)
                    const blob = new Blob([JSON.stringify(o, null, 2)], { type: "application/json" });
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement("a");
                    a.href = url;
                    a.download = `${o.id}_invoice.json`;
                    a.click();
                    URL.revokeObjectURL(url);
                  }} startIcon={<ReceiptLongIcon />}>Invoice</Button>

                  {o.status === "Pending" && (
                    <Button size="small" color="error" startIcon={<CancelIcon />} onClick={() => cancelOrder(o.id)}>Cancel</Button>
                  )}
                </TableCell>
              </TableRow>
            ))}

            {filtered.length === 0 && (
              <TableRow>
                <TableCell colSpan={7} align="center" sx={{ py: 6, color: "text.secondary" }}>No orders found</TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </Paper>

      {/* New Order dialog */}
      <Dialog open={openNew} onClose={() => setOpenNew(false)} fullWidth maxWidth="sm">
        <DialogTitle>Place new order</DialogTitle>
        <DialogContent dividers>
          <Grid container spacing={2}>
            <Grid item xs={12}>
              <TextField
                label="Product name"
                fullWidth
                value={form.product}
                onChange={(e) => setForm(f => ({ ...f, product: e.target.value }))}
              />
            </Grid>

            <Grid item xs={6}>
              <TextField
                label="Quantity"
                type="number"
                fullWidth
                value={form.qty}
                onChange={(e) => setForm(f => ({ ...f, qty: Math.max(1, Number(e.target.value)) }))}
              />
            </Grid>

            <Grid item xs={6}>
              <TextField
                label="Price per unit"
                type="number"
                fullWidth
                value={form.price}
                onChange={(e) => setForm(f => ({ ...f, price: Number(e.target.value) }))}
              />
            </Grid>

            <Grid item xs={12}>
              <FormControl fullWidth>
                <InputLabel>Payment method</InputLabel>
                <Select value={form.payment} label="Payment method" onChange={(e) => setForm(f => ({ ...f, payment: e.target.value }))}>
                  <MenuItem value="Wallet">Wallet</MenuItem>
                  <MenuItem value="UPI">UPI (simulated)</MenuItem>
                  <MenuItem value="COD">Cash on Delivery</MenuItem>
                </Select>
              </FormControl>
            </Grid>

            <Grid item xs={12}>
              <Paper sx={{ p: 2 }}>
                <Typography variant="body2" color="text.secondary">Order summary</Typography>
                <Stack direction="row" spacing={2} alignItems="center" justifyContent="space-between" sx={{ mt: 1 }}>
                  <Typography sx={{ fontWeight: 700 }}>{form.product || "—"}</Typography>
                  <Typography>{form.qty} × ₹{form.price} = <strong>{formatCurrency(Number(form.qty) * Number(form.price) || 0)}</strong></Typography>
                </Stack>

                {form.payment === "Wallet" && (
                  <Typography variant="caption" color={wallet < (form.qty * form.price) ? "error" : "text.secondary"}>
                    Wallet balance: {formatCurrency(wallet)} {wallet < (form.qty * form.price) ? " — insufficient" : ""}
                  </Typography>
                )}
              </Paper>
            </Grid>
          </Grid>
        </DialogContent>

        <DialogActions>
          <Button onClick={() => setOpenNew(false)}>Cancel</Button>
          <Button variant="contained" onClick={placeOrder}>Confirm & Pay</Button>
        </DialogActions>
      </Dialog>

      {/* Snackbar notifications */}
      <Snackbar open={notif.open} autoHideDuration={3500} onClose={() => setNotif(n => ({ ...n, open: false }))}>
        <Alert severity={notif.severity} onClose={() => setNotif(n => ({ ...n, open: false }))}>
          {notif.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}