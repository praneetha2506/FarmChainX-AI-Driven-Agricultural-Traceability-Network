// src/components/RetailerSidebar.jsx
import React from "react";
import { NavLink, useNavigate } from "react-router-dom";
import {
  Avatar,
  Box,
  Typography,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Divider,
  IconButton,
  Button
} from "@mui/material";
import { FiBox, FiBarChart2, FiShoppingCart, FiSettings, FiGrid } from "react-icons/fi";
import { AiOutlineLogout } from "react-icons/ai";

const navItems = [
  { to: "overview", label: "Overview", icon: <FiGrid size={18} /> },
  { to: "inventory", label: "Inventory", icon: <FiBox size={18} /> },
  { to: "orders", label: "Orders", icon: <FiShoppingCart size={18} /> },
  { to: "analytics", label: "Analytics", icon: <FiBarChart2 size={18} /> },
  { to: "settings", label: "Settings", icon: <FiSettings size={18} /> }
];

export default function RetailerSidebar() {
  const navigate = useNavigate();

  function handleLogout() {
    // logout logic
    navigate("/login");
  }

  const activeStyle = {
    backgroundColor: "rgba(14,165,233,0.12)", // subtle blue highlight
    borderLeft: "4px solid #06b6d4",
    color: "#0f172a",
  };

  return (
    <Box
      sx={{
        width: 250,
        height: "100vh",          // full screen height
        position: "fixed",        // stable, won't move
        top: 0,
        left: 0,
        bgcolor: "background.paper",
        borderRight: "1px solid #e5e7eb",
        display: "flex",
        flexDirection: "column",
        px: 2,
        py: 3,
      }}
    >
      {/* top: account */}
      <Box sx={{ display: "flex", alignItems: "center", gap: 2, mb: 2 }}>
        <Avatar sx={{ bgcolor: "#06b6d4", width: 48, height: 48 }}>R</Avatar>
        <Box>
          <Typography variant="subtitle1" sx={{ fontWeight: 800 }}>
            RetailerX
          </Typography>
          <Typography variant="caption" sx={{ color: "text.secondary" }}>
            Retail dashboard
          </Typography>
        </Box>
        <IconButton
          onClick={() => navigate("/retailer/settings")}
          sx={{ ml: "auto" }}
          size="small"
        >
          <FiSettings />
        </IconButton>
      </Box>

      <Divider sx={{ mb: 2 }} />

      {/* nav items */}
      <List disablePadding sx={{ flex: 1 }}>
        {navItems.map((item) => (
          <ListItem key={item.to} disablePadding sx={{ mb: 0.5 }}>
            <NavLink
              to={item.to}
              style={({ isActive }) => ({
                textDecoration: "none",
                width: "100%",
                borderRadius: 8,
                paddingLeft: 2,
                paddingRight: 2,
                ...(isActive ? activeStyle : { color: "#374151" }),
              })}
            >
              <ListItemButton sx={{ py: 1.2 }}>
                <ListItemIcon sx={{ minWidth: 36, color: "inherit" }}>
                  {item.icon}
                </ListItemIcon>
                <ListItemText
                  primary={item.label}
                  primaryTypographyProps={{ fontWeight: 700 }}
                />
              </ListItemButton>
            </NavLink>
          </ListItem>
        ))}
      </List>

      <Divider sx={{ my: 2 }} />

      {/* bottom: logout */}
      <Box>
        <Button
          variant="text"
          startIcon={<AiOutlineLogout />}
          onClick={handleLogout}
          sx={{
            color: "text.secondary",
            justifyContent: "flex-start",
            width: "100%",
            pl: 0,
          }}
        >
          Logout
        </Button>
      </Box>
    </Box>
  );
}