// src/pages/parts/DashboardOverview.jsx
import React from "react";
import {
  Grid,
  Paper,
  Typography,
  Box,
  Divider,
  Stack,
  Avatar,
  useTheme,
} from "@mui/material";
import BarChartIcon from "@mui/icons-material/BarChart";
import TerrainIcon from "@mui/icons-material/Terrain";
import LocalFloristIcon from "@mui/icons-material/LocalFlorist";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import ActivityList from "../../components/ActivityList"; // adjust path if needed
import WeatherPanel from "../../components/WeatherPanel";   // adjust path if needed

// Reusable colored KPI card
function ColorStatCard({ title, value, subtitle, IconComponent, gradientFrom, gradientTo }) {
  return (
    <Paper
      elevation={3}
      sx={{
        p: 2,
        borderRadius: 3,
        color: "common.white",
        background: `linear-gradient(135deg, ${gradientFrom} 0%, ${gradientTo} 100%)`,
        minHeight: 120,
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
      }}
    >
      <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
        <Avatar sx={{ bgcolor: "rgba(255,255,255,0.16)" }}>
          <IconComponent />
        </Avatar>
        <Typography variant="subtitle2" sx={{ opacity: 0.95 }}>
          {title}
        </Typography>
      </Box>

      <Box>
        <Typography variant="h4" sx={{ fontWeight: 800, lineHeight: 1 }}>
          {value}
        </Typography>
        {subtitle && (
          <Typography variant="caption" sx={{ opacity: 0.95 }}>
            {subtitle}
          </Typography>
        )}
      </Box>
    </Paper>
  );
}

// Tiny inline sparkline (svg)
function Sparkline({ data = [3, 5, 4, 6, 9, 8], color = "#0f172a" }) {
  const w = 120;
  const h = 34;
  const max = Math.max(...data);
  const min = Math.min(...data);
  const points = data
    .map((v, i) => {
      const x = (i / (data.length - 1)) * w;
      const y = h - ((v - min) / (max - min || 1)) * h;
      return `${x},${y}`;
    })
    .join(" ");
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none">
      <polyline
        fill="none"
        stroke={color}
        strokeWidth="2"
        points={points}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function DashboardOverview() {
  const theme = useTheme();

  // demo static data (replace with API later)
  const stats = [
    {
      title: "Total Crops",
      value: 3,
      subtitle: "Active fields: 2",
      IconComponent: LocalFloristIcon,
      gradientFrom: "#06b6d4",
      gradientTo: "#059669",
    },
    {
      title: "Total Area (acres)",
      value: "5.2",
      subtitle: "Managed area",
      IconComponent: TerrainIcon,
      gradientFrom: "#7c3aed",
      gradientTo: "#4f46e5",
    },
    {
      title: "Active (Growing)",
      value: 2,
      subtitle: "In-field growth",
      IconComponent: BarChartIcon,
      gradientFrom: "#f97316",
      gradientTo: "#ef4444",
    },
    {
      title: "Harvested",
      value: 1,
      subtitle: "This season",
      IconComponent: CheckCircleIcon,
      gradientFrom: "#10b981",
      gradientTo: "#059669",
    },
  ];

  const smallKPIs = [
    { label: "Yield est. (t)", value: "12.4", spark: [2, 3, 2.5, 4, 3.6, 4.2] },
    { label: "Soil moisture", value: "18%", spark: [10, 12, 15, 18, 16, 18] },
    { label: "Pest alerts", value: 0, spark: [0, 0, 1, 0, 0, 0] },
  ];

  return (
    <Box sx={{ width: "100%", pb: 6 }}>
      {/* clean single page title */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" sx={{ fontWeight: 900 }}>
          Dashboard
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
          Overview of your farm operations
        </Typography>
      </Box>

      <Grid container spacing={3}>
        {/* KPI cards row */}
        <Grid item xs={12}>
          <Grid container spacing={2}>
            {stats.map((s, i) => (
              <Grid item xs={12} sm={6} md={3} key={i}>
                <ColorStatCard {...s} />
              </Grid>
            ))}
          </Grid>
        </Grid>

        {/* main content (left) */}
        <Grid item xs={12} md={8}>
          <Grid container spacing={2}>
            {/* Recent activities */}
            <Grid item xs={12}>
              <Paper elevation={1} sx={{ p: 2.25, borderRadius: 2 }}>
                <Box sx={{ display: "flex", justifyContent: "space-between", mb: 1 }}>
                  <Typography variant="h6" sx={{ fontWeight: 800 }}>
                    Recent Activities
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Updated a few minutes ago
                  </Typography>
                </Box>
                <Divider sx={{ mb: 1.5 }} />
                <ActivityList
                  items={[
                    { text: "Wheat crop planted in Field A — 2 days ago" },
                    { text: "Rice harvest scheduled next week — 1 week ago" },
                    { text: "Weather alert: Heavy rain expected — 3 days ago" },
                  ]}
                />
              </Paper>
            </Grid>

            {/* small KPI cards with sparklines */}
            {smallKPIs.map((k, idx) => (
              <Grid item xs={12} sm={4} key={idx}>
                <Paper elevation={1} sx={{ p: 2, borderRadius: 2, height: "100%" }}>
                  <Typography variant="caption" color="text.secondary">
                    {k.label}
                  </Typography>
                  <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mt: 1 }}>
                    <Typography variant="h6" sx={{ fontWeight: 800 }}>
                      {k.value}
                    </Typography>
                    <Sparkline data={k.spark} color={theme.palette.primary.main} />
                  </Box>
                </Paper>
              </Grid>
            ))}

            {/* Field summary */}
            <Grid item xs={12}>
              <Paper elevation={1} sx={{ p: 2.25, borderRadius: 2 }}>
                <Typography variant="h6" sx={{ fontWeight: 800, mb: 1 }}>
                  Field Summary
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.6 }}>
                  <strong>Field A</strong> — Wheat: planted 12 days ago. Irrigation schedule: 2×/week. Next task: fertilizer.
                  <br />
                  <strong>Field B</strong> — Rice: nearing harvest. Prep required in 7 days.
                </Typography>
              </Paper>
            </Grid>
          </Grid>
        </Grid>

        {/* right column */}
        <Grid item xs={12} md={4}>
          <Stack spacing={2}>
            <Paper elevation={2} sx={{ p: 2.25, borderRadius: 2 }}>
              <WeatherPanel temp={28} desc="Partly Cloudy" humidity={65} wind="12 km/h" />
            </Paper>

            <Paper elevation={1} sx={{ p: 2.25, borderRadius: 2 }}>
              <Typography variant="h6" sx={{ fontWeight: 800, mb: 1 }}>
                Quick Actions
              </Typography>
              <Stack spacing={1}>
                <Box sx={{ display: "flex", justifyContent: "space-between" }}>
                  <Typography>Schedule irrigation</Typography>
                  <Typography color="primary" sx={{ fontWeight: 700 }}>
                    Now
                  </Typography>
                </Box>
                <Box sx={{ display: "flex", justifyContent: "space-between" }}>
                  <Typography>Order seeds</Typography>
                  <Typography color="text.secondary">No pending</Typography>
                </Box>
                <Box sx={{ display: "flex", justifyContent: "space-between" }}>
                  <Typography>Send produce to retailer</Typography>
                  <Typography color="text.secondary">1 pending</Typography>
                </Box>
              </Stack>
            </Paper>

            <Paper elevation={0} sx={{ p: 1, borderRadius: 2 }}>
              <Typography variant="caption" color="text.secondary">
                Tip: Replace static data with API calls (useEffect + fetch/axios). For live telemetry, stream sensor data and update KPI cards in real-time.
              </Typography>
            </Paper>
          </Stack>
        </Grid>
      </Grid>
    </Box>
  );
}