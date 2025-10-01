// src/pages/parts/DistributorShipments.jsx
import React, { useState, useMemo, useEffect } from "react";
import {
  Box,
  Grid,
  Paper,
  Typography,
  Avatar,
  Chip,
  Button,
  TextField,
  IconButton,
  Tooltip,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  Checkbox,
  TablePagination,
  Drawer,
  List,
  ListItem,
  ListItemText,
  Divider,
  Stack,
} from "@mui/material";

import SearchIcon from "@mui/icons-material/Search";
import DownloadIcon from "@mui/icons-material/Download";
import LocalShippingIcon from "@mui/icons-material/LocalShipping";
import CancelIcon from "@mui/icons-material/Cancel";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import RefreshIcon from "@mui/icons-material/Refresh";
import VisibilityIcon from "@mui/icons-material/Visibility";
import { format } from "date-fns";

// status → color mapping
const statusColor = (s) => {
  if (s === "Pending") return "warning";
  if (s === "Shipped") return "info";
  if (s === "Delivered") return "success";
  if (s === "Cancelled") return "error";
  return "default";
};

// mock seed shipments
function seedShipments() {
  const now = Date.now();
  return [
    {
      id: "S1001",
      retailer: "Retailer A",
      items: 120,
      value: 3200,
      status: "Pending",
      eta: new Date(now + 2 * 24 * 3600 * 1000),
      region: "East",
    },
    {
      id: "S1002",
      retailer: "Retailer B",
      items: 60,
      value: 1800,
      status: "Shipped",
      eta: new Date(now + 1 * 24 * 3600 * 1000),
      region: "North",
    },
    {
      id: "S1003",
      retailer: "Retailer C",
      items: 200,
      value: 7200,
      status: "Delivered",
      eta: new Date(now - 1 * 24 * 3600 * 1000),
      region: "West",
    },
  ];
}

// helper: export to CSV
function arrayToCSV(rows, columns) {
  const header = columns.join(",");
  const body = rows
    .map((r) =>
      columns
        .map((c) => {
          const v = r[c] ?? "";
          if (typeof v === "string" && v.includes(","))
            return `"${v.replace(/"/g, '""')}"`;
          return v;
        })
        .join(",")
    )
    .join("\n");
  return [header, body].join("\n");
}

export default function DistributorShipments() {
  const [shipments, setShipments] = useState(seedShipments());
  const [q, setQ] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [regionFilter, setRegionFilter] = useState("All");
  const [selected, setSelected] = useState([]);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(6);

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [active, setActive] = useState(null);

  // quick stats
  const stats = useMemo(() => {
    return {
      total: shipments.length,
      pending: shipments.filter((s) => s.status === "Pending").length,
      shipped: shipments.filter((s) => s.status === "Shipped").length,
      delivered: shipments.filter((s) => s.status === "Delivered").length,
      cancelled: shipments.filter((s) => s.status === "Cancelled").length,
    };
  }, [shipments]);

  // filtered results
  const filtered = useMemo(() => {
    let arr = shipments.slice();
    if (q.trim()) {
      const QQ = q.trim().toLowerCase();
      arr = arr.filter(
        (s) =>
          s.id.toLowerCase().includes(QQ) ||
          s.retailer.toLowerCase().includes(QQ) ||
          (s.region || "").toLowerCase().includes(QQ)
      );
    }
    if (statusFilter !== "All") {
      arr = arr.filter((s) => s.status === statusFilter);
    }
    if (regionFilter !== "All") {
      arr = arr.filter((s) => s.region === regionFilter);
    }
    return arr;
  }, [shipments, q, statusFilter, regionFilter]);

  const pageSlice = useMemo(() => {
    const start = page * rowsPerPage;
    return filtered.slice(start, start + rowsPerPage);
  }, [filtered, page, rowsPerPage]);

  // select toggle
  const toggleSelect = (id) => {
    setSelected((s) =>
      s.includes(id) ? s.filter((x) => x !== id) : [...s, id]
    );
  };

  const toggleSelectAll = (checked) => {
    if (checked) setSelected(pageSlice.map((r) => r.id));
    else setSelected([]);
  };

  // status updates
  const updateStatus = (id, newStatus) => {
    setShipments((prev) =>
      prev.map((s) => (s.id === id ? { ...s, status: newStatus } : s))
    );
  };

  // bulk actions
  const bulkMarkShipped = () => {
    setShipments((prev) =>
      prev.map((s) =>
        selected.includes(s.id) ? { ...s, status: "Shipped" } : s
      )
    );
    setSelected([]);
  };

  const exportCSV = () => {
    const csv = arrayToCSV(filtered, [
      "id",
      "retailer",
      "items",
      "value",
      "status",
      "region",
    ]);
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "shipments.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  // simulate live arrivals
  useEffect(() => {
    const timer = setInterval(() => {
      const id = `S${Math.floor(1000 + Math.random() * 9000)}`;
      const regions = ["North", "South", "East", "West"];
      const newShip = {
        id,
        retailer: ["Retailer X", "Retailer Y", "Retailer Z"][
          Math.floor(Math.random() * 3)
        ],
        items: 10 + Math.floor(Math.random() * 150),
        value: 500 + Math.floor(Math.random() * 4000),
        status: "Pending",
        eta: new Date(Date.now() + Math.floor(Math.random() * 7) * 24 * 3600 * 1000),
        region: regions[Math.floor(Math.random() * 4)],
      };
      setShipments((prev) => [newShip, ...prev].slice(0, 40));
    }, 20000);
    return () => clearInterval(timer);
  }, []);

  return (
    <Box sx={{ p: { xs: 2, md: 3 }, width: "100%", maxWidth: 1300, mx: "auto" }}>
      {/* Header */}
      <Box sx={{ display: "flex", justifyContent: "space-between", mb: 3 }}>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 800 }}>
            Shipments
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Manage distributor shipments — live tracking, filters and bulk actions.
          </Typography>
        </Box>
        <Box sx={{ display: "flex", gap: 1 }}>
          <Button startIcon={<DownloadIcon />} variant="outlined" onClick={exportCSV}>
            Export
          </Button>
          <Button
            startIcon={<RefreshIcon />}
            variant="contained"
            onClick={() => setShipments(seedShipments())}
          >
            Reset Demo
          </Button>
        </Box>
      </Box>

      {/* Quick stats */}
      <Grid container spacing={2} mb={3}>
        {[
          { label: "Total", value: stats.total, color: "#2563eb" },
          { label: "Pending", value: stats.pending, color: "#f59e0b" },
          { label: "Shipped", value: stats.shipped, color: "#0ea5e9" },
          { label: "Delivered", value: stats.delivered, color: "#16a34a" },
        ].map((s, i) => (
          <Grid item xs={12} sm={6} md={3} key={i}>
            <Paper sx={{ p: 3, display: "flex", gap: 2, alignItems: "center" }}>
              <Avatar sx={{ bgcolor: s.color, width: 56, height: 56 }}>
                <LocalShippingIcon />
              </Avatar>
              <Box>
                <Typography variant="caption" color="text.secondary">
                  {s.label}
                </Typography>
                <Typography variant="h5" sx={{ fontWeight: 800 }}>
                  {s.value}
                </Typography>
              </Box>
            </Paper>
          </Grid>
        ))}
      </Grid>

      {/* Filters */}
      <Paper sx={{ p: 2, mb: 2 }}>
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} md={4}>
            <TextField
              fullWidth
              size="small"
              placeholder="Search by id, retailer, region"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              InputProps={{ startAdornment: <SearchIcon sx={{ mr: 1 }} /> }}
            />
          </Grid>
          <Grid item xs={6} md={3}>
            <FormControl fullWidth size="small">
              <InputLabel>Status</InputLabel>
              <Select
                value={statusFilter}
                label="Status"
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <MenuItem value="All">All</MenuItem>
                <MenuItem value="Pending">Pending</MenuItem>
                <MenuItem value="Shipped">Shipped</MenuItem>
                <MenuItem value="Delivered">Delivered</MenuItem>
                <MenuItem value="Cancelled">Cancelled</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={6} md={3}>
            <FormControl fullWidth size="small">
              <InputLabel>Region</InputLabel>
              <Select
                value={regionFilter}
                label="Region"
                onChange={(e) => setRegionFilter(e.target.value)}
              >
                <MenuItem value="All">All</MenuItem>
                <MenuItem value="North">North</MenuItem>
                <MenuItem value="South">South</MenuItem>
                <MenuItem value="East">East</MenuItem>
                <MenuItem value="West">West</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} md={2} sx={{ textAlign: "right" }}>
            <Button variant="contained" onClick={bulkMarkShipped}>
              Mark Shipped
            </Button>
          </Grid>
        </Grid>
      </Paper>

      {/* Table */}
      <Paper>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell padding="checkbox">
                <Checkbox
                  checked={
                    selected.length > 0 && selected.length === pageSlice.length
                  }
                  indeterminate={
                    selected.length > 0 && selected.length < pageSlice.length
                  }
                  onChange={(e) => toggleSelectAll(e.target.checked)}
                />
              </TableCell>
              <TableCell>Shipment</TableCell>
              <TableCell>Retailer</TableCell>
              <TableCell>Items</TableCell>
              <TableCell>Value</TableCell>
              <TableCell>ETA</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Region</TableCell>
              <TableCell align="right">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {pageSlice.map((s) => (
              <TableRow key={s.id} hover>
                <TableCell padding="checkbox">
                  <Checkbox
                    checked={selected.includes(s.id)}
                    onChange={() => toggleSelect(s.id)}
                  />
                </TableCell>
                <TableCell>{s.id}</TableCell>
                <TableCell>{s.retailer}</TableCell>
                <TableCell>{s.items}</TableCell>
                <TableCell>₹{s.value}</TableCell>
                <TableCell>{format(new Date(s.eta), "dd MMM")}</TableCell>
                <TableCell>
                  <Chip label={s.status} color={statusColor(s.status)} />
                </TableCell>
                <TableCell>{s.region}</TableCell>
                <TableCell align="right">
                  <Tooltip title="View">
                    <IconButton onClick={() => { setActive(s); setDrawerOpen(true); }}>
                      <VisibilityIcon />
                    </IconButton>
                  </Tooltip>
                  {s.status === "Pending" && (
                    <>
                      <Tooltip title="Mark shipped">
                        <IconButton
                          color="info"
                          onClick={() => updateStatus(s.id, "Shipped")}
                        >
                          <LocalShippingIcon />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Cancel">
                        <IconButton
                          color="error"
                          onClick={() => updateStatus(s.id, "Cancelled")}
                        >
                          <CancelIcon />
                        </IconButton>
                      </Tooltip>
                    </>
                  )}
                  {s.status === "Shipped" && (
                    <Tooltip title="Mark delivered">
                      <IconButton
                        color="success"
                        onClick={() => updateStatus(s.id, "Delivered")}
                      >
                        <CheckCircleIcon />
                      </IconButton>
                    </Tooltip>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>

        <Box sx={{ display: "flex", justifyContent: "space-between", p: 2 }}>
          <Typography variant="caption" color="text.secondary">
            Showing {filtered.length} shipments
          </Typography>
          <TablePagination
            component="div"
            count={filtered.length}
            page={page}
            onPageChange={(e, p) => setPage(p)}
            rowsPerPage={rowsPerPage}
            onRowsPerPageChange={(e) => {
              setRowsPerPage(parseInt(e.target.value, 10));
              setPage(0);
            }}
            rowsPerPageOptions={[5, 6, 10, 20]}
          />
        </Box>
      </Paper>

      {/* Drawer details */}
      <Drawer
        anchor="right"
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
      >
        <Box sx={{ width: 360, p: 3 }}>
          {!active ? (
            <Typography>Loading...</Typography>
          ) : (
            <>
              <Typography variant="h6" sx={{ fontWeight: 800 }}>
                {active.id}
              </Typography>
              <Divider sx={{ my: 2 }} />
              <List dense>
                <ListItem>
                  <ListItemText
                    primary="Retailer"
                    secondary={active.retailer}
                  />
                </ListItem>
                <ListItem>
                  <ListItemText primary="Items" secondary={active.items} />
                </ListItem>
                <ListItem>
                  <ListItemText
                    primary="Value"
                    secondary={`₹${active.value}`}
                  />
                </ListItem>
                <ListItem>
                  <ListItemText
                    primary="ETA"
                    secondary={format(new Date(active.eta), "dd MMM yyyy")}
                  />
                </ListItem>
                <ListItem>
                  <ListItemText primary="Region" secondary={active.region} />
                </ListItem>
                <ListItem>
                  <ListItemText primary="Status" secondary={active.status} />
                </ListItem>
              </List>
            </>
          )}
        </Box>
      </Drawer>
    </Box>
  );
}