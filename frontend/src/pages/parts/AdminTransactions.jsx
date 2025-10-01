// src/pages/parts/AdminTransactions.jsx
import React, { useEffect, useMemo, useState } from "react";
import {
  Box,
  Paper,
  Grid,
  Typography,
  Avatar,
  Button,
  IconButton,
  Table,
  TableHead,
  TableBody,
  TableRow,
  TableCell,
  Chip,
  Tooltip,
} from "@mui/material";

import DownloadIcon from "@mui/icons-material/Download";
import RefreshIcon from "@mui/icons-material/Refresh";
import SaveAltIcon from "@mui/icons-material/SaveAlt";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import CancelIcon from "@mui/icons-material/Cancel";
import ReplayIcon from "@mui/icons-material/Replay"; // used as "refund" action icon
import CurrencyRupeeIcon from "@mui/icons-material/CurrencyRupee";

import { saveAs } from "file-saver";

/* -------------------------
   Demo / helper functions
   ------------------------- */

function seedTransactions() {
  const now = Date.now();
  return [
    { id: "T-1001", user: "Sushma", type: "Payment", amount: 1200, status: "Success", method: "UPI", date: new Date(now - 3600 * 1000 * 24 * 1) },
    { id: "T-1002", user: "Ramesh", type: "Refund", amount: 500, status: "Refunded", method: "Wallet", date: new Date(now - 3600 * 1000 * 5) },
    { id: "T-1003", user: "Kiran", type: "Payment", amount: 2400, status: "Pending", method: "Card", date: new Date(now - 3600 * 1000 * 2) },
    { id: "T-1004", user: "Anita", type: "Payment", amount: 780, status: "Success", method: "COD", date: new Date(now - 3600 * 1000 * 48) },
  ];
}

function exportCSV(rows) {
  const cols = ["id","user","type","amount","status","method","date"];
  const header = cols.join(",");
  const body = rows.map(r => cols.map(c => {
    const v = r[c] ?? "";
    const val = c === "date" ? (new Date(r.date)).toLocaleString() : v;
    return `"${String(val).replace(/"/g, '""')}"`;
  }).join(","));
  const csv = [header, ...body].join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  saveAs(blob, `transactions_${Date.now()}.csv`);
}

/* -------------------------
   Component
   ------------------------- */

export default function AdminTransactions() {
  const [transactions, setTransactions] = useState(() => seedTransactions());
  const [filter, setFilter] = useState("all");
  const [autoRefresh, setAutoRefresh] = useState(true);

  // derived counts (for quick KPIs)
  const stats = useMemo(() => {
    const total = transactions.length;
    const pending = transactions.filter(t => t.status === "Pending").length;
    const refunded = transactions.filter(t => t.status === "Refunded").length;
    const revenue = transactions.filter(t => t.status === "Success").reduce((s, t) => s + (t.amount || 0), 0);
    return { total, pending, refunded, revenue };
  }, [transactions]);

  // simulate some live transactions coming in
  useEffect(() => {
    if (!autoRefresh) return;
    const id = setInterval(() => {
      // random chance to create a small transaction
      if (Math.random() > 0.6) {
        const tid = `T-${1000 + Math.floor(Math.random() * 9000)}`;
        const newTx = {
          id: tid,
          user: ["Sunita","Jayant","Manav","Priya"][Math.floor(Math.random() * 4)],
          type: "Payment",
          amount: Math.round(200 + Math.random() * 3000),
          status: Math.random() > 0.6 ? "Pending" : "Success",
          method: ["UPI","Card","Wallet","COD"][Math.floor(Math.random() * 4)],
          date: new Date()
        };
        setTransactions(prev => [newTx, ...prev].slice(0, 60));
      }
    }, 8000);
    return () => clearInterval(id);
  }, [autoRefresh]);

  // actions
  function markSuccess(txId) {
    setTransactions(prev => prev.map(t => t.id === txId ? { ...t, status: "Success" } : t));
  }
  function refundTransaction(txId) {
    // simulate refund processing delay then mark refunded
    setTransactions(prev => prev.map(t => t.id === txId ? { ...t, status: "ProcessingRefund" } : t));
    setTimeout(() => {
      setTransactions(prev => prev.map(t => t.id === txId ? { ...t, status: "Refunded" } : t));
    }, 1500);
  }
  function cancelTransaction(txId) {
    setTransactions(prev => prev.map(t => t.id === txId ? { ...t, status: "Cancelled" } : t));
  }

  const filtered = useMemo(() => {
    if (filter === "all") return transactions;
    return transactions.filter(t => {
      if (filter === "success") return t.status === "Success";
      if (filter === "pending") return t.status === "Pending";
      if (filter === "refunded") return t.status === "Refunded";
      return true;
    });
  }, [transactions, filter]);

  return (
    <Box sx={{ p: { xs: 2, md: 3 }, maxWidth: 1200, mx: "auto" }}>
      {/* header */}
      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 3 }}>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 800 }}>Transactions</Typography>
          <Typography variant="body2" color="text.secondary">
            Real-time transaction stream — monitor payments, refunds and disputes.
          </Typography>
        </Box>

        <Box sx={{ display: "flex", gap: 1, alignItems: "center" }}>
          <Button
            startIcon={<DownloadIcon />}
            variant="outlined"
            onClick={() => exportCSV(filtered)}
            size="small"
          >
            Export view
          </Button>

          <Button
            startIcon={<RefreshIcon />}
            variant="contained"
            onClick={() => {
              // small manual shuffle/refresh
              setTransactions(prev => prev.map(t => ({ ...t })));
            }}
            size="small"
          >
            Refresh
          </Button>

          <Button
            startIcon={<SaveAltIcon />}
            variant={autoRefresh ? "contained" : "outlined"}
            onClick={() => setAutoRefresh(a => !a)}
            size="small"
          >
            {autoRefresh ? "Live" : "Pause"}
          </Button>
        </Box>
      </Box>

      {/* KPI row */}
      <Grid container spacing={2} mb={3}>
        <Grid item xs={12} sm={6} md={3}>
          <Paper sx={{ p: 2, display: "flex", gap: 2, alignItems: "center" }}>
            <Avatar sx={{ bgcolor: "#2563eb" }}><CurrencyRupeeIcon /></Avatar>
            <Box>
              <Typography variant="caption" color="text.secondary">Revenue (successful)</Typography>
              <Typography variant="h6" sx={{ fontWeight: 800 }}>₹{stats.revenue.toLocaleString()}</Typography>
            </Box>
          </Paper>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Paper sx={{ p: 2, display: "flex", gap: 2, alignItems: "center" }}>
            <Avatar sx={{ bgcolor: "#10b981" }}>S</Avatar>
            <Box>
              <Typography variant="caption" color="text.secondary">Total</Typography>
              <Typography variant="h6" sx={{ fontWeight: 800 }}>{stats.total}</Typography>
            </Box>
          </Paper>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Paper sx={{ p: 2, display: "flex", gap: 2, alignItems: "center" }}>
            <Avatar sx={{ bgcolor: "#f59e0b" }}>P</Avatar>
            <Box>
              <Typography variant="caption" color="text.secondary">Pending</Typography>
              <Typography variant="h6" sx={{ fontWeight: 800 }}>{stats.pending}</Typography>
            </Box>
          </Paper>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Paper sx={{ p: 2, display: "flex", gap: 2, alignItems: "center" }}>
            <Avatar sx={{ bgcolor: "#ef4444" }}><ReplayIcon /></Avatar>
            <Box>
              <Typography variant="caption" color="text.secondary">Refunded</Typography>
              <Typography variant="h6" sx={{ fontWeight: 800 }}>{stats.refunded}</Typography>
            </Box>
          </Paper>
        </Grid>
      </Grid>

      {/* Filters + table */}
      <Paper sx={{ p: 2 }}>
        <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 2 }}>
          <Box sx={{ display: "flex", gap: 1 }}>
            <Button variant={filter === "all" ? "contained" : "outlined"} size="small" onClick={() => setFilter("all")}>All</Button>
            <Button variant={filter === "success" ? "contained" : "outlined"} size="small" onClick={() => setFilter("success")}>Success</Button>
            <Button variant={filter === "pending" ? "contained" : "outlined"} size="small" onClick={() => setFilter("pending")}>Pending</Button>
            <Button variant={filter === "refunded" ? "contained" : "outlined"} size="small" onClick={() => setFilter("refunded")}>Refunded</Button>
          </Box>

          <Typography variant="caption" color="text.secondary">Showing {filtered.length} transactions</Typography>
        </Box>

        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell sx={{ fontWeight: 700 }}>Txn ID</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>User</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>Type</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>Amount</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>Method</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>Date</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>Status</TableCell>
              <TableCell align="right" sx={{ fontWeight: 700 }}>Actions</TableCell>
            </TableRow>
          </TableHead>

          <TableBody>
            {filtered.map(tx => (
              <TableRow key={tx.id} hover>
                <TableCell>{tx.id}</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>{tx.user}</TableCell>
                <TableCell>{tx.type}</TableCell>
                <TableCell>₹{tx.amount}</TableCell>
                <TableCell>{tx.method}</TableCell>
                <TableCell>{new Date(tx.date).toLocaleString()}</TableCell>
                <TableCell>
                  <Chip
                    label={tx.status}
                    color={
                      tx.status === "Success" ? "success" :
                      tx.status === "Pending" ? "warning" :
                      tx.status === "Refunded" ? "default" :
                      tx.status === "ProcessingRefund" ? "info" :
                      tx.status === "Cancelled" ? "error" : "default"
                    }
                    size="small"
                  />
                </TableCell>

                <TableCell align="right">
                  {/* actions depend on status */}
                  {tx.status === "Pending" && (
                    <>
                      <Tooltip title="Mark success">
                        <IconButton size="small" onClick={() => markSuccess(tx.id)}><CheckCircleIcon color="success" /></IconButton>
                      </Tooltip>

                      <Tooltip title="Cancel">
                        <IconButton size="small" onClick={() => cancelTransaction(tx.id)}><CancelIcon color="error" /></IconButton>
                      </Tooltip>

                      <Tooltip title="Refund (simulate)">
                        <IconButton size="small" onClick={() => refundTransaction(tx.id)}><ReplayIcon /></IconButton>
                      </Tooltip>
                    </>
                  )}

                  {tx.status === "Success" && (
                    <>
                      <Tooltip title="Refund">
                        <IconButton size="small" onClick={() => refundTransaction(tx.id)}><ReplayIcon /></IconButton>
                      </Tooltip>
                    </>
                  )}

                  {tx.status === "ProcessingRefund" && (
                    <Typography variant="caption" color="text.secondary">Processing...</Typography>
                  )}

                </TableCell>
              </TableRow>
            ))}

            {filtered.length === 0 && (
              <TableRow>
                <TableCell colSpan={8} align="center" sx={{ py: 6 }}>
                  <Typography color="text.secondary">No transactions found for this filter.</Typography>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </Paper>
    </Box>
  );
}