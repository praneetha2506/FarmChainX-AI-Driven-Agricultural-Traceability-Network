// src/pages/parts/DistributorOverview.jsx
import React, { useEffect, useMemo, useState } from "react";
import {
  Box,
  Grid,
  Paper,
  Typography,
  Avatar,
  Button,
  Chip,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  Divider,
  Stack,
  IconButton,
  Tooltip,
  Collapse,
  useTheme
} from "@mui/material";
import { useOutletContext, useNavigate } from "react-router-dom";

import LocalShippingIcon from "@mui/icons-material/LocalShipping";
import Inventory2Icon from "@mui/icons-material/Inventory2";
import MonetizationOnIcon from "@mui/icons-material/MonetizationOn";
import PeopleIcon from "@mui/icons-material/People";
import DownloadIcon from "@mui/icons-material/Download";
import RefreshIcon from "@mui/icons-material/Refresh";
import OpenInNewIcon from "@mui/icons-material/OpenInNew";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import CancelIcon from "@mui/icons-material/Cancel";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import ExpandLessIcon from "@mui/icons-material/ExpandLess";
import MergeTypeIcon from "@mui/icons-material/MergeType";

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
} from "chart.js";
import { Line, Doughnut } from "react-chartjs-2";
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

// demo seed shipments (fallback)
function seedShipments() {
  const now = Date.now();
  return [
    { id: "S-1001", to: "Retailer A", eta: "25 Sep", status: "Pending", items: 120, value: 3200, region: "East", ts: now - 1000 * 60 * 60 * 24 * 1 },
    { id: "S-1002", to: "Retailer B", eta: "24 Sep", status: "Shipped", items: 60, value: 1800, region: "North", ts: now - 1000 * 60 * 60 * 24 * 2 },
    { id: "S-1003", to: "Retailer C", eta: "22 Sep", status: "Delivered", items: 200, value: 7200, region: "West", ts: now - 1000 * 60 * 60 * 24 * 3 },
    { id: "S-1004", to: "Retailer D", eta: "29 Sep", status: "Pending", items: 30, value: 900, region: "South", ts: now - 1000 * 60 * 6 },
    { id: "S-1075", to: "Retailer A", eta: "26 Sep", status: "Pending", items: 28, value: 740, region: "East", ts: now - 1000 * 60 * 90 },
    { id: "S-1120", to: "Retailer B", eta: "24 Sep", status: "Shipped", items: 12, value: 360, region: "North", ts: now - 1000 * 60 * 60 * 4 },
  ];
}

// CSV export helper
function exportCSV(rows, filename = "shipments.csv") {
  const header = ["id", "to", "eta", "status", "items", "value", "region"];
  const csvRows = rows.map(r => header.map(h => `"${(r[h] ?? "").toString().replace(/"/g, '""')}"`).join(","));
  const csv = [header.join(","), ...csvRows].join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  saveAs(blob, filename);
}

export default function DistributorOverview() {
  const theme = useTheme();
  const navigate = useNavigate();

  // Try to read shipments/inventory from parent Outlet context (DistributorDashboard passes them).
  // If not present, fallback to local seed data so component still works standalone.
  const outletCtx = useOutletContext?.() || {};
  const parentShipments = outletCtx.shipments;
  const parentInventory = outletCtx.inventory;

  // local state: use parent arrays when available, otherwise seed
  const [shipments, setShipments] = useState(() => parentShipments ?? seedShipments());
  const [inventory] = useState(() => parentInventory ?? [
    { sku: "Rice", qty: 420, reorderThreshold: 100 },
    { sku: "Wheat", qty: 300, reorderThreshold: 120 },
    { sku: "Oil", qty: 520, reorderThreshold: 200 },
    { sku: "Pulses", qty: 150, reorderThreshold: 80 },
    { sku: "Spices", qty: 60, reorderThreshold: 70 },
  ]);

  // KPI state (derive from shipments/inventory)
  const [kpis, setKpis] = useState(() => ({
    activeShipments: (parentShipments ?? seedShipments()).filter(s => s.status === "Pending").length,
    productsHandled: inventory.reduce((s, i) => s + (i.qty || 0), 0),
    revenue: (parentShipments ?? seedShipments()).reduce((s, x) => s + (x.value || 0), 0),
    partners: 78,
  }));

  // timeline labels + data (demo)
  const [timelineLabels] = useState(() => {
    const arr = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(Date.now() - i * 24 * 3600 * 1000);
      arr.push(`${d.getDate()} ${d.toLocaleString("default", { month: "short" })}`);
    }
    return arr;
  });
  const [timelineData, setTimelineData] = useState([2, 3, 1, 4, 2, 5, 3]);

  // region distribution
  const [regionData, setRegionData] = useState({
    labels: ["North", "South", "East", "West"],
    values: [30, 20, 28, 22],
  });

  // grouped expand states
  const [openGroups, setOpenGroups] = useState({});

  // live-simulate additions if this component is standalone
  useEffect(() => {
    // if parent provides shipments, avoid adding fake ones here (parent likely handles)
    if (parentShipments) return;
    const t = setInterval(() => {
      if (Math.random() > 0.5) {
        const id = `S-${1000 + Math.floor(Math.random() * 9000)}`;
        const regions = ["North", "South", "East", "West"];
        const newShip = {
          id,
          to: ["Retailer A", "Retailer B", "Retailer C", "Retailer D"][Math.floor(Math.random() * 4)],
          eta: new Date(Date.now() + 24 * 3600 * (1 + Math.floor(Math.random() * 7))).toLocaleDateString("default", { day: "2-digit", month: "short" }),
          status: ["Pending", "Shipped", "Delivered"][Math.floor(Math.random() * 3)],
          items: 10 + Math.floor(Math.random() * 200),
          value: 200 + Math.floor(Math.random() * 5000),
          region: regions[Math.floor(Math.random() * regions.length)],
          ts: Date.now()
        };
        setShipments(prev => [newShip, ...prev].slice(0, 40));
        setKpis(prev => ({
          ...prev,
          activeShipments: Math.max(0, prev.activeShipments + (newShip.status === "Pending" ? 1 : 0)),
          revenue: prev.revenue + newShip.value
        }));
        setTimelineData(prev => {
          const arr = [...prev];
          arr[arr.length - 1] = Math.max(0, (arr[arr.length - 1] || 0) + 1);
          return arr;
        });
        setRegionData(prev => ({ ...prev, values: prev.values.map(v => Math.max(1, v + Math.round((Math.random() - 0.5) * 4))) }));
      }
    }, 9000);
    return () => clearInterval(t);
  }, [parentShipments]);

  // derive charts
  const shipmentsChart = useMemo(() => ({
    labels: timelineLabels,
    datasets: [{
      label: "Shipments",
      data: timelineData,
      borderColor: "#2563eb",
      backgroundColor: "rgba(37,99,235,0.08)",
      tension: 0.25,
      pointRadius: 4
    }]
  }), [timelineLabels, timelineData]);

  const regionChart = useMemo(() => ({
    labels: regionData.labels,
    datasets: [{
      data: regionData.values,
      backgroundColor: ["#60A5FA", "#34D399", "#F97316", "#F59E0B"]
    }]
  }), [regionData]);

  // group shipments by target retailer
  const grouped = useMemo(() => {
    const map = new Map();
    shipments.forEach(s => {
      const key = s.to || "Unknown";
      if (!map.has(key)) map.set(key, []);
      map.get(key).push(s);
    });
    return Array.from(map.entries()).map(([to, arr]) => ({
      to,
      count: arr.length,
      itemsSum: arr.reduce((a, b) => a + (b.items || 0), 0),
      valueSum: arr.reduce((a, b) => a + (b.value || 0), 0),
      statusSummary: Array.from(new Set(arr.map(x => x.status))).join(", "),
      shipments: arr.sort((a, b) => b.ts - a.ts)
    })).sort((a, b) => b.count - a.count);
  }, [shipments]);

  // actions
  function markAsShipped(id) {
    setShipments(prev => prev.map(s => s.id === id ? { ...s, status: "Shipped" } : s));
    setKpis(prev => ({ ...prev, activeShipments: Math.max(0, prev.activeShipments - 1) }));
  }
  function markAsDelivered(id) {
    setShipments(prev => prev.map(s => s.id === id ? { ...s, status: "Delivered" } : s));
  }
  function cancelShipment(id) {
    setShipments(prev => prev.map(s => s.id === id ? { ...s, status: "Cancelled" } : s));
    setKpis(prev => ({ ...prev, activeShipments: Math.max(0, prev.activeShipments - 1) }));
  }

  function toggleGroup(to) {
    setOpenGroups(prev => ({ ...prev, [to]: !prev[to] }));
  }

  return (
    <Box sx={{ p: { xs: 2, md: 3 }, width: "100%" }}>
      {/* header */}
      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 3 }}>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 800 }}>Distributor Overview</Typography>
          <Typography variant="body2" color="text.secondary">Live logistics — shipments, regional spread & revenue.</Typography>
        </Box>

        <Box sx={{ display: "flex", gap: 1 }}>
          <Button startIcon={<DownloadIcon />} variant="outlined" onClick={() => exportCSV(shipments, "shipments_all.csv")}>Export</Button>
          <Button startIcon={<RefreshIcon />} variant="contained" onClick={() => {
            // gentle refresh that randomizes some numbers to simulate new data
            setTimelineData(d => d.map(v => Math.max(0, v + Math.round((Math.random() - 0.5) * 3))));
            setRegionData(r => ({ ...r, values: r.values.map(v => Math.max(1, v + Math.round((Math.random() - 0.5) * 4))) }));
            setKpis(k => ({ ...k, revenue: k.revenue + Math.round(Math.random() * 2000) }));
          }}>Refresh</Button>
        </Box>
      </Box>

      {/* KPIs */}
      <Grid container spacing={2} mb={3}>
        <Grid item xs={12} sm={6} md={3}>
          <Paper sx={{ p: 3, display: "flex", gap: 2, alignItems: "center" }}>
            <Avatar sx={{ bgcolor: "#2563eb", width: 64, height: 64 }}><LocalShippingIcon sx={{ fontSize: 32 }} /></Avatar>
            <Box>
              <Typography variant="caption" color="text.secondary">Active shipments</Typography>
              <Typography variant="h4" sx={{ fontWeight: 800 }}>{kpis.activeShipments}</Typography>
            </Box>
          </Paper>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Paper sx={{ p: 3, display: "flex", gap: 2, alignItems: "center" }}>
            <Avatar sx={{ bgcolor: "#34d399", width: 64, height: 64 }}><Inventory2Icon sx={{ fontSize: 32 }} /></Avatar>
            <Box>
              <Typography variant="caption" color="text.secondary">Products handled</Typography>
              <Typography variant="h4" sx={{ fontWeight: 800 }}>{kpis.productsHandled}</Typography>
            </Box>
          </Paper>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Paper sx={{ p: 3, display: "flex", gap: 2, alignItems: "center" }}>
            <Avatar sx={{ bgcolor: "#10b981", width: 64, height: 64 }}><MonetizationOnIcon sx={{ fontSize: 32 }} /></Avatar>
            <Box>
              <Typography variant="caption" color="text.secondary">Revenue</Typography>
              <Typography variant="h4" sx={{ fontWeight: 800 }}>₹{kpis.revenue.toLocaleString()}</Typography>
            </Box>
          </Paper>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Paper sx={{ p: 3, display: "flex", gap: 2, alignItems: "center" }}>
            <Avatar sx={{ bgcolor: "#7c3aed", width: 64, height: 64 }}><PeopleIcon sx={{ fontSize: 32 }} /></Avatar>
            <Box>
              <Typography variant="caption" color="text.secondary">Partners</Typography>
              <Typography variant="h4" sx={{ fontWeight: 800 }}>{kpis.partners}</Typography>
            </Box>
          </Paper>
        </Grid>
      </Grid>

      {/* charts + recent shipments */}
      <Grid container spacing={2}>
        {/* left: charts */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 2, mb: 2 }}>
            <Typography variant="h6" sx={{ mb: 1 }}>Shipments this week</Typography>
            <Box sx={{ height: 260 }}>
              <Line data={shipmentsChart} options={{
                responsive: true,
                plugins: { legend: { display: false } },
                scales: { y: { beginAtZero: true } }
              }} />
            </Box>
          </Paper>

          <Paper sx={{ p: 2 }}>
            <Typography variant="h6" sx={{ mb: 1 }}>Regional distribution</Typography>
            <Box sx={{ display: "flex", gap: 2, alignItems: "center", flexWrap: "wrap" }}>
              <Box sx={{ width: 240 }}>
                <Doughnut data={regionChart} options={{ plugins: { legend: { position: "bottom" } } }} />
              </Box>
              <Box sx={{ flex: 1 }}>
                <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 1 }}>Regions</Typography>
                <Stack spacing={1}>
                  {regionData.labels.map((lbl, i) => (
                    <Box key={lbl} sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <Typography>{lbl}</Typography>
                      <Chip label={`${regionData.values[i]}%`} />
                    </Box>
                  ))}
                </Stack>
              </Box>
            </Box>
          </Paper>
        </Grid>

        {/* right: recent shipments grouped */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 2, height: "100%", display: "flex", flexDirection: "column" }}>
            <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 1 }}>
              <Typography variant="h6">Recent Shipments</Typography>
              <Typography variant="caption" color="text.secondary">Live feed</Typography>
            </Box>

            <Box sx={{ overflow: "auto", flex: 1, pr: 1 }}>
              <List disablePadding>
                {grouped.map(group => (
                  <Box key={group.to} sx={{ mb: 1 }}>
                    <Paper variant="outlined" sx={{ p: 1 }}>
                      <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                        <Box sx={{ display: "flex", gap: 1, alignItems: "center" }}>
                          <Avatar sx={{ bgcolor: "#eef2ff", color: "#3730a3" }}>
                            {group.to.split(" ").map(w => w[0]).join("").slice(0, 2)}
                          </Avatar>

                          <Box>
                            <Typography sx={{ fontWeight: 700 }}>
                              {group.to}{" "}
                              <Typography component="span" sx={{ ml: 1, fontWeight: 600 }} variant="caption" color="text.secondary">({group.count})</Typography>
                            </Typography>
                            <Typography variant="caption" color="text.secondary">{group.statusSummary} • {group.itemsSum} items • ₹{group.valueSum}</Typography>
                          </Box>
                        </Box>

                        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                          <Chip icon={<MergeTypeIcon />} label={`${group.count} merged`} color="primary" />
                          <IconButton size="small" onClick={() => toggleGroup(group.to)}>
                            {openGroups[group.to] ? <ExpandLessIcon /> : <ExpandMoreIcon />}
                          </IconButton>
                        </Box>
                      </Box>

                      <Collapse in={!!openGroups[group.to]} timeout="auto" unmountOnExit>
                        <List dense sx={{ mt: 1 }}>
                          {group.shipments.map(s => (
                            <React.Fragment key={s.id}>
                              <ListItem
                                alignItems="flex-start"
                                secondaryAction={
                                  <Box sx={{ display: "flex", gap: 1, alignItems: "center" }}>
                                    {s.status === "Pending" && (
                                      <>
                                        <Tooltip title="Mark shipped">
                                          <IconButton size="small" color="info" onClick={() => markAsShipped(s.id)}>
                                            <LocalShippingIcon />
                                          </IconButton>
                                        </Tooltip>
                                        <Tooltip title="Cancel">
                                          <IconButton size="small" color="error" onClick={() => cancelShipment(s.id)}>
                                            <CancelIcon />
                                          </IconButton>
                                        </Tooltip>
                                      </>
                                    )}

                                    {s.status === "Shipped" && (
                                      <Tooltip title="Mark delivered">
                                        <IconButton size="small" color="success" onClick={() => markAsDelivered(s.id)}>
                                          <CheckCircleIcon />
                                        </IconButton>
                                      </Tooltip>
                                    )}

                                    <Tooltip title="Open details">
                                      <IconButton size="small" onClick={() => navigate(`/distributor/shipments/${s.id}`)}>
                                        <OpenInNewIcon />
                                      </IconButton>
                                    </Tooltip>
                                  </Box>
                                }
                              >
                                <ListItemAvatar>
                                  <Avatar sx={{
                                    bgcolor: s.status === "Delivered" ? "#10b981" : s.status === "Shipped" ? "#0ea5e9" : "#f59e0b",
                                    width: 40, height: 40
                                  }}>
                                    <LocalShippingIcon />
                                  </Avatar>
                                </ListItemAvatar>

                                <ListItemText
                                  primary={<Typography sx={{ fontWeight: 700 }}>{s.id} • ETA: {s.eta}</Typography>}
                                  secondary={<Typography variant="body2" color="text.secondary">{s.items} items • ₹{s.value} • {s.region}</Typography>}
                                />
                              </ListItem>
                              <Divider component="li" />
                            </React.Fragment>
                          ))}
                        </List>
                      </Collapse>
                    </Paper>
                  </Box>
                ))}
              </List>
            </Box>

            <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mt: 1 }}>
              <Typography variant="caption" color="text.secondary">Showing {shipments.length} recent</Typography>
              <Button size="small" onClick={() => navigate("/distributor/shipments")}>View all</Button>
            </Box>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
}