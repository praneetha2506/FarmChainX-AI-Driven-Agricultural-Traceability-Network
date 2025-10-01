// src/pages/parts/Analytics.jsx
import React, { useEffect, useMemo, useState } from "react";
import {
  Box,
  Grid,
  Paper,
  Typography,
  Avatar,
  Button,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
  Divider,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  IconButton,
  Tooltip,
  List,
  ListItem,
  ListItemText,
  ListItemAvatar,
  ListItemSecondaryAction,
  Chip,
} from "@mui/material";

import TrendingUpIcon from "@mui/icons-material/TrendingUp";
import ShowChartIcon from "@mui/icons-material/ShowChart";
import BarChartIcon from "@mui/icons-material/BarChart";
import DownloadIcon from "@mui/icons-material/Download";
import RefreshIcon from "@mui/icons-material/Refresh";
import SaveAltIcon from "@mui/icons-material/SaveAlt";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";
import NotificationsActiveIcon from "@mui/icons-material/NotificationsActive";
import CloseIcon from "@mui/icons-material/Close";

import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Tooltip as ChartTooltip,
  Legend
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
  Legend
);

// helper: generate demo time-series data
function generateSeries(base = 300, points = 12) {
  const now = new Date();
  const labels = [];
  const data = [];
  for (let i = points - 1; i >= 0; i--) {
    const d = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
    labels.push(`${d.getDate()} ${d.toLocaleString("default", { month: "short" })}`);
    const jitter = Math.round((Math.random() - 0.5) * (base * 0.15));
    data.push(Math.max(20, Math.round(base + jitter)));
  }
  return { labels, data };
}

// helper: CSV
function toCSV(rows, cols) {
  const header = cols.join(",");
  const body = rows.map(r => cols.map(c => `"${(r[c] ?? "").toString().replace(/"/g,'""')}"`).join(",")).join("\n");
  return `${header}\n${body}`;
}

export default function Analytics() {
  // KPI state
  const [kpis, setKpis] = useState({
    revenue: 53904,
    orders: 124,
    yieldIndex: 87, // arbitrary percent
    avgPrice: 432
  });

  // charts
  const initialSales = useMemo(() => generateSeries(520, 14), []);
  const [salesLabels, setSalesLabels] = useState(initialSales.labels);
  const [salesData, setSalesData] = useState(initialSales.data);

  const initialStock = useMemo(() => ({
    labels: ["Rice", "Wheat", "Pulses", "Oil", "Spices"],
    values: [200, 300, 150, 400, 220]
  }), []);

  const [stockData, setStockData] = useState(initialStock);

  const [orderStatusCounts, setOrderStatusCounts] = useState({
    pending: 12,
    shipped: 60,
    delivered: 52
  });

  // controls
  const [range, setRange] = useState("14d"); // "7d","14d","30d"
  const [autorefresh, setAutorefresh] = useState(true);

  // top products table (demo)
  const [topItems, setTopItems] = useState([
    { name: "Rice (Sona Masuri)", sold: 320, revenue: 12800 },
    { name: "Wheat (Dhwani)", sold: 210, revenue: 8400 },
    { name: "Pulses (Moong)", sold: 150, revenue: 6000 },
    { name: "Sunflower Oil", sold: 95, revenue: 5700 },
  ]);

  // realtime-style alerts (next to Order status)
  const [alerts, setAlerts] = useState([
    { id: "A1", type: "warning", title: "Oil running low", detail: "Oil stock dropped below reorder threshold", ts: new Date() },
    { id: "A2", type: "info", title: "New large order", detail: "Bulk order O432 received (qty 500)", ts: new Date(Date.now() - 1000 * 60 * 15) },
    { id: "A3", type: "weather", title: "Rain forecast", detail: "Moderate rain expected tomorrow — plan irrigation", ts: new Date(Date.now() - 1000 * 60 * 60) },
  ]);

  // derived chart datasets
  const salesChart = useMemo(() => ({
    labels: salesLabels,
    datasets: [
      {
        label: "Sales (kg)",
        data: salesData,
        borderColor: "#10B981",
        backgroundColor: "rgba(16,185,129,0.09)",
        tension: 0.25,
        pointRadius: 3
      }
    ]
  }), [salesLabels, salesData]);

  const stockChart = useMemo(() => ({
    labels: stockData.labels,
    datasets: [{
      label: "Stock units",
      data: stockData.values,
      backgroundColor: ["#60A5FA", "#34D399", "#F97316", "#F59E0B", "#A78BFA"]
    }]
  }), [stockData]);

  const statusChart = useMemo(() => ({
    labels: ["Pending", "Shipped", "Delivered"],
    datasets: [{
      data: [orderStatusCounts.pending, orderStatusCounts.shipped, orderStatusCounts.delivered],
      backgroundColor: ["#F59E0B", "#0EA5E9", "#16A34A"]
    }]
  }), [orderStatusCounts]);

  // simulate live updates
  useEffect(() => {
    if (!autorefresh) return;
    const interval = setInterval(() => {
      const base = Math.round(420 + Math.random() * 300);
      const newLabel = (new Date()).toLocaleDateString("default", { day: "numeric", month: "short" });
      setSalesLabels(prev => {
        const arr = [...prev, newLabel];
        const keep = range === "7d" ? 7 : range === "14d" ? 14 : 30;
        return arr.slice(-keep);
      });
      setSalesData(prev => {
        const arr = [...prev, base];
        const keep = range === "7d" ? 7 : range === "14d" ? 14 : 30;
        return arr.slice(-keep);
      });

      setStockData(prev => ({
        labels: prev.labels,
        values: prev.values.map(v => Math.max(10, v + Math.round((Math.random() - 0.5) * 30)))
      }));

      setOrderStatusCounts(prev => {
        const change = Math.round(Math.random() * 3);
        const pending = Math.max(0, prev.pending + (Math.random() > 0.6 ? -change : change));
        const shipped = Math.max(0, prev.shipped + (Math.random() > 0.5 ? change : -change));
        const delivered = Math.max(0, prev.delivered + (Math.random() > 0.7 ? change : 0));
        return { pending, shipped, delivered };
      });

      setKpis(prev => ({
        revenue: prev.revenue + Math.round((Math.random() - 0.5) * 800),
        orders: Math.max(0, prev.orders + Math.round(Math.random() * 4)),
        yieldIndex: Math.min(100, Math.max(50, prev.yieldIndex + Math.round((Math.random() - 0.5) * 3))),
        avgPrice: Math.max(50, prev.avgPrice + Math.round((Math.random() - 0.5) * 10))
      }));

      if (Math.random() > 0.85) {
        const id = `A${Math.floor(Math.random() * 10000)}`;
        const pool = [
          { type: "warning", title: "Low stock: Rice", detail: "Rice stock < 50kg" },
          { type: "info", title: "New dealer sign-up", detail: "Retailer Z joined your network" },
          { type: "weather", title: "Heat alert", detail: "High temperatures next 2 days" }
        ];
        const pick = pool[Math.floor(Math.random() * pool.length)];
        setAlerts(a => [{ id, ts: new Date(), ...pick }, ...a]);
      }
    }, 6000);

    return () => clearInterval(interval);
  }, [autorefresh, range]);

  // exports
  const exportTopCSV = () => {
    const csv = toCSV(topItems, ["name", "sold", "revenue"]);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    saveAs(blob, "top-items.csv");
  };

  const exportAllCharts = () => {
    const csv = toCSV(topItems, ["name", "sold", "revenue"]);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    saveAs(blob, "analytics-data.csv");
  };

  // alerts helpers
  const dismissAlert = (id) => setAlerts(prev => prev.filter(a => a.id !== id));
  const acknowledgeAll = () => setAlerts([]);

  return (
    <Box sx={{ p: { xs: 2, md: 4 }, maxWidth: 1200, mx: "auto" }}>
      {/* Header */}
      <Box sx={{ display: "flex", justifyContent: "space-between", mb: 3 }}>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 800 }}>Analytics</Typography>
          <Typography variant="body2" color="text.secondary">Live insights — sales trend, inventory mix and order statuses.</Typography>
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

          <Button startIcon={<RefreshIcon />} variant="outlined" onClick={() => {
            const points = range === "7d" ? 7 : range === "14d" ? 14 : 30;
            const re = generateSeries(420, points);
            setSalesData(re.data); setSalesLabels(re.labels);
          }}>Refresh</Button>

          <Button startIcon={<DownloadIcon />} variant="contained" onClick={exportAllCharts}>Export</Button>
        </Box>
      </Box>

      {/* KPI row */}
      <Grid container spacing={2} mb={3}>
        <Grid item xs={12} sm={6} md={3}>
          <Paper sx={{ p: 3, display: "flex", gap: 2, alignItems: "center" }}>
            <Avatar sx={{ bgcolor: "#10B981", width: 56, height: 56 }}><TrendingUpIcon /></Avatar>
            <Box>
              <Typography variant="caption" color="text.secondary">Revenue</Typography>
              <Typography variant="h5" sx={{ fontWeight: 800 }}>₹{kpis.revenue.toLocaleString()}</Typography>
            </Box>
          </Paper>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Paper sx={{ p: 3, display: "flex", gap: 2, alignItems: "center" }}>
            <Avatar sx={{ bgcolor: "#2563EB", width: 56, height: 56 }}><ShowChartIcon /></Avatar>
            <Box>
              <Typography variant="caption" color="text.secondary">Orders (last period)</Typography>
              <Typography variant="h5" sx={{ fontWeight: 800 }}>{kpis.orders}</Typography>
            </Box>
          </Paper>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Paper sx={{ p: 3, display: "flex", gap: 2, alignItems: "center" }}>
            <Avatar sx={{ bgcolor: "#F59E0B", width: 56, height: 56 }}><BarChartIcon /></Avatar>
            <Box>
              <Typography variant="caption" color="text.secondary">Yield Index</Typography>
              <Typography variant="h5" sx={{ fontWeight: 800 }}>{kpis.yieldIndex}%</Typography>
            </Box>
          </Paper>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Paper sx={{ p: 3, display: "flex", gap: 2, alignItems: "center" }}>
            <Avatar sx={{ bgcolor: "#7C3AED", width: 56, height: 56 }}>₹</Avatar>
            <Box>
              <Typography variant="caption" color="text.secondary">Avg price / kg</Typography>
              <Typography variant="h5" sx={{ fontWeight: 800 }}>₹{kpis.avgPrice}</Typography>
            </Box>
          </Paper>
        </Grid>
      </Grid>

      {/* Charts row — now single-lined: Sales | Inventory | (Order status + Alerts side-by-side) */}
      <Grid container spacing={2} mb={3} alignItems="stretch">
        {/* Sales trend (main) */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 2, height: "100%" }}>
            <Typography variant="h6" sx={{ mb: 1 }}>Sales trend</Typography>
            <Box sx={{ minHeight: 200 }}>
              <Line data={salesChart} options={{ responsive: true, plugins: { legend: { display: false } } }} />
            </Box>
          </Paper>
        </Grid>

        {/* Inventory mix */}
        <Grid item xs={12} md={3}>
          <Paper sx={{ p: 2, height: "100%" }}>
            <Typography variant="h6" sx={{ mb: 1 }}>Inventory mix</Typography>
            <Box sx={{ minHeight: 200 }}>
              <Bar data={stockChart} options={{ responsive: true, plugins: { legend: { display: false } } }} />
            </Box>
          </Paper>
        </Grid>

        {/* Order status + Realtime Alerts side-by-side */}
        <Grid item xs={12} md={3}>
          {/* Use a flex box to place the two small panels next to each other */}
          <Box sx={{ display: "flex", gap: 1, height: "100%" }}>
            <Paper sx={{ p: 2, flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
              <Typography variant="h6" sx={{ mb: 1 }}>Order status</Typography>
              <Box sx={{ width: "100%" }}>
                <Doughnut data={statusChart} options={{ responsive: true, plugins: { legend: { position: "bottom" } } }} />
              </Box>
              <Box sx={{ mt: 1, width: "100%", display: "flex", justifyContent: "space-around" }}>
                <Chip label={`Pending ${orderStatusCounts.pending}`} color="warning" size="small" />
                <Chip label={`Shipped ${orderStatusCounts.shipped}`} color="info" size="small" />
                <Chip label={`Delivered ${orderStatusCounts.delivered}`} color="success" size="small" />
              </Box>
            </Paper>

            <Paper sx={{ p: 2, flex: 1, display: "flex", flexDirection: "column" }}>
              <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 1 }}>
                <Box sx={{ display: "flex", gap: 1, alignItems: "center" }}>
                  <NotificationsActiveIcon color="primary" />
                  <Typography variant="h6">Realtime Alerts</Typography>
                </Box>
                <Button size="small" onClick={acknowledgeAll}>Acknowledge</Button>
              </Box>

              <Box sx={{ overflowY: "auto", maxHeight: 240 }}>
                {alerts.length === 0 ? (
                  <Typography color="text.secondary">No active alerts</Typography>
                ) : (
                  <List dense>
                    {alerts.map(a => (
                      <ListItem key={a.id} sx={{ alignItems: "flex-start" }}>
                        <ListItemAvatar>
                          <Avatar sx={{ bgcolor: a.type === "warning" ? "#F59E0B" : a.type === "weather" ? "#0EA5E9" : "#7C3AED" }}>
                            <WarningAmberIcon />
                          </Avatar>
                        </ListItemAvatar>

                        <ListItemText
                          primary={<Typography sx={{ fontWeight: 700 }}>{a.title}</Typography>}
                          secondary={<Typography variant="caption" color="text.secondary">{a.detail}</Typography>}
                        />

                        <ListItemSecondaryAction>
                          <Tooltip title="Dismiss">
                            <IconButton edge="end" size="small" onClick={() => dismissAlert(a.id)}>
                              <CloseIcon />
                            </IconButton>
                          </Tooltip>
                        </ListItemSecondaryAction>
                      </ListItem>
                    ))}
                  </List>
                )}
              </Box>
            </Paper>
          </Box>
        </Grid>
      </Grid>

      {/* Top items + actions */}
      <Grid container spacing={2}>
        <Grid item xs={12} md={7}>
          <Paper sx={{ p: 2 }}>
            <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 1 }}>
              <Typography variant="h6">Top selling items</Typography>
              <Box>
                <Button startIcon={<SaveAltIcon />} size="small" onClick={exportTopCSV}>Export CSV</Button>
              </Box>
            </Box>

            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell sx={{ fontWeight: 700 }}>Item</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Units sold</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Revenue</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {topItems.map((it, idx) => (
                  <TableRow key={idx}>
                    <TableCell>{it.name}</TableCell>
                    <TableCell>{it.sold}</TableCell>
                    <TableCell>₹{it.revenue}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Paper>
        </Grid>

        <Grid item xs={12} md={5}>
          <Paper sx={{ p: 2 }}>
            <Typography variant="h6" mb={1}>Insights</Typography>
            <Typography variant="body2" color="text.secondary" mb={1}>
              • Demand for Rice increased by 12% this week. <br />
              • Inventory warnings: Oil stock running low — consider reorder. <br />
              • Forecast: moderate rain expected — expected minor yield impact.
            </Typography>
            <Divider sx={{ my: 2 }} />
            <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 1 }}>Actionable tips</Typography>
            <ul>
              <li>Prioritize replenishing Oil & Spices (low stock).</li>
              <li>Consider promotional bundle on Pulses to reduce surplus.</li>
              <li>Monitor weather panel for irrigation scheduling.</li>
            </ul>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
}