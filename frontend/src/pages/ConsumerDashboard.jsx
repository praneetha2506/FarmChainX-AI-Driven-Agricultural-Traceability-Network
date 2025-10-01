// src/pages/ConsumerDashboard.jsx
import React from "react";
import { Outlet } from "react-router-dom";
import { Box } from "@mui/material";
import ConsumerSidebar from "../components/ConsumerSidebar";

export default function ConsumerDashboard() {
  return (
    <Box sx={{ display: "flex", minHeight: "100vh" }}>
      {/* Sidebar */}
      <Box
        sx={{
          width: 250,
          bgcolor: "#f9fafb",
          borderRight: "1px solid #e5e7eb",
        }}
      >
        <ConsumerSidebar consumerName="Praneetha" cartCount={2} wishlistCount={1} ordersCount={3} />
      </Box>

      {/* Main content */}
      <Box
        sx={{
          flex: 1,
          bgcolor: "#fff",
          p: 3,
          overflowY: "auto",
        }}
      >
        <Outlet />
      </Box>
    </Box>
  );
}