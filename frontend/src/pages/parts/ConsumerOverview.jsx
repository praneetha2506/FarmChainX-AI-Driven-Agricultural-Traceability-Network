// src/pages/parts/ConsumerOverview.jsx
import React, { useMemo } from "react";
import {
  Box,
  Grid,
  Paper,
  Typography,
  Avatar,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  Chip,
  Divider,
} from "@mui/material";
import ShoppingCartIcon from "@mui/icons-material/ShoppingCart";
import FavoriteIcon from "@mui/icons-material/Favorite";
import ReceiptLongIcon from "@mui/icons-material/ReceiptLong";
import StarIcon from "@mui/icons-material/Star";

// Demo orders
const demoOrders = [
  { id: "O-3001", product: "Wheat - 25kg", date: "2025-09-16", amount: 1200, status: "Delivered" },
  { id: "O-3002", product: "Sunflower Oil - 5L", date: "2025-09-18", amount: 520, status: "Shipped" },
  { id: "O-3003", product: "Moong Dal - 10kg", date: "2025-09-20", amount: 760, status: "Pending" },
];

function KPI({ label, value, icon, bg }) {
  return (
    <Paper sx={{ p: 3, display: "flex", gap: 2, alignItems: "center", borderRadius: 2 }}>
      <Avatar sx={{ bgcolor: bg, width: 64, height: 64 }}>{icon}</Avatar>
      <Box>
        <Typography variant="caption" color="text.secondary">{label}</Typography>
        <Typography variant="h4" sx={{ fontWeight: 800 }}>{value}</Typography>
      </Box>
    </Paper>
  );
}

export default function ConsumerOverview() {
  // get username from localStorage (or fallback)
  const name = (localStorage.getItem("consumer_name") || "Praneetha");

  // KPI values (demo)
  const kpis = useMemo(() => ({
    cartItems: 2,
    wishlist: 5,
    ordersThisMonth: 3,
    avgSpend: "₹ 1,120"
  }), []);

  return (
    <Box sx={{ p: { xs: 2, md: 4 }, maxWidth: 1100, mx: "auto" }}>
      {/* Welcome header */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" sx={{ fontWeight: 900 }}>
          Welcome back, {name} 👋
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
          Here’s your dashboard summary — KPIs and recent orders at a glance.
        </Typography>
      </Box>

      {/* KPI Row */}
      <Grid container spacing={2} mb={4}>
        <Grid item xs={12} sm={6} md={3}>
          <KPI
            label="Items in cart"
            value={kpis.cartItems}
            icon={<ShoppingCartIcon sx={{ fontSize: 28 }} />}
            bg="#2563eb"
          />
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <KPI
            label="Wishlist"
            value={kpis.wishlist}
            icon={<FavoriteIcon sx={{ fontSize: 28 }} />}
            bg="#7c3aed"
          />
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <KPI
            label="Orders (this month)"
            value={kpis.ordersThisMonth}
            icon={<ReceiptLongIcon sx={{ fontSize: 28 }} />}
            bg="#f59e0b"
          />
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <KPI
            label="Avg spend / order"
            value={kpis.avgSpend}
            icon={<StarIcon sx={{ fontSize: 28 }} />}
            bg="#10b981"
          />
        </Grid>
      </Grid>

      {/* Recent orders */}
      <Paper sx={{ p: 3 }}>
        <Typography variant="h6" sx={{ fontWeight: 800, mb: 2 }}>
          Recent Orders
        </Typography>

        <List>
          {demoOrders.map((o) => (
            <React.Fragment key={o.id}>
              <ListItem alignItems="flex-start" sx={{ py: 2 }}>
                <ListItemAvatar>
                  <Avatar
                    sx={{
                      bgcolor:
                        o.status === "Delivered"
                          ? "#10b981"
                          : o.status === "Shipped"
                          ? "#0ea5e9"
                          : "#f59e0b",
                    }}
                  >
                    {o.product[0]}
                  </Avatar>
                </ListItemAvatar>

                <ListItemText
                  primary={
                    <Box sx={{ display: "flex", justifyContent: "space-between", gap: 2 }}>
                      <Box>
                        <Typography sx={{ fontWeight: 700 }}>{o.product}</Typography>
                        <Typography variant="caption" color="text.secondary">
                          {o.date}
                        </Typography>
                      </Box>
                      <Box sx={{ textAlign: "right" }}>
                        <Typography sx={{ fontWeight: 800 }}>₹{o.amount}</Typography>
                        <Chip
                          label={o.status}
                          size="small"
                          sx={{ mt: 1 }}
                          color={
                            o.status === "Delivered"
                              ? "success"
                              : o.status === "Shipped"
                              ? "info"
                              : "warning"
                          }
                        />
                      </Box>
                    </Box>
                  }
                  secondary={
                    <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                      Order ID: {o.id}
                    </Typography>
                  }
                />
              </ListItem>
              <Divider />
            </React.Fragment>
          ))}
        </List>
      </Paper>
    </Box>
  );
}