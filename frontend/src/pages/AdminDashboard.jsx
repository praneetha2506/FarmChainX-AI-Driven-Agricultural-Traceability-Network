// src/pages/AdminDashboard.jsx
import React from "react";
import { Outlet } from "react-router-dom";
import { Box } from "@mui/material";
import AdminSidebar from "../components/AdminSidebar";

export default function AdminDashboard() {
  return (
    <Box sx={{ display: "flex", minHeight: "100vh" }}>
      {/* Sidebar */}
      <Box
        sx={{
          width: 250,
          bgcolor: "#f9fafb",
          borderRight: "1px solid #e5e7eb",
          p: 2,
        }}
      >
        <AdminSidebar />
      </Box>

      {/* Main Content */}
      <Box
        sx={{
          flex: 1,
          bgcolor: "#fff",
          p: 3,
          overflowY: "auto",
        }}
      >
        <Outlet /> {/* child routes render here */}
      </Box>
    </Box>
  );
}