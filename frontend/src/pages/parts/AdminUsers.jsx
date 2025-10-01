// src/pages/parts/AdminUsers.jsx
import React, { useEffect, useMemo, useState } from "react";
import {
  Box,
  Paper,
  Typography,
  TextField,
  Grid,
  Button,
  IconButton,
  MenuItem,
  Select,
  InputLabel,
  FormControl,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  Avatar,
  Chip,
  Drawer,
  List,
  ListItem,
  ListItemText,
  Divider,
  TablePagination,
  Tooltip
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import MoreVertIcon from "@mui/icons-material/MoreVert";
import DownloadIcon from "@mui/icons-material/Download";
import PersonOffIcon from "@mui/icons-material/PersonOff";
import StarIcon from "@mui/icons-material/Star";
import PersonAddIcon from "@mui/icons-material/PersonAdd";
import { saveAs } from "file-saver";

/**
 * AdminUsers.jsx
 * - Demo user management view for admin
 * - Features:
 *   - Search (name / email)
 *   - Role filter
 *   - Status (active / suspended)
 *   - Paginated table
 *   - Drawer for user details + actions (suspend/activate, promote/demote)
 *   - Export CSV of filtered users
 *
 * Note: replace mock calls with API endpoints in production.
 */

// mock seed users
function seedUsers() {
  return [
    { id: "U1001", name: "Praneetha R", email: "praneetha@example.com", role: "consumer", status: "active", joined: "2024-11-02", phone: "9876543210", city: "Hyderabad" },
    { id: "U1002", name: "Ravi K", email: "ravi@example.com", role: "retailer", status: "active", joined: "2024-07-14", phone: "9123456780", city: "Visakhapatnam" },
    { id: "U1003", name: "Sita M", email: "sita@example.com", role: "farmer", status: "suspended", joined: "2023-09-19", phone: "9001234567", city: "Warangal" },
    { id: "U1004", name: "Vikram P", email: "vikram@example.com", role: "distributor", status: "active", joined: "2025-02-01", phone: "9445566770", city: "Nellore" },
    { id: "U1005", name: "Admin One", email: "admin@example.com", role: "admin", status: "active", joined: "2022-12-05", phone: "9000000000", city: "Hyderabad" },
    // ... add more demo rows if desired
  ];
}

function arrayToCSV(rows, cols) {
  const header = cols.join(",");
  const body = rows.map(r => cols.map(c => {
    const v = r[c] ?? "";
    const s = typeof v === "string" ? v.replace(/"/g, '""') : v;
    return `"${s}"`;
  }).join(","));
  return [header, ...body].join("\n");
}

export default function AdminUsers() {
  const [users, setUsers] = useState(() => seedUsers());
  const [q, setQ] = useState("");
  const [roleFilter, setRoleFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");

  // pagination
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(6);

  // drawer
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [activeUser, setActiveUser] = useState(null);

  // derived filtered list
  const filtered = useMemo(() => {
    let arr = users.slice();
    if (q.trim()) {
      const qq = q.trim().toLowerCase();
      arr = arr.filter(u => (u.name || "").toLowerCase().includes(qq) || (u.email || "").toLowerCase().includes(qq));
    }
    if (roleFilter !== "All") arr = arr.filter(u => u.role === roleFilter);
    if (statusFilter !== "All") arr = arr.filter(u => u.status === statusFilter);
    return arr;
  }, [users, q, roleFilter, statusFilter]);

  // paginated slice
  const pageSlice = useMemo(() => {
    const start = page * rowsPerPage;
    return filtered.slice(start, start + rowsPerPage);
  }, [filtered, page, rowsPerPage]);

  // actions
  const openUser = (user) => {
    setActiveUser(user);
    setDrawerOpen(true);
  };

  const toggleSuspend = (id) => {
    setUsers(prev => prev.map(u => u.id === id ? { ...u, status: u.status === "active" ? "suspended" : "active" } : u));
    if (activeUser?.id === id) setActiveUser(u => ({ ...u, status: u.status === "active" ? "suspended" : "active" }));
  };

  const promoteToAdmin = (id) => {
    setUsers(prev => prev.map(u => u.id === id ? { ...u, role: "admin" } : u));
    if (activeUser?.id === id) setActiveUser(u => ({ ...u, role: "admin" }));
  };

  const demoteToConsumer = (id) => {
    setUsers(prev => prev.map(u => u.id === id ? { ...u, role: "consumer" } : u));
    if (activeUser?.id === id) setActiveUser(u => ({ ...u, role: "consumer" }));
  };

  const exportFilteredCSV = () => {
    const cols = ["id", "name", "email", "role", "status", "joined", "phone", "city"];
    const csv = arrayToCSV(filtered, cols);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    saveAs(blob, "users_filtered.csv");
  };

  // small simulated create user function (demo)
  const addDemoUser = () => {
    const id = `U${1000 + Math.floor(Math.random() * 9000)}`;
    const newUser = {
      id,
      name: `User ${id}`,
      email: `user${id}@example.com`,
      role: "consumer",
      status: "active",
      joined: new Date().toISOString().slice(0, 10),
      phone: `9${Math.floor(100000000 + Math.random() * 900000000)}`,
      city: "Unknown"
    };
    setUsers(prev => [newUser, ...prev]);
  };

  useEffect(() => {
    // reset page if filtered length changed and page is now out of bounds
    if (page > 0 && page * rowsPerPage >= filtered.length) {
      setPage(0);
    }
  }, [filtered.length, page, rowsPerPage]);

  return (
    <Box sx={{ p: { xs: 2, md: 4 }, maxWidth: 1200, mx: "auto" }}>
      <Box sx={{ display: "flex", justifyContent: "space-between", mb: 3, alignItems: "center" }}>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 800 }}>Users</Typography>
          <Typography variant="body2" color="text.secondary">Manage platform users — search, filter, and take actions.</Typography>
        </Box>

        <Box sx={{ display: "flex", gap: 1 }}>
          <Button startIcon={<DownloadIcon />} variant="outlined" onClick={exportFilteredCSV}>Export view</Button>
          <Button startIcon={<PersonAddIcon />} variant="contained" onClick={addDemoUser}>Add demo user</Button>
        </Box>
      </Box>

      {/* controls */}
      <Paper sx={{ p: 2, mb: 2 }}>
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} md={5}>
            <TextField
              size="small"
              fullWidth
              placeholder="Search by name or email"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              InputProps={{
                startAdornment: <SearchIcon sx={{ mr: 1, color: "text.secondary" }} />
              }}
            />
          </Grid>

          <Grid item xs={6} md={3}>
            <FormControl fullWidth size="small">
              <InputLabel>Role</InputLabel>
              <Select label="Role" value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)}>
                <MenuItem value="All">All</MenuItem>
                <MenuItem value="admin">Admin</MenuItem>
                <MenuItem value="farmer">Farmer</MenuItem>
                <MenuItem value="retailer">Retailer</MenuItem>
                <MenuItem value="distributor">Distributor</MenuItem>
                <MenuItem value="consumer">Consumer</MenuItem>
              </Select>
            </FormControl>
          </Grid>

          <Grid item xs={6} md={2}>
            <FormControl fullWidth size="small">
              <InputLabel>Status</InputLabel>
              <Select label="Status" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
                <MenuItem value="All">All</MenuItem>
                <MenuItem value="active">Active</MenuItem>
                <MenuItem value="suspended">Suspended</MenuItem>
              </Select>
            </FormControl>
          </Grid>

          <Grid item xs={12} md={2} sx={{ display: "flex", justifyContent: "flex-end" }}>
            <Typography variant="caption" color="text.secondary" sx={{ alignSelf: "center" }}>
              Showing {filtered.length} users
            </Typography>
          </Grid>
        </Grid>
      </Paper>

      {/* table */}
      <Paper>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>User</TableCell>
              <TableCell>Email</TableCell>
              <TableCell>Role</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Joined</TableCell>
              <TableCell align="right">Actions</TableCell>
            </TableRow>
          </TableHead>

          <TableBody>
            {pageSlice.map(u => (
              <TableRow key={u.id} hover>
                <TableCell>
                  <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                    <Avatar sx={{ bgcolor: "#60a5fa" }}>{(u.name || "U")[0]}</Avatar>
                    <Box>
                      <Typography sx={{ fontWeight: 700 }}>{u.name}</Typography>
                      <Typography variant="caption" color="text.secondary">{u.city}</Typography>
                    </Box>
                  </Box>
                </TableCell>

                <TableCell>{u.email}</TableCell>

                <TableCell>
                  <Chip label={u.role} size="small" color={u.role === "admin" ? "secondary" : "default"} />
                </TableCell>

                <TableCell>
                  <Chip label={u.status} size="small" color={u.status === "active" ? "success" : "warning"} />
                </TableCell>

                <TableCell>{u.joined}</TableCell>

                <TableCell align="right">
                  <Tooltip title="View details"><IconButton onClick={() => openUser(u)}><MoreVertIcon /></IconButton></Tooltip>
                </TableCell>
              </TableRow>
            ))}

            {pageSlice.length === 0 && (
              <TableRow>
                <TableCell colSpan={6} align="center" sx={{ py: 6 }}>
                  <Typography color="text.secondary">No users found</Typography>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>

        <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", p: 2 }}>
          <Typography variant="caption" color="text.secondary">Page {page + 1} of {Math.max(1, Math.ceil(filtered.length / rowsPerPage))}</Typography>

          <TablePagination
            component="div"
            count={filtered.length}
            page={page}
            onPageChange={(e, p) => setPage(p)}
            rowsPerPage={rowsPerPage}
            onRowsPerPageChange={(e) => { setRowsPerPage(parseInt(e.target.value, 10)); setPage(0); }}
            rowsPerPageOptions={[5, 6, 10, 20]}
          />
        </Box>
      </Paper>

      {/* Drawer: user details + actions */}
      <Drawer anchor="right" open={drawerOpen} onClose={() => setDrawerOpen(false)}>
        <Box sx={{ width: { xs: 320, md: 480 }, p: 3 }}>
          {!activeUser ? (
            <Typography>Loading...</Typography>
          ) : (
            <>
              <Box sx={{ display: "flex", gap: 2, alignItems: "center", mb: 2 }}>
                <Avatar sx={{ bgcolor: "#60a5fa", width: 64, height: 64 }}>{activeUser.name?.[0]}</Avatar>
                <div>
                  <Typography variant="h6" sx={{ fontWeight: 800 }}>{activeUser.name}</Typography>
                  <Typography variant="body2" color="text.secondary">{activeUser.email}</Typography>
                </div>
              </Box>

              <List dense>
                <ListItem>
                  <ListItemText primary="Role" secondary={activeUser.role} />
                </ListItem>
                <Divider />
                <ListItem>
                  <ListItemText primary="Status" secondary={activeUser.status} />
                </ListItem>
                <Divider />
                <ListItem>
                  <ListItemText primary="Phone" secondary={activeUser.phone || "—"} />
                </ListItem>
                <Divider />
                <ListItem>
                  <ListItemText primary="City" secondary={activeUser.city || "—"} />
                </ListItem>
                <Divider />
                <ListItem>
                  <ListItemText primary="Joined" secondary={activeUser.joined || "—"} />
                </ListItem>
              </List>

              <Box sx={{ display: "flex", gap: 1, mt: 2 }}>
                <Button
                  startIcon={<PersonOffIcon />}
                  color={activeUser.status === "active" ? "warning" : "success"}
                  variant="contained"
                  onClick={() => toggleSuspend(activeUser.id)}
                >
                  {activeUser.status === "active" ? "Suspend" : "Activate"}
                </Button>

                {activeUser.role !== "admin" ? (
                  <Button startIcon={<StarIcon />} variant="outlined" onClick={() => promoteToAdmin(activeUser.id)}>
                    Promote to admin
                  </Button>
                ) : (
                  <Button startIcon={<PersonAddIcon />} variant="outlined" onClick={() => demoteToConsumer(activeUser.id)}>
                    Demote to consumer
                  </Button>
                )}
              </Box>
            </>
          )}
        </Box>
      </Drawer>
    </Box>
  );
}