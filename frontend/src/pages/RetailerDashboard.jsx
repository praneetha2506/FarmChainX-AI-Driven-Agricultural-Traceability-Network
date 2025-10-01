// src/pages/RetailerDashboard.jsx
import React from "react";
import { Outlet } from "react-router-dom";
import { Box } from "@mui/material";
import RetailerSidebar from "../components/RetailerSidebar";

export default function RetailerDashboard() {
  return (
    <Box sx={{ display: "flex", minHeight: "100vh", bgcolor: "#f3f4f6" }}>
      {/* Sidebar: sticky so it stays visible while content scrolls */}
      <Box
        component="aside"
        sx={{
          width: 280,
          flexShrink: 0,
          bgcolor: "#ffffff",
          borderRight: "1px solid #e6e9ee",
          height: "100vh",
          position: "sticky",
          top: 0,
          overflowY: "auto",
          p: 2,
        }}
      >
        <RetailerSidebar />
      </Box>

      {/* Main content: uses remaining width, with left margin equal to sidebar width for stable layout */}
      <Box
        component="main"
        sx={{
          flex: 1,
          p: { xs: 2, md: 4 },
          minHeight: "100vh",
          overflowY: "auto",
        }}
      >
        {/* Outlet will render RetailerOverview (or other retailer child routes) here */}
        <Outlet />
      </Box>
    </Box>
  );
}