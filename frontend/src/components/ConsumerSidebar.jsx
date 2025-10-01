// src/components/ConsumerSidebar.jsx
import React from "react";
import {
  Box,
  Avatar,
  Typography,
  Divider,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Button,
  Badge,
  useTheme,
} from "@mui/material";
import { NavLink, useNavigate } from "react-router-dom";

import DashboardIcon from "@mui/icons-material/Dashboard";
import ShoppingCartIcon from "@mui/icons-material/ShoppingCart";
import FavoriteIcon from "@mui/icons-material/Favorite";
import AssignmentIcon from "@mui/icons-material/Assignment";
import FeedbackIcon from "@mui/icons-material/Feedback";
import SettingsIcon from "@mui/icons-material/Settings";
import ReportProblemIcon from "@mui/icons-material/ReportProblem";
import LogoutIcon from "@mui/icons-material/Logout";

export default function ConsumerSidebar({
  consumerName = "Praneetha",
  cartCount = 2,
  wishlistCount = 1,
  ordersCount = 3,
}) {
  const theme = useTheme();
  const navigate = useNavigate();

  const linkStyle = ({ isActive }) => ({
    textDecoration: "none",
    color: isActive ? theme.palette.primary.main : theme.palette.text.primary,
  });

  function NavPill({ to, icon, label, badge, color = "primary" }) {
    return (
      <NavLink to={to} style={linkStyle}>
        <ListItemButton
          sx={{
            borderRadius: 2,
            mb: 1,
            px: 1.5,
            py: 1.25,
            display: "flex",
            alignItems: "center",
            gap: 1.25,
            "&:hover": { background: "rgba(37,99,235,0.06)" },
          }}
        >
          <Badge color={color} badgeContent={badge} invisible={!badge}>
            <ListItemIcon sx={{ minWidth: 36 }}>{icon}</ListItemIcon>
          </Badge>
          <ListItemText
            primary={<Typography sx={{ fontWeight: 700 }}>{label}</Typography>}
          />
        </ListItemButton>
      </NavLink>
    );
  }

  return (
    <Box
      sx={{
        height: "100%",
        display: "flex",
        flexDirection: "column",
        px: 2,
        py: 3,
      }}
    >
      <Box
        sx={{
          position: "sticky",
          top: 16,
          display: "flex",
          flexDirection: "column",
          gap: 2,
          maxHeight: "calc(100vh - 32px)",
          overflowY: "auto",
        }}
      >
        {/* Profile */}
        <Box sx={{ textAlign: "center", mb: 1 }}>
          <Avatar sx={{ bgcolor: "#2563eb", width: 64, height: 64, mx: "auto", mb: 1 }}>
            {consumerName?.[0] || "U"}
          </Avatar>
          <Typography variant="subtitle1" sx={{ fontWeight: 800 }}>
            {consumerName}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            Consumer
          </Typography>
        </Box>

        <Divider />

        {/* Navigation */}
        <List sx={{ pt: 0 }}>
          <NavPill to="/consumer/overview" icon={<DashboardIcon />} label="Overview" />
          <NavPill
            to="/consumer/orders"
            icon={<AssignmentIcon />}
            label="My Orders"
            badge={ordersCount}
            color="secondary"
          />
          <NavPill
            to="/consumer/cart"
            icon={<ShoppingCartIcon />}
            label="Cart"
            badge={cartCount}
            color="error"
          />
          <NavPill
            to="/consumer/wishlist"
            icon={<FavoriteIcon />}
            label="Wishlist"
            badge={wishlistCount}
            color="info"
          />
          <NavPill to="/consumer/feedback" icon={<FeedbackIcon />} label="Feedback" />
          <NavPill to="/consumer/settings" icon={<SettingsIcon />} label="Settings" />
          <NavPill
            to="/consumer/complaints"
            icon={<ReportProblemIcon />}
            label="Raise Complaint"
            color="warning"
          />
        </List>

        <Divider />

        {/* Logout */}
        <Box sx={{ mt: 1 }}>
          <Button
            size="small"
            variant="contained"
            color="error"
            startIcon={<LogoutIcon />}
            onClick={() => {
              localStorage.removeItem("auth_token");
              navigate("/login");
            }}
            sx={{ textTransform: "none", borderRadius: 2 }}
          >
            Logout
          </Button>
        </Box>
      </Box>
    </Box>
  );
}