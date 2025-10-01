// src/components/DistributorSidebar.jsx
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
  IconButton,
  Badge,
  Tooltip,
  TextField,
  Button,
  Stack,
  useTheme,
} from "@mui/material";
import { NavLink, useNavigate } from "react-router-dom";

import DashboardIcon from "@mui/icons-material/Dashboard";
import LocalShippingIcon from "@mui/icons-material/LocalShipping";
import Inventory2Icon from "@mui/icons-material/Inventory2";
import InsightsIcon from "@mui/icons-material/Insights";
import SettingsIcon from "@mui/icons-material/Settings";
import LogoutIcon from "@mui/icons-material/Logout";
import AddBoxIcon from "@mui/icons-material/AddBox";
import SyncIcon from "@mui/icons-material/Sync";
import SearchIcon from "@mui/icons-material/Search";

/**
 * DistributorSidebar - Option A friendly
 * Props (pass these from parent DistributorDashboard):
 *  - pendingShipments (number)
 *  - lowStockAlerts (number)
 *  - newMessages (number)
 *  - distributorName (string)
 *  - onCreateShipment (fn)
 *  - onSyncInventory (fn)
 */
export default function DistributorSidebar({
  pendingShipments = 0,
  lowStockAlerts = 0,
  newMessages = 0,
  distributorName = "DistributorX",
  onCreateShipment,
  onSyncInventory,
}) {
  const theme = useTheme();
  const navigate = useNavigate();

  // keep link styling via a function so active state colors nicely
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
            py: 1.1,
            display: "flex",
            alignItems: "center",
            gap: 1.25,
            "&:hover": { background: "rgba(16,185,129,0.04)" },
            transition: "background .12s",
          }}
        >
          <Badge color={color} badgeContent={badge} invisible={!badge}>
            <ListItemIcon sx={{ minWidth: 40, color: "text.primary" }}>{icon}</ListItemIcon>
          </Badge>

          <ListItemText
            primary={<Typography sx={{ fontWeight: 700, fontSize: 14 }}>{label}</Typography>}
            sx={{ ml: 0 }}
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
        bgcolor: "background.default",
      }}
    >
      <Box
        sx={{
          position: "sticky",
          top: 16,
          alignSelf: "stretch",
          display: "flex",
          flexDirection: "column",
          gap: 2,
          maxHeight: "calc(100vh - 32px)",
          overflowY: "auto",
          pr: 1,
        }}
      >
        {/* Profile */}
        <Box sx={{ textAlign: "center", mb: 0 }}>
          <Avatar sx={{ bgcolor: "#16a34a", width: 64, height: 64, mx: "auto", mb: 1 }}>
            {distributorName?.[0] || "D"}
          </Avatar>
          <Typography variant="subtitle1" sx={{ fontWeight: 800 }}>
            {distributorName}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            Distributor
          </Typography>
        </Box>

        <Divider />

        {/* Search */}
        <Box>
          <TextField
            size="small"
            placeholder="Search shipments / SKU / retailer"
            fullWidth
            InputProps={{
              startAdornment: <SearchIcon sx={{ mr: 1, color: "text.secondary" }} />,
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter") navigate("/distributor/shipments");
            }}
          />
        </Box>

        {/* Quick actions */}
        <Stack direction="row" spacing={1}>
          <Button
            size="small"
            fullWidth
            variant="contained"
            startIcon={<AddBoxIcon />}
            sx={{
              textTransform: "none",
              borderRadius: 2,
              background: "linear-gradient(90deg, rgba(6,95,70,1) 0%, rgba(16,185,129,1) 100%)",
              boxShadow: "0 6px 18px rgba(16,185,129,0.12)",
            }}
            onClick={() => {
              if (typeof onCreateShipment === "function") onCreateShipment();
              else navigate("/distributor/shipments");
            }}
          >
            Create
          </Button>

          <Tooltip title="Sync inventory">
            <IconButton
              onClick={() => {
                if (typeof onSyncInventory === "function") onSyncInventory();
                else window.location.reload();
              }}
              sx={{
                bgcolor: "background.paper",
                borderRadius: 2,
                border: "1px solid rgba(0,0,0,0.04)",
                px: 1,
              }}
            >
              <SyncIcon />
            </IconButton>
          </Tooltip>
        </Stack>

        <Divider />

        {/* Navigation */}
        <List sx={{ pt: 0 }}>
          <NavPill to="/distributor/overview" icon={<DashboardIcon />} label="Overview" />
          <NavPill
            to="/distributor/shipments"
            icon={<LocalShippingIcon />}
            label="Shipments"
            badge={pendingShipments}
            color="warning"
          />
          <NavPill
            to="/distributor/products"
            icon={<Inventory2Icon />}
            label="Products"
            badge={lowStockAlerts}
            color="error"
          />
          <NavPill
            to="/distributor/analytics"
            icon={<InsightsIcon />}
            label="Analytics"
            badge={newMessages}
            color="info"
          />
          <NavPill to="/distributor/settings" icon={<SettingsIcon />} label="Settings" />
        </List>

        <Divider />

        {/* Logout only */}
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