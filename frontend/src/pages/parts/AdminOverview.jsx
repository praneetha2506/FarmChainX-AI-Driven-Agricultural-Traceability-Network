// src/pages/parts/AdminOverview.jsx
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
  IconButton,
  Tooltip,
  Stack,
} from "@mui/material";

import PeopleIcon from "@mui/icons-material/People";
import Inventory2Icon from "@mui/icons-material/Inventory2";
import LocalShippingIcon from "@mui/icons-material/LocalShipping";
import MonetizationOnIcon from "@mui/icons-material/MonetizationOn";
import ReportProblemIcon from "@mui/icons-material/ReportProblem";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import ArrowUpwardIcon from "@mui/icons-material/ArrowUpward";
import ReportOffIcon from "@mui/icons-material/ReportOff";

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
import { Line, Bar } from "react-chartjs-2";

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

// Compact mini charts
function MiniLine({ data, color = "#60a5fa" }) {
  const cfg = useMemo(
    () => ({
      labels: data.map((_, i) => i),
      datasets: [{ data, borderColor: color, backgroundColor: `${color}22`, tension: 0.3, pointRadius: 0 }],
    }),
    [data, color]
  );

  return (
    <Box sx={{ width: 110, height: 34 }}>
      <Line
        data={cfg}
        options={{
          responsive: true,
          maintainAspectRatio: false,
          plugins: { legend: { display: false } },
          elements: { line: { borderWidth: 2 } },
          scales: { x: { display: false }, y: { display: false } },
        }}
      />
    </Box>
  );
}

function MiniBar({ data, colors = ["#10b981"] }) {
  const cfg = useMemo(
    () => ({
      labels: data.map((_, i) => i),
      datasets: [{ data, backgroundColor: colors, barPercentage: 0.6 }],
    }),
    [data, colors]
  );

  return (
    <Box sx={{ width: 110, height: 34 }}>
      <Bar
        data={cfg}
        options={{
          responsive: true,
          maintainAspectRatio: false,
          plugins: { legend: { display: false } },
          scales: { x: { display: false }, y: { display: false } },
        }}
      />
    </Box>
  );
}

// Smaller compact KPI card
function KPIBox({ title, value, icon, accentColor, miniChart }) {
  return (
    <Paper
      elevation={3}
      sx={{
        bgcolor: "#071233", // deep navy card surface
        color: "common.white",
        p: 1.25,
        display: "flex",
        alignItems: "center",
        gap: 1.25,
        borderRadius: 2,
        minWidth: 200,      // reduced to fit 1 line
        maxWidth: 320,
        transition: "transform 160ms ease, box-shadow 160ms ease",
        "&:hover": { transform: "translateY(-6px)", boxShadow: "0 10px 30px rgba(7,18,51,0.22)" },
      }}
    >
      <Avatar
        sx={{
          bgcolor: accentColor,
          width: 48,
          height: 48,
          boxShadow: "0 4px 14px rgba(0,0,0,0.08)",
        }}
      >
        {icon}
      </Avatar>

      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Typography variant="caption" sx={{ color: "rgba(255,255,255,0.78)", display: "block" }}>
          {title}
        </Typography>

        <Box sx={{ display: "flex", alignItems: "center", gap: 1, mt: 0.25 }}>
          <Typography variant="h6" sx={{ fontWeight: 800, lineHeight: 1 }}>
            {value}
          </Typography>
          {miniChart}
        </Box>
      </Box>
    </Paper>
  );
}

export default function AdminOverview() {
  // KPIs (demo)
  const [kpis, setKpis] = useState({
    totalUsers: 1240,
    activeShipments: 18,
    complaintsOpen: 7,
    platformRevenue: 137391,
  });

  // mini chart demo data
  const [miniData] = useState({
    users: [120, 140, 160, 150, 170, 180, 190],
    shipments: [2, 3, 1, 4, 2, 5, 3],
    complaints: [1, 2, 1, 3, 1, 2, 2],
    revenue: [40, 50, 45, 60, 55, 70, 65],
  });

  // timeline & bar
  const [timelineLabels] = useState(() => {
    const arr = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(Date.now() - i * 24 * 3600 * 1000);
      arr.push(`${d.getDate()} ${d.toLocaleString("default", { month: "short" })}`);
    }
    return arr;
  });
  const [barData, setBarData] = useState([420, 520, 480, 610, 540, 680, 590]);

  const barChart = useMemo(
    () => ({
      labels: timelineLabels,
      datasets: [
        {
          label: "Platform activity",
          data: barData,
          backgroundColor: barData.map((v) => (v > 600 ? "#10b981" : "#60a5fa")),
        },
      ],
    }),
    [timelineLabels, barData]
  );

  // complaints feed
  const [complaints, setComplaints] = useState([
    { id: "C-9001", user: "Sushma", type: "Delivery delay", created: new Date(), region: "East", status: "Open", note: "ETA missed by 2 days" },
    { id: "C-9002", user: "Ravi", type: "Damaged goods", created: new Date(), region: "North", status: "Open", note: "Package torn" },
    { id: "C-9003", user: "Anita", type: "Wrong item", created: new Date(), region: "South", status: "Investigating", note: "Expected rice got wheat" },
  ]);

  // live demo updates (small)
  useEffect(() => {
    const t = setInterval(() => {
      setBarData((prev) => prev.map((v) => Math.max(10, v + Math.round((Math.random() - 0.5) * 80))));
      if (Math.random() > 0.82) {
        const id = `C-${9000 + Math.floor(Math.random() * 900)}`;
        setComplaints((prev) =>
          [{ id, user: ["Kiran", "Priya", "Suman"][Math.floor(Math.random() * 3)], type: "Delivery delay", created: new Date(), region: "West", status: "Open", note: "Auto demo" }, ...prev].slice(0, 8)
        );
        setKpis((prev) => ({ ...prev, complaintsOpen: prev.complaintsOpen + 1 }));
      }
    }, 7000);
    return () => clearInterval(t);
  }, []);

  function resolveComplaint(id) {
    setComplaints((prev) => prev.map((c) => (c.id === id ? { ...c, status: "Resolved" } : c)));
    setKpis((prev) => ({ ...prev, complaintsOpen: Math.max(0, prev.complaintsOpen - 1) }));
  }

  return (
    <Box sx={{ p: { xs: 2, md: 4 }, width: "100%" }}>
      {/* header */}
      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 3 }}>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 900, display: "flex", alignItems: "center", gap: 1 }}>
            <span style={{ fontSize: 26 }}>👑</span>
            <span>Welcome back, Admin</span>
            <Typography component="span" sx={{ ml: 1, color: "text.secondary", fontWeight: 500, fontSize: 13 }}>
              — control center
            </Typography>
          </Typography>
          <Typography variant="body2" color="text.secondary">Platform health, complaints and logistics — live & actionable.</Typography>
        </Box>

        <Box sx={{ display: "flex", gap: 1 }}>
          <Button variant="outlined" startIcon={<ArrowUpwardIcon />} onClick={() => setBarData((d) => d.map((v) => Math.max(0, v + Math.round((Math.random() - 0.5) * 40))))}>
            Refresh
          </Button>
          <Button variant="contained" startIcon={<MonetizationOnIcon />} onClick={() => alert("Export reports (demo)")}>
            Export
          </Button>
        </Box>
      </Box>

      {/* KPI row - compact, attempt to fit in 1 line on normal screens */}
      <Box
        sx={{
          display: "flex",
          gap: 2,
          mb: 3,
          flexWrap: "nowrap",
          overflowX: "auto",
          pb: 1,
          "&::-webkit-scrollbar": { height: 8 },
          "&::-webkit-scrollbar-thumb": { background: "rgba(255,255,255,0.06)", borderRadius: 4 },
        }}
      >
        <KPIBox
          title="Total users"
          value={kpis.totalUsers.toLocaleString()}
          icon={<PeopleIcon sx={{ fontSize: 22, color: "#071233" }} />}
          accentColor="#60a5fa"
          miniChart={<MiniLine data={miniData.users} color="#60a5fa" />}
        />

        <KPIBox
          title="Active shipments"
          value={kpis.activeShipments}
          icon={<LocalShippingIcon sx={{ fontSize: 22, color: "#071233" }} />}
          accentColor="#f97316"
          miniChart={<MiniBar data={miniData.shipments} colors={["#f97316"]} />}
        />

        <KPIBox
          title="Open complaints"
          value={kpis.complaintsOpen}
          icon={<ReportProblemIcon sx={{ fontSize: 22, color: "#071233" }} />}
          accentColor="#ef4444"
          miniChart={<MiniLine data={miniData.complaints} color="#ef4444" />}
        />

        <KPIBox
          title="Platform revenue"
          value={`₹${kpis.platformRevenue.toLocaleString()}`}
          icon={<MonetizationOnIcon sx={{ fontSize: 22, color: "#071233" }} />}
          accentColor="#10b981"
          miniChart={<MiniBar data={miniData.revenue} colors={["#10b981"]} />}
        />
      </Box>

      {/* Main content */}
      <Grid container spacing={2}>
        <Grid item xs={12} md={7}>
          <Paper sx={{ p: 2 }}>
            <Typography variant="h6" sx={{ mb: 1 }}>
              Platform activity (last 7 days)
            </Typography>
            <Box sx={{ height: 300 }}>
              <Bar
                data={barChart}
                options={{
                  responsive: true,
                  plugins: { legend: { display: false } },
                  scales: { y: { beginAtZero: true } },
                }}
              />
            </Box>
          </Paper>

          <Paper sx={{ p: 2, mt: 2 }}>
            <Typography variant="h6" sx={{ mb: 1 }}>
              Top partners by volume
            </Typography>
            <Stack spacing={1}>
              {[
                { name: "Retailer A", volume: 720 },
                { name: "Distributor X", volume: 540 },
                { name: "Retailer R", volume: 430 },
              ].map((u, i) => (
                <Box key={u.name} sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <Box>
                    <Typography sx={{ fontWeight: 700 }}>{u.name}</Typography>
                    <Typography variant="caption" color="text.secondary">
                      {u.volume} units
                    </Typography>
                  </Box>
                  <Chip label={`#${i + 1}`} color={i === 0 ? "primary" : "default"} />
                </Box>
              ))}
            </Stack>
          </Paper>
        </Grid>

        <Grid item xs={12} md={5}>
          <Paper sx={{ p: 2, height: "100%", display: "flex", flexDirection: "column" }}>
            <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 1 }}>
              <Typography variant="h6">Live complaints</Typography>
              <Typography variant="caption" color="text.secondary">
                Real-time feed
              </Typography>
            </Box>

            <Box sx={{ overflow: "auto", flex: 1 }}>
              <List>
                {complaints.map((c) => (
                  <React.Fragment key={c.id}>
                    <ListItem
                      alignItems="flex-start"
                      secondaryAction={
                        <Box sx={{ display: "flex", gap: 1, alignItems: "center" }}>
                          {c.status !== "Resolved" && (
                            <Tooltip title="Mark resolved">
                              <IconButton size="small" color="success" onClick={() => resolveComplaint(c.id)}>
                                <CheckCircleIcon />
                              </IconButton>
                            </Tooltip>
                          )}
                          <Tooltip title="Escalate">
                            <IconButton size="small" color="warning" onClick={() => alert(`Escalate ${c.id} (demo)` )}>
                              <ReportOffIcon />
                            </IconButton>
                          </Tooltip>
                        </Box>
                      }
                    >
                      <ListItemAvatar>
                        <Avatar sx={{ bgcolor: c.status === "Open" ? "#ef4444" : "#10b981", width: 44, height: 44 }}>
                          {c.user?.[0] ?? "U"}
                        </Avatar>
                      </ListItemAvatar>

                      <ListItemText
                        primary={
                          <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                            <Box>
                              <Typography sx={{ fontWeight: 700 }}>{c.type} — {c.user}</Typography>
                              <Typography variant="caption" color="text.secondary">
                                {c.id} • {c.region}
                              </Typography>
                            </Box>
                            <Chip label={c.status} color={c.status === "Resolved" ? "success" : c.status === "Open" ? "error" : "warning"} />
                          </Box>
                        }
                        secondary={<Typography variant="body2" color="text.secondary">{c.note}</Typography>}
                      />
                    </ListItem>
                    <Divider component="li" />
                  </React.Fragment>
                ))}
              </List>
            </Box>

            <Box sx={{ mt: 1, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <Typography variant="caption" color="text.secondary">
                Showing {complaints.length} recent
              </Typography>
              <Button size="small" onClick={() => alert("Open full complaints page (demo)")}>
                View all complaints
              </Button>
            </Box>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
}