// src/components/Sidebar.jsx
import React from "react";
import { Box, List, ListItemButton, ListItemIcon, ListItemText, Avatar, IconButton, Divider } from "@mui/material";
import DashboardIcon from "@mui/icons-material/Dashboard";
import GrassIcon from "@mui/icons-material/Grass";
import InsightsIcon from "@mui/icons-material/Insights";
import CalendarTodayIcon from "@mui/icons-material/CalendarToday";
import CloudIcon from "@mui/icons-material/Cloud";
import SettingsIcon from "@mui/icons-material/Settings";
import LogoutIcon from "@mui/icons-material/Logout";
import MenuIcon from "@mui/icons-material/Menu";

export default function Sidebar({ active = "dashboard", onNavigate = () => {}, collapsed = false, setCollapsed = () => {} }) {
  const items = [
    { key: "dashboard", label: "Dashboard", icon: <DashboardIcon /> },
    { key: "mycrops", label: "My Crops", icon: <GrassIcon /> },
    { key: "analytics", label: "Analytics", icon: <InsightsIcon /> },
    { key: "calendar", label: "Calendar", icon: <CalendarTodayIcon /> },
    { key: "weather", label: "Weather", icon: <CloudIcon /> },
    { key: "settings", label: "Settings", icon: <SettingsIcon /> },
  ];

  return (
    <Box
      component="aside"
      className={`bg-white/80 backdrop-blur-md border-r border-slate-100 shadow-sm min-h-screen flex flex-col ${collapsed ? "w-20" : "w-64"} transition-all`}
      sx={{ position: { xs: "fixed", md: "sticky" }, top: 0, left: 0, zIndex: 40 }}
    >
      {/* Header: Brand + toggle */}
      <div className="flex items-center justify-between px-4 py-3">
        <div className="flex items-center gap-3">
          <Avatar sx={{ bgcolor: "#059669", width: 36, height: 36 }}>F</Avatar>
          {!collapsed && (
            <div>
              <div className="font-bold text-slate-800">FarmChainX</div>
              <div className="text-xs text-slate-500">Traceability Network</div>
            </div>
          )}
        </div>

        <IconButton size="small" onClick={() => setCollapsed(!collapsed)}>
          <MenuIcon />
        </IconButton>
      </div>

      <Divider />

      {/* Account block (under heading) */}
      <div className="px-4 py-3">
        <div className="flex items-center gap-3">
          <Avatar sx={{ bgcolor: "#0f766e", width: 40, height: 40 }}>S</Avatar>
          {!collapsed && (
            <div>
              <div className="font-medium">Sushma</div>
              <div className="text-xs text-gray-500">Farmer</div>
            </div>
          )}
        </div>
      </div>

      <Divider />

      {/* Navigation */}
      <nav className="flex-1 overflow-auto">
        <List sx={{ p: 1 }}>
          {items.map((it) => (
            <ListItemButton
              key={it.key}
              onClick={() => onNavigate(it.key)}
              selected={active === it.key}
              sx={{
                borderRadius: 1,
                mb: 0.5,
                px: 2,
                py: 1.2,
                "&.Mui-selected": { backgroundColor: "#eef6f1" },
                display: "flex",
                gap: 1.5,
                alignItems: "center"
              }}
            >
              <ListItemIcon sx={{ minWidth: 36 }}>{it.icon}</ListItemIcon>
              {!collapsed && <ListItemText primary={it.label} />}
            </ListItemButton>
          ))}
        </List>
      </nav>

      <Divider />

      <div className="px-3 py-4">
        <List>
          <ListItemButton onClick={() => onNavigate("logout")} sx={{ borderRadius: 1 }}>
            <ListItemIcon sx={{ minWidth: 36 }}>
              <LogoutIcon />
            </ListItemIcon>
            {!collapsed && <ListItemText primary="Logout" />}
          </ListItemButton>
        </List>
      </div>
    </Box>
  );
}