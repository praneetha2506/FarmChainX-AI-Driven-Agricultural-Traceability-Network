// src/pages/parts/RetailerOverview.jsx
import React, { useMemo, useState, useCallback } from "react";
import {
  Box,
  Paper,
  Typography,
  Grid,
  Avatar,
  Chip,
  List,
  ListItem,
  ListItemText,
  ListItemAvatar,
  Divider,
  Button,
  TextField,
  IconButton,
  Tooltip,
  Stack,
  Snackbar,
  Alert,
} from "@mui/material";
import Inventory2Icon from "@mui/icons-material/Inventory2";
import PeopleIcon from "@mui/icons-material/People";
import TrendingUpIcon from "@mui/icons-material/TrendingUp";
import RefreshIcon from "@mui/icons-material/Refresh";
import DownloadIcon from "@mui/icons-material/Download";
import VisibilityIcon from "@mui/icons-material/Visibility";
import AccessTimeIcon from "@mui/icons-material/AccessTime";

import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Tooltip as ChartTooltip,
  Legend,
  Title,
} from "chart.js";
import { Line, Bar } from "react-chartjs-2";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ChartTooltip,
  Legend,
  Title
);

function StatCard({ title, value, icon, color, smallChart }) {
  return (
    <Paper sx={{ p: 2, display: "flex", alignItems: "center", gap: 2 }}>
      <Avatar sx={{ bgcolor: color, width: 56, height: 56 }}>{icon}</Avatar>
      <Box sx={{ flex: 1 }}>
        <Typography variant="caption" color="text.secondary">
          {title}
        </Typography>
        <Typography variant="h6" sx={{ fontWeight: 700 }}>
          {value}
        </Typography>
        {smallChart && <Box sx={{ mt: 1 }}>{smallChart}</Box>}
      </Box>
    </Paper>
  );
}

function downloadCSV(rows, filename = "export.csv") {
  const csv = rows.map((r) => r.map((v) => `"${(v ?? "").toString().replace(/"/g, '""')}"`).join(",")).join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export default function RetailerOverview() {
  // demo data — replace with API responses later
  const [orders, setOrders] = useState([
    { id: "O001", buyer: "Consumer A", amount: 1200, status: "Delivered" },
    { id: "O002", buyer: "Consumer B", amount: 890, status: "Pending" },
    { id: "O003", buyer: "Retailer Y", amount: 420, status: "Shipped" },
  ]);

  const [inventory, setInventory] = useState([
    { product: "Rice", units: 200, alert: "low" },
    { product: "Wheat", units: 300, alert: "ok" },
    { product: "Pulses", units: 150, alert: "ok" },
    { product: "Oil", units: 400, alert: "surplus" },
    { product: "Spices", units: 220, alert: "ok" },
  ]);

  const [inventoryTotal] = useState(1707);
  const [customers] = useState(329);
  const [revenue] = useState(53904);
  const [lastUpdated, setLastUpdated] = useState(new Date());
  const [orderFilter, setOrderFilter] = useState("");
  const [snack, setSnack] = useState({ open: false, severity: "success", msg: "" });

  // sparkline (mini)
  const sparkData = useMemo(
    () => ({
      labels: ["-6", "-5", "-4", "-3", "-2", "-1", "0"],
      datasets: [
        {
          data: [48000, 49000, 47500, 50000, 52000, 53500, revenue],
          borderColor: "#16a34a",
          backgroundColor: "rgba(16,163,74,0.06)",
          tension: 0.3,
          pointRadius: 0,
        },
      ],
    }),
    [revenue]
  );

  const lineData = useMemo(
    () => ({
      labels: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
      datasets: [
        {
          label: "Sales (₹)",
          data: [320, 450, 390, 610, 500, 700, 400],
          borderColor: "#2563eb",
          backgroundColor: "rgba(37,99,235,0.12)",
          tension: 0.3,
          pointRadius: 3,
        },
      ],
    }),
    []
  );

  const barData = useMemo(
    () => ({
      labels: inventory.map((i) => i.product),
      datasets: [
        {
          label: "Stock units",
          data: inventory.map((i) => i.units),
          backgroundColor: ["#60a5fa", "#34d399", "#f97316", "#f59e0b", "#a78bfa"],
        },
      ],
    }),
    [inventory]
  );

  const chartOptions = {
    responsive: true,
    plugins: { legend: { display: false } },
    scales: {
      x: { grid: { display: false } },
      y: { beginAtZero: true },
    },
  };

  // filter orders by id/buyer/status
  const filteredOrders = orders.filter(
    (o) =>
      o.id.toLowerCase().includes(orderFilter.toLowerCase()) ||
      o.buyer.toLowerCase().includes(orderFilter.toLowerCase()) ||
      o.status.toLowerCase().includes(orderFilter.toLowerCase())
  );

  const handleRefresh = useCallback(() => {
    setLastUpdated(new Date());
    setSnack({ open: true, severity: "info", msg: "Refreshed demo data" });
    // TODO: call API to refresh orders/inventory
  }, []);

  const handleExportOrders = useCallback(() => {
    const rows = [["Order ID", "Buyer", "Amount", "Status"]];
    orders.forEach((o) => rows.push([o.id, o.buyer, o.amount, o.status]));
    downloadCSV(rows, "orders-export.csv");
  }, [orders]);

  const handleViewAllOrders = useCallback(() => {
    // navigate to orders page if you have route; otherwise show list
    // e.g., use navigate("/retailer/orders") when route exists
    setSnack({ open: true, severity: "info", msg: "Open 'All Orders' page (configure route)" });
  }, []);

  const handleReorderLowItems = useCallback(() => {
    // Find low items and bump their units — demo behaviour
    setInventory((prev) =>
      prev.map((it) => (it.alert === "low" ? { ...it, units: it.units + 200, alert: "ok" } : it))
    );
    setSnack({ open: true, severity: "success", msg: "Low items reordered — inventory updated (demo)" });
  }, []);

  const handleCloseSnack = () => setSnack((s) => ({ ...s, open: false }));

  const handleExportInventory = useCallback(() => {
    const rows = [["Product", "Units"], ...inventory.map((i) => [i.product, i.units])];
    downloadCSV(rows, "inventory-export.csv");
  }, [inventory]);

  return (
    <Box sx={{ width: "100%", maxWidth: 1200, mx: "auto", pb: 6 }}>
      {/* Header + actions */}
      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 3 }}>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 800 }}>
            Retailer Dashboard
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Overview of inventory, orders and sales insights
          </Typography>
        </Box>

        <Stack direction="row" spacing={1} alignItems="center">
          <Typography variant="caption" color="text.secondary" sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
            <AccessTimeIcon sx={{ fontSize: 16 }} /> Updated: {lastUpdated.toLocaleString()}
          </Typography>

          <Tooltip title="Refresh demo data">
            <IconButton color="primary" onClick={handleRefresh}>
              <RefreshIcon />
            </IconButton>
          </Tooltip>

          <Button variant="contained" startIcon={<DownloadIcon />} onClick={handleExportOrders}>
            Export Orders
          </Button>

          <Button variant="outlined" onClick={handleViewAllOrders}>
            View all orders
          </Button>
        </Stack>
      </Box>

      {/* Stats row */}
      <Grid container spacing={2} mb={2}>
        <Grid item xs={12} sm={6} md={4}>
          <StatCard title="Total units in stock" value={inventoryTotal} icon={<Inventory2Icon />} color="#2563eb" />
        </Grid>

        <Grid item xs={12} sm={6} md={4}>
          <StatCard title="Active customers" value={customers} icon={<PeopleIcon />} color="#7c3aed" />
        </Grid>

        <Grid item xs={12} sm={12} md={4}>
          <StatCard
            title="Monthly revenue"
            value={`₹${revenue.toLocaleString()}`}
            icon={<TrendingUpIcon />}
            color="#16a34a"
            smallChart={
              <Box sx={{ width: "100%", height: 44 }}>
                <Line
                  data={sparkData}
                  options={{
                    maintainAspectRatio: false,
                    plugins: { legend: { display: false }, tooltip: { enabled: false } },
                    scales: { x: { display: false }, y: { display: false } },
                  }}
                />
              </Box>
            }
          />
        </Grid>
      </Grid>

      {/* Charts row */}
      <Grid container spacing={2} mb={2}>
        <Grid item xs={12} md={8}>
          <Paper sx={{ p: 2, height: "100%" }}>
            <Typography variant="h6" mb={1}>
              This week's sales
            </Typography>
            <Box sx={{ height: 260 }}>
              <Line data={lineData} options={chartOptions} />
            </Box>
          </Paper>
        </Grid>

        <Grid item xs={12} md={4}>
          <Paper sx={{ p: 2 }}>
            <Typography variant="h6" mb={1}>
              Stock by product
            </Typography>
            <Box sx={{ height: 260 }}>
              <Bar data={barData} options={chartOptions} />
            </Box>

            <Box sx={{ display: "flex", gap: 1, mt: 2 }}>
              <Button size="small" variant="outlined" onClick={handleExportInventory}>
                Export inventory
              </Button>
              <Button size="small" variant="contained" onClick={handleReorderLowItems}>
                Reorder low items
              </Button>
            </Box>
          </Paper>
        </Grid>
      </Grid>

      {/* Orders + Alerts */}
      <Grid container spacing={2}>
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 2 }}>
            <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 1 }}>
              <Typography variant="h6">Recent Orders</Typography>
              <TextField
                size="small"
                placeholder="Search orders (id, buyer, status)"
                value={orderFilter}
                onChange={(e) => setOrderFilter(e.target.value)}
                sx={{ width: 300 }}
              />
            </Box>

            <List disablePadding>
              {filteredOrders.map((o, idx) => (
                <React.Fragment key={o.id}>
                  <ListItem
                    secondaryAction={
                      <Stack direction="row" spacing={1} alignItems="center">
                        <Chip
                          size="small"
                          label={o.status}
                          color={o.status === "Delivered" ? "success" : o.status === "Pending" ? "warning" : "info"}
                        />
                        <Tooltip title="View order (demo)">
                          <IconButton size="small" onClick={() => setSnack({ open: true, severity: "info", msg: `Open order ${o.id} (demo)` })}>
                            <VisibilityIcon />
                          </IconButton>
                        </Tooltip>
                      </Stack>
                    }
                    sx={{ py: 1.2 }}
                  >
                    <ListItemAvatar>
                      <Avatar sx={{ bgcolor: "#2563eb" }}>{o.buyer[0]}</Avatar>
                    </ListItemAvatar>

                    <ListItemText
                      primary={<Typography sx={{ fontWeight: 600 }}>{`${o.id} — ${o.buyer}`}</Typography>}
                      secondary={`Amount: ₹${o.amount}`}
                    />
                  </ListItem>
                  {idx < filteredOrders.length - 1 && <Divider />}
                </React.Fragment>
              ))}

              {filteredOrders.length === 0 && (
                <Box sx={{ p: 2 }}>
                  <Typography color="text.secondary">No orders found.</Typography>
                </Box>
              )}
            </List>
          </Paper>
        </Grid>

        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 2 }}>
            <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 1 }}>
              <Typography variant="h6">Inventory Alerts</Typography>
              <Stack direction="row" spacing={1}>
                <Button size="small" onClick={() => setSnack({ open: true, severity: "info", msg: "Open inventory page (demo)" })}>
                  View inventory
                </Button>
                <Button size="small" variant="outlined" onClick={handleReorderLowItems}>
                  Reorder
                </Button>
              </Stack>
            </Box>

            <Box sx={{ display: "grid", gap: 1 }}>
              {inventory.map((it) => (
                <Box key={it.product} sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <Typography>
                    {it.product} — <Typography component="span" color="text.secondary">{it.units} units</Typography>
                  </Typography>
                  <Chip
                    label={it.alert === "low" ? "Reorder" : it.alert === "ok" ? "OK" : "Surplus"}
                    color={it.alert === "low" ? "warning" : it.alert === "ok" ? "success" : "info"}
                  />
                </Box>
              ))}
            </Box>
          </Paper>
        </Grid>
      </Grid>

      {/* Snackbar for feedback */}
      <Snackbar open={snack.open} autoHideDuration={3000} onClose={handleCloseSnack} anchorOrigin={{ vertical: "bottom", horizontal: "center" }}>
        <Alert onClose={handleCloseSnack} severity={snack.severity} sx={{ width: "100%" }}>
          {snack.msg}
        </Alert>
      </Snackbar>
    </Box>
  );
}