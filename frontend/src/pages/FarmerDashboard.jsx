// src/pages/FarmerDashboard.jsx
import React, { useState } from "react";
import Sidebar from "../components/Sidebar";
import { Box, Paper, Typography, Grid, Avatar, IconButton } from "@mui/material";
import NotificationsNoneOutlinedIcon from "@mui/icons-material/NotificationsNoneOutlined";

// import content components
import DashboardOverview from "./parts/DashboardOverview";
import MyCrops from "./parts/MyCrops";
import Analytics from "./parts/Analytics";
import CalendarView from "./parts/CalendarView";
import WeatherPanel from "./parts/WeatherPanel";
import SettingsPanel from "./parts/SettingsPanel";

export default function FarmerDashboard() {
  const [active, setActive] = useState("dashboard");
  const [collapsed, setCollapsed] = useState(false);

  // keep sidebar width consistent with Sidebar's w-20 (80px) and w-64 (256px)
  const sidebarWidth = collapsed ? 80 : 256;

  const renderContent = () => {
    switch (active) {
      case "dashboard":
        return <DashboardOverview />;
      case "mycrops":
        return <MyCrops />;
      case "analytics":
        return <Analytics />;
      case "calendar":
        return <CalendarView />;
      case "weather":
        return <WeatherPanel />;
      case "settings":
        return <SettingsPanel />;
      default:
        return <DashboardOverview />;
    }
  };

  return (
    <div>
      <Sidebar
        active={active}
        onNavigate={(k) => {
          if (k === "logout") {
            // simple behaviour: go to login
            window.location.href = "/login";
          } else {
            setActive(k);
          }
        }}
        collapsed={collapsed}
        setCollapsed={setCollapsed}
      />

      <main style={{ marginLeft: sidebarWidth, transition: "margin-left 220ms ease" }} className="min-h-screen p-6 bg-[linear-gradient(180deg,#f7fbff,#f0f7fb)]">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between mb-6">
            <div>
              <Typography variant="h5" sx={{ fontWeight: 800 }}>{active === "dashboard" ? "Dashboard" : active.charAt(0).toUpperCase() + active.slice(1)}</Typography>
              <Typography variant="body2" color="text.secondary">Overview of your farm operations</Typography>
            </div>

            <div className="flex items-center gap-4">
              <div className="bg-white p-2 rounded-full shadow-sm">
                <IconButton size="small"><NotificationsNoneOutlinedIcon fontSize="small" /></IconButton>
              </div>

              <div className="flex items-center gap-3">
                <Avatar sx={{ bgcolor: "#059669", width: 40, height: 40 }}>F</Avatar>
              </div>
            </div>
          </div>

          {/* Content */}
          <div>
            {renderContent()}
          </div>
        </div>
      </main>
    </div>
  );
}