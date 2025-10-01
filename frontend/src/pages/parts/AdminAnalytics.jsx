// src/pages/parts/AdminAnalytics.jsx
import React, { useEffect, useMemo, useState } from "react";
import {
  Box,
  Grid,
  Paper,
  Typography,
  Avatar,
  Button,
  Stack,
  IconButton,
  Tooltip,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  Chip,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
} from "@mui/material";

import SaveAltIcon from "@mui/icons-material/SaveAlt";
import RefreshIcon from "@mui/icons-material/Refresh";
import TrendingUpIcon from "@mui/icons-material/TrendingUp";
import Inventory2Icon from "@mui/icons-material/Inventory2";
import ReportProblemIcon from "@mui/icons-material/ReportProblem";
import PaymentsIcon from "@mui/icons-material/Payments";
import FileDownloadIcon from "@mui/icons-material/FileDownload";
import AddShoppingCartIcon from "@mui/icons-material/AddShoppingCart";

import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  ArcElement,
  Tooltip as ChartTooltip,
  Legend,
} from "chart.js";
import { Line, Doughnut } from "react-chartjs-2";
import { saveAs } from "file-saver";

// Register chart.js components
ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, ArcElement, ChartTooltip, Legend);

/* ---------------------------
   Helpers (demo/random data)
   --------------------------- */
function generateSeries(base = 100, points = 8) {
  const labels = [];
  const data = [];
  const now = Date.now();
  for (let i = points - 1; i >= 0; i--) {
    const d = new Date(now - i * 24 * 3600 * 1000);
    labels.push(`${d.getDate()} ${d.toLocaleString("default", { month: "short" })}`);
    const jitter = Math.round((Math.random() - 0.5) * base * 0.2);
    data.push(Math.max(0, Math.round(base + jitter)));
  }
  return { labels, data };
}

function exportCSV(rows, columns, filename = "admin_export.csv") {
  const header = columns.join(",");
  const body = rows
    .map(r => columns.map(c => `"${(r[c] ?? "").toString().replace(/"/g, '""')}"`).join(","))
    .join("\n");
  const csv = `${header}\n${body}`;
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  saveAs(blob, filename);
}

/* ---------------------------
   Component
   --------------------------- */
export default function AdminAnalytics() {
  // KPI state
  const [kpis, setKpis] = useState({
    revenue: 1245600,
    orders: 2134,
    refunds: 28,
    avgOrder: 583,
  });

  // health/doughnut demo
  const [healthData] = useState({
    labels: ["Complaints", "Refunds", "Resolved"],
    values: [32, 18, 220],
  });

  // Top SKUs demo
  const initialSKUs = useMemo(
    () => [
      { sku: "RICE-SONA", name: "Rice - Sona Masuri", currentStock: 120, unit: "kg", reorderLevel: 100, series: generateSeries(120, 8).data },
      { sku: "WHEAT-001", name: "Wheat (Dhwani)", currentStock: 60, unit: "kg", reorderLevel: 150, series: generateSeries(60, 8).data },
      { sku: "PULSE-MOONG", name: "Moong Pulses", currentStock: 35, unit: "kg", reorderLevel: 80, series: generateSeries(35, 8).data },
      { sku: "OIL-SUN", name: "Sunflower Oil 5L", currentStock: 18, unit: "L", reorderLevel: 40, series: generateSeries(18, 8).data },
      { sku: "SPICE-TUR", name: "Turmeric 1kg", currentStock: 220, unit: "kg", reorderLevel: 60, series: generateSeries(220, 8).data },
    ],
    []
  );
  const [skus, setSkus] = useState(initialSKUs);

  // Reorder list
  const reorderList = useMemo(() => skus.filter(s => s.currentStock <= s.reorderLevel), [skus]);

  // Controls
  const [range, setRange] = useState("8d");

  // Chart datasets
  const healthChart = {
    labels: healthData.labels,
    datasets: [
      {
        data: healthData.values,
        backgroundColor: ["#F97316", "#EF4444", "#10B981"],
      },
    ],
  };

  const sparkOptions = {
    responsive: true,
    elements: { point: { radius: 0 } },
    plugins: { legend: { display: false } },
    scales: { x: { display: false }, y: { display: false } },
  };

  // Live stock updates
  useEffect(() => {
    const t = setInterval(() => {
      setSkus(prev =>
        prev.map(s => {
          const delta = Math.round((Math.random() - 0.45) * 8);
          const nextStock = Math.max(0, s.currentStock + delta);
          const newSeries = [...s.series.slice(-7), Math.max(0, nextStock)];
          return { ...s, currentStock: nextStock, series: newSeries };
        })
      );
      setKpis(prev => ({ ...prev, revenue: prev.revenue + Math.round((Math.random() - 0.5) * 5000) }));
    }, 8000);
    return () => clearInterval(t);
  }, []);

  // Actions
  function createPO(sku) {
    setSkus(prev =>
      prev.map(s => (s.sku === sku ? { ...s, currentStock: s.currentStock + Math.round(s.reorderLevel * 1.5) } : s))
    );
    window.alert(`Purchase order created for ${sku} (demo).`);
  }

  function bulkCreatePO() {
    setSkus(prev =>
      prev.map(s => (s.currentStock <= s.reorderLevel ? { ...s, currentStock: s.currentStock + Math.round(s.reorderLevel * 1.5) } : s))
    );
    window.alert("Bulk purchase orders created (demo).");
  }

  function exportSKUs() {
    exportCSV(
      skus.map(s => ({
        sku: s.sku,
        name: s.name,
        currentStock: s.currentStock,
        reorderLevel: s.reorderLevel,
        unit: s.unit,
      })),
      ["sku", "name", "currentStock", "reorderLevel", "unit"],
      "top_skus.csv"
    );
  }

  /* ---------------------------
     UI
     --------------------------- */
  return (
    <Box sx={{ p: { xs: 2, md: 4 }, maxWidth: 1200, mx: "auto" }}>
      {/* Header */}
      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 3 }}>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 800 }}>
            Admin Analytics
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Insights — reorder recommendations and top SKUs.
          </Typography>
        </Box>

        <Stack direction="row" spacing={1} alignItems="center">
          <FormControl size="small" sx={{ minWidth: 110 }}>
            <InputLabel id="range-label">Range</InputLabel>
            <Select labelId="range-label" value={range} onChange={e => setRange(e.target.value)}>
              <MenuItem value="8d">8 days</MenuItem>
              <MenuItem value="14d">14 days</MenuItem>
              <MenuItem value="30d">30 days</MenuItem>
            </Select>
          </FormControl>

          <Tooltip title="Export SKUs CSV">
            <IconButton onClick={exportSKUs}>
              <FileDownloadIcon />
            </IconButton>
          </Tooltip>

          <Button startIcon={<RefreshIcon />} variant="contained" onClick={() => setRange(range)}>
            Refresh
          </Button>
        </Stack>
      </Box>

      {/* KPI row */}
      <Grid container spacing={2} mb={3}>
        <Grid item xs={12} sm={6} md={3}>
          <Paper sx={{ p: 2, display: "flex", gap: 2, alignItems: "center" }}>
            <Avatar sx={{ bgcolor: "#2563eb" }}>
              <TrendingUpIcon />
            </Avatar>
            <Box>
              <Typography variant="caption" color="text.secondary">
                Revenue
              </Typography>
              <Typography variant="h6" sx={{ fontWeight: 800 }}>
                ₹{kpis.revenue.toLocaleString()}
              </Typography>
            </Box>
          </Paper>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Paper sx={{ p: 2, display: "flex", gap: 2, alignItems: "center" }}>
            <Avatar sx={{ bgcolor: "#7c3aed" }}>
              <Inventory2Icon />
            </Avatar>
            <Box>
              <Typography variant="caption" color="text.secondary">
                Orders
              </Typography>
              <Typography variant="h6" sx={{ fontWeight: 800 }}>
                {kpis.orders}
              </Typography>
            </Box>
          </Paper>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Paper sx={{ p: 2, display: "flex", gap: 2, alignItems: "center" }}>
            <Avatar sx={{ bgcolor: "#f97316" }}>
              <ReportProblemIcon />
            </Avatar>
            <Box>
              <Typography variant="caption" color="text.secondary">
                Refunds
              </Typography>
              <Typography variant="h6" sx={{ fontWeight: 800 }}>
                {kpis.refunds}
              </Typography>
            </Box>
          </Paper>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Paper sx={{ p: 2, display: "flex", gap: 2, alignItems: "center" }}>
            <Avatar sx={{ bgcolor: "#10b981" }}>
              <PaymentsIcon />
            </Avatar>
            <Box>
              <Typography variant="caption" color="text.secondary">
                Avg Order
              </Typography>
              <Typography variant="h6" sx={{ fontWeight: 800 }}>
                ₹{kpis.avgOrder}
              </Typography>
            </Box>
          </Paper>
        </Grid>
      </Grid>

      {/* Middle row */}
      <Grid container spacing={2} mb={3}>
        <Grid item xs={12} md={4}>
          <Paper sx={{ p: 2 }}>
            <Typography variant="h6" sx={{ mb: 1 }}>
              System health
            </Typography>
            <Doughnut data={healthChart} />
          </Paper>
        </Grid>

        <Grid item xs={12} md={8}>
          <Paper sx={{ p: 2 }}>
            <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 1 }}>
              <Typography variant="h6">Reorder recommendations</Typography>
              <Button
                size="small"
                variant="outlined"
                startIcon={<AddShoppingCartIcon />}
                onClick={bulkCreatePO}
              >
                Bulk reorder
              </Button>
            </Box>
            {reorderList.length === 0 ? (
              <Typography color="text.secondary">No items below reorder level.</Typography>
            ) : (
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>SKU</TableCell>
                    <TableCell>Name</TableCell>
                    <TableCell>Stock</TableCell>
                    <TableCell>Reorder lvl</TableCell>
                    <TableCell align="right">Action</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {reorderList.map(item => (
                    <TableRow key={item.sku}>
                      <TableCell>{item.sku}</TableCell>
                      <TableCell>{item.name}</TableCell>
                      <TableCell>{item.currentStock}</TableCell>
                      <TableCell>{item.reorderLevel}</TableCell>
                      <TableCell align="right">
                        <Button size="small" variant="contained" onClick={() => createPO(item.sku)}>
                          Create PO
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </Paper>
        </Grid>
      </Grid>

      {/* Bottom row - Top SKUs */}
      <Paper sx={{ p: 2 }}>
        <Typography variant="h6" sx={{ mb: 1 }}>
          Top SKUs
        </Typography>
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>SKU</TableCell>
              <TableCell>Name</TableCell>
              <TableCell>Stock</TableCell>
              <TableCell>Trend</TableCell>
              <TableCell align="right">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {skus.map(s => (
              <TableRow key={s.sku}>
                <TableCell>{s.sku}</TableCell>
                <TableCell>{s.name}</TableCell>
                <TableCell>
                  <Chip
                    label={`${s.currentStock} ${s.unit}`}
                    color={s.currentStock <= s.reorderLevel ? "error" : "default"}
                    size="small"
                  />
                </TableCell>
                <TableCell sx={{ width: 200 }}>
                  <Box sx={{ height: 40 }}>
                    <Line
                      data={{
                        labels: s.series.map((_, i) => i),
                        datasets: [
                          {
                            data: s.series,
                            borderColor: s.currentStock <= s.reorderLevel ? "#ef4444" : "#10b981",
                            backgroundColor: "rgba(16,185,129,0.06)",
                            tension: 0.25,
                          },
                        ],
                      }}
                      options={sparkOptions}
                    />
                  </Box>
                </TableCell>
                <TableCell align="right">
                  <Button size="small" onClick={() => window.alert(`Open details for ${s.sku} (demo).`)}>
                    View
                  </Button>
                  <Button size="small" variant="contained" onClick={() => createPO(s.sku)}>
                    Create PO
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Paper>
    </Box>
  );
}