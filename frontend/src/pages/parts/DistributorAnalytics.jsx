// src/pages/parts/DistributorAnalytics.jsx
import React, { useEffect, useMemo, useState } from "react";
import {
  Box,
  Grid,
  Paper,
  Typography,
  Avatar,
  Button,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Divider,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  Chip,
  Stack,
  Tooltip
} from "@mui/material";
import DownloadIcon from "@mui/icons-material/Download";
import RefreshIcon from "@mui/icons-material/Refresh";
import TrendingUpIcon from "@mui/icons-material/TrendingUp";
import Inventory2Icon from "@mui/icons-material/Inventory2";
import LocalShippingIcon from "@mui/icons-material/LocalShipping";
import MonetizationOnIcon from "@mui/icons-material/MonetizationOn";

import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Tooltip as ChartTooltip,
  Legend,
  Title,
} from "chart.js";
import { Line, Bar, Doughnut } from "react-chartjs-2";
import { saveAs } from "file-saver";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  ChartTooltip,
  Legend,
  Title
);

// small helper to CSV
function toCSV(rows, cols) {
  const header = cols.join(",");
  const lines = rows.map(r => cols.map(c => {
    const v = r[c] ?? "";
    if (typeof v === "string" && v.includes(",")) return `"${v.replace(/"/g, '""')}"`;
    return v;
  }).join(","));
  return [header, ...lines].join("\n");
}

// demo seeded data generator
function seedTopProducts() {
  return [
    { name: "Rice (Sona Masuri)", sold: 320, revenue: 12800 },
    { name: "Wheat (Dhwani)", sold: 210, revenue: 8400 },
    { name: "Pulses (Moong)", sold: 150, revenue: 6000 },
    { name: "Sunflower Oil", sold: 95, revenue: 5700 },
    { name: "Chilli Powder", sold: 60, revenue: 9000 },
  ];
}

export default function DistributorAnalytics() {
  // KPI state
  const [kpis, setKpis] = useState({
    shipmentsThisWeek: 42,
    inventoryValue: 124560,
    avgDeliveryDays: 2.8,
    revenue: 324000,
  });

  // range control
  const [range, setRange] = useState("7d");
  const [autorefresh, setAutorefresh] = useState(true);

  // sales (time-series)
  const [salesLabels, setSalesLabels] = useState(() => {
    const n = range === "7d" ? 7 : range === "14d" ? 14 : 30;
    const arr = [];
    for (let i = n - 1; i >= 0; i--) {
      const d = new Date(Date.now() - i * 24 * 3600 * 1000);
      arr.push(`${d.getDate()} ${d.toLocaleString("default", { month: "short" })}`);
    }
    return arr;
  });
  const [salesData, setSalesData] = useState(() => {
    const n = salesLabels.length;
    return Array.from({ length: n }, () => Math.round(200 + Math.random() * 600));
  });

  // stock mix
  const [stockData, setStockData] = useState({
    labels: ["Rice", "Wheat", "Pulses", "Oil", "Spices"],
    values: [230, 180, 120, 90, 160]
  });

  // order status breakdown
  const [orderStatus, setOrderStatus] = useState({ pending: 12, shipped: 70, delivered: 108 });

  // top products
  const [topProducts, setTopProducts] = useState(seedTopProducts());

  // derived chart objects
  const salesChart = useMemo(() => ({
    labels: salesLabels,
    datasets: [{
      label: "Shipments / day",
      data: salesData,
      borderColor: "#2563eb",
      backgroundColor: "rgba(37,99,235,0.08)",
      tension: 0.25,
      pointRadius: 3
    }]
  }), [salesLabels, salesData]);

  const stockChart = useMemo(() => ({
    labels: stockData.labels,
    datasets: [{ label: "Stock units", data: stockData.values, backgroundColor: ["#60A5FA", "#34D399", "#F97316", "#F59E0B", "#A78BFA"] }]
  }), [stockData]);

  const statusChart = useMemo(() => ({
    labels: ["Pending", "Shipped", "Delivered"],
    datasets: [{ data: [orderStatus.pending, orderStatus.shipped, orderStatus.delivered], backgroundColor: ["#F59E0B", "#0EA5E9", "#16A34A"] }]
  }), [orderStatus]);

  // autorefresh simulation (live feel)
  useEffect(() => {
    if (!autorefresh) return;
    const interval = setInterval(() => {
      // slide a new sales datapoint and keep window length = salesLabels.length
      const newLabel = (new Date()).toLocaleDateString("default", { day: "2-digit", month: "short" });
      setSalesLabels(prev => {
        const arr = [...prev, newLabel];
        const keep = range === "7d" ? 7 : range === "14d" ? 14 : 30;
        return arr.slice(-keep);
      });
      setSalesData(prev => {
        const newVal = Math.max(20, Math.round(180 + Math.random() * 640));
        const arr = [...prev, newVal];
        const keep = range === "7d" ? 7 : range === "14d" ? 14 : 30;
        return arr.slice(-keep);
      });

      // slight fluctuations in stock mix
      setStockData(prev => ({ labels: prev.labels, values: prev.values.map(v => Math.max(5, v + Math.round((Math.random() - 0.5) * 20))) }));

      // tweak order status counts
      setOrderStatus(prev => ({
        pending: Math.max(0, prev.pending + (Math.random() > 0.7 ? -1 : Math.round(Math.random() * 2))),
        shipped: Math.max(0, prev.shipped + Math.round(Math.random() * 3)),
        delivered: Math.max(0, prev.delivered + Math.round(Math.random() * 4))
      }));

      // KPIs jitter
      setKpis(prev => ({
        ...prev,
        shipmentsThisWeek: Math.max(0, prev.shipmentsThisWeek + Math.round((Math.random() - 0.4) * 3)),
        revenue: Math.max(0, prev.revenue + Math.round((Math.random() - 0.5) * 2000)),
      }));
    }, 6000);

    return () => clearInterval(interval);
  }, [autorefresh, range]);

  // export helpers
  const exportTopCSV = () => {
    const csv = toCSV(topProducts, ["name", "sold", "revenue"]);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    saveAs(blob, "top-products.csv");
  };

  const exportAll = () => {
    // export minimal analytics snapshot as CSV (top products + status)
    const prodCsv = toCSV(topProducts, ["name", "sold", "revenue"]);
    const statusCsv = `metric,value\npending,${orderStatus.pending}\nshipped,${orderStatus.shipped}\ndelivered,${orderStatus.delivered}`;
    const blob = new Blob([prodCsv + "\n\n" + statusCsv], { type: "text/csv;charset=utf-8;" });
    saveAs(blob, "analytics-snapshot.csv");
  };

  // manual refresh handler
  function handleManualRefresh() {
    // quick randomize for visuals
    setSalesData(salesData.map(v => Math.max(10, v + Math.round((Math.random() - 0.5) * 60))));
    setStockData(prev => ({ labels: prev.labels, values: prev.values.map(v => Math.max(5, v + Math.round((Math.random() - 0.5) * 30))) }));
    setOrderStatus(prev => ({ pending: Math.max(0, prev.pending + Math.round((Math.random() - 0.5) * 6)), shipped: Math.max(0, prev.shipped + Math.round(Math.random()*4)), delivered: Math.max(0, prev.delivered + Math.round(Math.random()*5)) }));
  }

  // quick insights (derived)
  const insights = useMemo(() => {
    const lowStockIdx = stockData.values.reduce((i, v, idx) => (v < stockData.values[i] ? idx : i), 0);
    const lowStockProduct = stockData.labels[lowStockIdx];
    return [
      `Top demand: ${topProducts[0]?.name || "—"}.`,
      `Lowest inventory: ${lowStockProduct} (${stockData.values[lowStockIdx]} units).`,
      `${orderStatus.pending} pending orders — prioritize fulfillment.`,
    ];
  }, [stockData, topProducts, orderStatus]);

  return (
    <Box sx={{ p: { xs: 2, md: 4 }, maxWidth: 1200, mx: "auto" }}>
      {/* header */}
      <Box sx={{ display: "flex", justifyContent: "space-between", mb: 3 }}>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 800 }}>Analytics — Distributor</Typography>
          <Typography variant="body2" color="text.secondary">Real-time insights: shipments, stock mix, and order flow.</Typography>
        </Box>

        <Box sx={{ display: "flex", gap: 1, alignItems: "center" }}>
          <FormControl size="small" sx={{ minWidth: 110 }}>
            <InputLabel>Range</InputLabel>
            <Select value={range} label="Range" onChange={(e) => setRange(e.target.value)}>
              <MenuItem value="7d">7 days</MenuItem>
              <MenuItem value="14d">14 days</MenuItem>
              <MenuItem value="30d">30 days</MenuItem>
            </Select>
          </FormControl>

          <Button startIcon={<RefreshIcon />} variant="outlined" onClick={() => { handleManualRefresh(); handleManualRefresh(); }}>Refresh</Button>
          <Button startIcon={<DownloadIcon />} variant="contained" onClick={exportAll}>Export</Button>
        </Box>
      </Box>

      {/* KPI row */}
      <Grid container spacing={2} mb={3}>
        <Grid item xs={12} sm={6} md={3}>
          <Paper sx={{ p: 3, display: "flex", gap: 2, alignItems: "center" }}>
            <Avatar sx={{ bgcolor: "#2563eb", width: 56, height: 56 }}><LocalShippingIcon /></Avatar>
            <Box>
              <Typography variant="caption" color="text.secondary">Shipments (week)</Typography>
              <Typography variant="h5" sx={{ fontWeight: 800 }}>{kpis.shipmentsThisWeek}</Typography>
            </Box>
          </Paper>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Paper sx={{ p: 3, display: "flex", gap: 2, alignItems: "center" }}>
            <Avatar sx={{ bgcolor: "#10b981", width: 56, height: 56 }}><MonetizationOnIcon /></Avatar>
            <Box>
              <Typography variant="caption" color="text.secondary">Revenue</Typography>
              <Typography variant="h5" sx={{ fontWeight: 800 }}>₹{kpis.revenue.toLocaleString()}</Typography>
            </Box>
          </Paper>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Paper sx={{ p: 3, display: "flex", gap: 2, alignItems: "center" }}>
            <Avatar sx={{ bgcolor: "#f59e0b", width: 56, height: 56 }}><Inventory2Icon /></Avatar>
            <Box>
              <Typography variant="caption" color="text.secondary">Inventory value</Typography>
              <Typography variant="h5" sx={{ fontWeight: 800 }}>₹{kpis.inventoryValue.toLocaleString()}</Typography>
            </Box>
          </Paper>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Paper sx={{ p: 3, display: "flex", gap: 2, alignItems: "center" }}>
            <Avatar sx={{ bgcolor: "#7c3aed", width: 56, height: 56 }}><TrendingUpIcon /></Avatar>
            <Box>
              <Typography variant="caption" color="text.secondary">Avg delivery (days)</Typography>
              <Typography variant="h5" sx={{ fontWeight: 800 }}>{kpis.avgDeliveryDays}</Typography>
            </Box>
          </Paper>
        </Grid>
      </Grid>

      {/* charts */}
      <Grid container spacing={2} mb={3}>
        <Grid item xs={12} md={7}>
          <Paper sx={{ p: 2 }}>
            <Typography variant="h6" mb={1}>Shipments trend</Typography>
            <Box sx={{ height: 280 }}>
              <Line data={salesChart} options={{ responsive: true, plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true } } }} />
            </Box>
          </Paper>
        </Grid>

        <Grid item xs={12} md={5}>
          <Paper sx={{ p: 2, mb: 2 }}>
            <Typography variant="h6" mb={1}>Stock mix</Typography>
            <Box sx={{ height: 180 }}>
              <Bar data={stockChart} options={{ responsive: true, plugins: { legend: { display: false } } }} />
            </Box>
          </Paper>

          <Paper sx={{ p: 2 }}>
            <Typography variant="h6" mb={1}>Order status</Typography>
            <Box sx={{ display: "flex", gap: 2, alignItems: "center" }}>
              <Box sx={{ width: 160 }}>
                <Doughnut data={statusChart} options={{ plugins: { legend: { position: "bottom" } } }} />
              </Box>
              <Box>
                <Stack spacing={1}>
                  <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>Pending: <Chip size="small" label={orderStatus.pending} color="warning" sx={{ ml: 1 }} /></Typography>
                  <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>Shipped: <Chip size="small" label={orderStatus.shipped} color="info" sx={{ ml: 1 }} /></Typography>
                  <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>Delivered: <Chip size="small" label={orderStatus.delivered} color="success" sx={{ ml: 1 }} /></Typography>
                </Stack>
              </Box>
            </Box>
          </Paper>
        </Grid>
      </Grid>

      {/* Top items + insights */}
      <Grid container spacing={2}>
        <Grid item xs={12} md={7}>
          <Paper sx={{ p: 2 }}>
            <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 1 }}>
              <Typography variant="h6">Top products (by units)</Typography>
              <Button size="small" startIcon={<DownloadIcon />} onClick={exportTopCSV}>Export CSV</Button>
            </Box>

            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell sx={{ fontWeight: 700 }}>Product</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Units sold</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Revenue</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {topProducts.map((t, i) => (
                  <TableRow key={i}>
                    <TableCell>{t.name}</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>{t.sold}</TableCell>
                    <TableCell>₹{t.revenue}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Paper>
        </Grid>

        <Grid item xs={12} md={5}>
          <Paper sx={{ p: 2 }}>
            <Typography variant="h6">Insights & actions</Typography>
            <Box sx={{ mt: 1 }}>
              {insights.map((ins, idx) => (
                <Box key={idx} sx={{ display: "flex", alignItems: "start", gap: 1, mb: 1 }}>
                  <Typography variant="body2">•</Typography>
                  <Typography variant="body2" color="text.secondary">{ins}</Typography>
                </Box>
              ))}
            </Box>

            <Divider sx={{ my: 1 }} />

            <Box sx={{ display: "flex", gap: 1, mt: 1 }}>
              <Tooltip title="Create reorder for low stock">
                <Button variant="contained" color="warning">Reorder low-stock</Button>
              </Tooltip>
              <Tooltip title="Open shipments view">
                <Button variant="outlined" onClick={() => window.location.href = "/distributor/shipments"}>Open Shipments</Button>
              </Tooltip>
            </Box>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
}