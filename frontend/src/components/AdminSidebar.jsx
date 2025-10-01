// src/components/AdminSidebar.jsx
import React from "react";
import {
  Box,
  Avatar,
  Typography,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Divider,
  Button,
  useTheme,
} from "@mui/material";
import { NavLink, useNavigate } from "react-router-dom";

import DashboardIcon from "@mui/icons-material/Dashboard";
import PeopleIcon from "@mui/icons-material/People";
import ReportProblemIcon from "@mui/icons-material/ReportProblem";
import Inventory2Icon from "@mui/icons-material/Inventory2";
import MonetizationOnIcon from "@mui/icons-material/MonetizationOn";
import InsightsIcon from "@mui/icons-material/Insights";
import SettingsIcon from "@mui/icons-material/Settings";
import LogoutIcon from "@mui/icons-material/Logout";

export default function AdminSidebar({ adminName = "Admin" }) {
  const theme = useTheme();
  const navigate = useNavigate();

  function NavPill({ to, icon, label }) {
    return (
      <NavLink
        to={to}
        style={({ isActive }) => ({
          textDecoration: "none",
        })}
      >
        {({ isActive }) => (
          <ListItemButton
            sx={{
              mb: 1,
              borderRadius: 2,
              py: 1.2,
              px: 2,
              fontWeight: 600,
              bgcolor: isActive ? "#fff" : "transparent",
              color: isActive ? theme.palette.primary.main : "#e5e7eb",
              "&:hover": {
                bgcolor: isActive ? "#fff" : "rgba(255,255,255,0.08)",
              },
              "& .MuiSvgIcon-root": {
                color: isActive ? theme.palette.primary.main : "#9ca3af",
              },
            }}
          >
            <ListItemIcon
              sx={{
                minWidth: 36,
                color: isActive ? theme.palette.primary.main : "#9ca3af",
              }}
            >
              {icon}
            </ListItemIcon>
            <ListItemText
              primary={
                <Typography
                  sx={{
                    fontWeight: isActive ? 700 : 500,
                    color: isActive ? theme.palette.primary.main : "#e5e7eb",
                  }}
                >
                  {label}
                </Typography>
              }
            />
          </ListItemButton>
        )}
      </NavLink>
    );
  }

  return (
    <Box
      sx={{
        width: 240,
        height: "100vh",
        bgcolor: "#1e293b",
        display: "flex",
        flexDirection: "column",
        p: 2,
      }}
    >
      {/* Profile */}
      <Box textAlign="center" mb={2}>
        <Avatar
          sx={{ bgcolor: "#f59e0b", width: 64, height: 64, mx: "auto", mb: 1 }}
        >
          {adminName?.[0] || "A"}
        </Avatar>
        <Typography variant="h6" fontWeight={700} color="#fff">
          {adminName}
        </Typography>
        <Typography variant="caption" color="gray.400">
          Administrator
        </Typography>
      </Box>

      <Divider sx={{ bgcolor: "rgba(255,255,255,0.2)", mb: 2 }} />

      {/* Navigation */}
      <List sx={{ flexGrow: 1 }}>
        <NavPill to="/admin/overview" icon={<DashboardIcon />} label="Overview" />
        <NavPill to="/admin/users" icon={<PeopleIcon />} label="Users" />
        <NavPill
          to="/admin/complaints"
          icon={<ReportProblemIcon />}
          label="Complaints"
        />
        <NavPill
          to="/admin/inventory"
          icon={<Inventory2Icon />}
          label="Inventory"
        />
        <NavPill
          to="/admin/transactions"
          icon={<MonetizationOnIcon />}
          label="Transactions"
        />
        <NavPill
          to="/admin/analytics"
          icon={<InsightsIcon />}
          label="Analytics"
        />
        <NavPill to="/admin/settings" icon={<SettingsIcon />} label="Settings" />
      </List>

      <Divider sx={{ bgcolor: "rgba(255,255,255,0.2)", my: 2 }} />

      {/* Logout */}
      <Button
        fullWidth
        variant="contained"
        color="error"
        startIcon={<LogoutIcon />}
        sx={{
          borderRadius: 2,
          textTransform: "none",
          fontWeight: 600,
        }}
        onClick={() => {
          localStorage.removeItem("auth_token");
          navigate("/login");
        }}
      >
        Logout
      </Button>
    </Box>
  );
}