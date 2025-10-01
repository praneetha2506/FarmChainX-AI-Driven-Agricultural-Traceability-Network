// src/pages/parts/AdminComplaints.jsx
import React, { useMemo, useState, useEffect } from "react";
import {
  Box,
  Paper,
  Typography,
  TextField,
  Grid,
  Button,
  IconButton,
  Select,
  MenuItem,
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
  Tooltip,
  Stack,
 TextareaAutosize
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import DownloadIcon from "@mui/icons-material/Download";
import AssignmentIndIcon from "@mui/icons-material/AssignmentInd";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import ReplyIcon from "@mui/icons-material/Reply";
import SaveAltIcon from "@mui/icons-material/SaveAlt";
import CloseIcon from "@mui/icons-material/Close";
import { saveAs } from "file-saver";

/**
 * AdminComplaints.jsx
 *
 * Features:
 * - Demo seed complaints (in-memory)
 * - Search (by id, user name, subject)
 * - Filters: status, priority
 * - Table with pagination
 * - Drawer for complaint details, admin response, assign, change status
 * - Bulk export of filtered complaints (CSV)
 *
 * Replace demo data/actions with real API calls in production.
 */

// demo complaints
function seedComplaints() {
  return [
    {
      id: "C2001",
      user: "Praneetha R",
      userEmail: "praneetha@example.com",
      subject: "Damaged rice batch",
      message: "Received a damaged rice packet. Packaging torn and grains wet.",
      priority: "High",
      status: "Open",
      createdAt: "2025-09-20 09:12",
      assignedTo: null,
      notes: [
        { by: "System", text: "Complaint received", at: "2025-09-20 09:12" }
      ]
    },
    {
      id: "C2002",
      user: "Ravi K",
      userEmail: "ravi@example.com",
      subject: "Late shipment",
      message: "Shipment delayed beyond ETA, retailer upset.",
      priority: "Medium",
      status: "In Progress",
      createdAt: "2025-09-19 13:45",
      assignedTo: "Ops1",
      notes: [
        { by: "Ops1", text: "Investigating with logistics", at: "2025-09-19 14:10" }
      ]
    },
    {
      id: "C2003",
      user: "Sita M",
      userEmail: "sita@example.com",
      subject: "Incorrect billing",
      message: "Charged extra for weight difference.",
      priority: "Low",
      status: "Resolved",
      createdAt: "2025-09-18 11:22",
      assignedTo: "Support2",
      notes: [
        { by: "Support2", text: "Refund applied; customer notified", at: "2025-09-18 12:05" }
      ]
    }
  ];
}

function rowsToCSV(rows, cols) {
  const header = cols.join(",");
  const body = rows.map(r => cols.map(c => {
    const v = r[c] ?? "";
    if (typeof v === "string" && v.includes(",")) return `"${v.replace(/"/g, '""')}"`;
    return `"${v}"`;
  }).join(","));
  return [header, ...body].join("\n");
}

export default function AdminComplaints() {
  const [complaints, setComplaints] = useState(() => seedComplaints());
  const [q, setQ] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [priorityFilter, setPriorityFilter] = useState("All");

  // paging
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(6);

  // drawer state
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [active, setActive] = useState(null);

  // response text
  const [responseText, setResponseText] = useState("");
  const [assignTo, setAssignTo] = useState("");

  // derived filtered list
  const filtered = useMemo(() => {
    let arr = complaints.slice().reverse(); // show newest first
    if (q.trim()) {
      const QQ = q.trim().toLowerCase();
      arr = arr.filter(c =>
        c.id.toLowerCase().includes(QQ) ||
        c.user.toLowerCase().includes(QQ) ||
        c.subject.toLowerCase().includes(QQ)
      );
    }
    if (statusFilter !== "All") arr = arr.filter(c => c.status === statusFilter);
    if (priorityFilter !== "All") arr = arr.filter(c => c.priority === priorityFilter);
    return arr;
  }, [complaints, q, statusFilter, priorityFilter]);

  const pageSlice = useMemo(() => {
    const start = page * rowsPerPage;
    return filtered.slice(start, start + rowsPerPage);
  }, [filtered, page, rowsPerPage]);

  useEffect(() => {
    // keep page valid when filtering
    if (page > 0 && page * rowsPerPage >= filtered.length) setPage(0);
  }, [filtered.length, page, rowsPerPage]);

  // open drawer
  function openComplaint(c) {
    setActive(c);
    setResponseText("");
    setAssignTo(c.assignedTo || "");
    setDrawerOpen(true);
  }

  function closeDrawer() {
    setDrawerOpen(false);
    setActive(null);
    setResponseText("");
    setAssignTo("");
  }

  // actions
  function changeStatus(id, newStatus, noteText) {
    setComplaints(prev => prev.map(c => c.id === id ? {
      ...c,
      status: newStatus,
      notes: [...(c.notes || []), { by: "Admin", text: noteText ?? `Status changed to ${newStatus}`, at: new Date().toLocaleString() }]
    } : c));
    // update active if open
    if (active?.id === id) {
      setActive(a => ({ ...a, status: newStatus, notes: [...a.notes, { by: "Admin", text: noteText ?? `Status changed to ${newStatus}`, at: new Date().toLocaleString() }] }));
    }
  }

  function assignComplaint(id, assignee, noteText) {
    setComplaints(prev => prev.map(c => c.id === id ? {
      ...c,
      assignedTo: assignee,
      notes: [...(c.notes || []), { by: "Admin", text: noteText ?? `Assigned to ${assignee}`, at: new Date().toLocaleString() }]
    } : c));
    if (active?.id === id) {
      setActive(a => ({ ...a, assignedTo: assignee, notes: [...a.notes, { by: "Admin", text: noteText ?? `Assigned to ${assignee}`, at: new Date().toLocaleString() }] }));
    }
  }

  function respondToComplaint(id, response) {
    if (!response || !response.trim()) return alert("Enter a response.");
    setComplaints(prev => prev.map(c => c.id === id ? {
      ...c,
      notes: [...(c.notes || []), { by: "Admin", text: response, at: new Date().toLocaleString() }]
    } : c));
    if (active?.id === id) {
      setActive(a => ({ ...a, notes: [...a.notes, { by: "Admin", text: response, at: new Date().toLocaleString() }] }));
    }
    setResponseText("");
    // For demo, optionally auto-change status to In Progress
    changeStatus(id, "In Progress", "Admin responded — moved to In Progress");
  }

  function exportFiltered() {
    const cols = ["id", "user", "userEmail", "subject", "priority", "status", "assignedTo", "createdAt"];
    const csv = rowsToCSV(filtered, cols);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    saveAs(blob, "complaints_filtered.csv");
  }

  // small helper to add demo complaint
  function addDemoComplaint() {
    const id = `C${2000 + Math.floor(Math.random() * 9000)}`;
    const newC = {
      id,
      user: `Demo User ${id}`,
      userEmail: `demo${id}@example.com`,
      subject: "Sample complaint",
      message: "This is a demo complaint for presentation.",
      priority: ["Low", "Medium", "High"][Math.floor(Math.random() * 3)],
      status: "Open",
      createdAt: new Date().toLocaleString(),
      assignedTo: null,
      notes: [{ by: "System", text: "Demo created", at: new Date().toLocaleString() }]
    };
    setComplaints(prev => [newC, ...prev]);
  }

  return (
    <Box sx={{ p: { xs: 2, md: 4 }, maxWidth: 1200, mx: "auto" }}>
      {/* header */}
      <Box sx={{ display: "flex", justifyContent: "space-between", mb: 3 }}>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 800 }}>User Complaints</Typography>
          <Typography variant="body2" color="text.secondary">Track, assign and resolve user complaints. Live demo data is editable.</Typography>
        </Box>

        <Box sx={{ display: "flex", gap: 1 }}>
          <Button startIcon={<DownloadIcon />} variant="outlined" onClick={exportFiltered}>Export</Button>
          <Button startIcon={<SaveAltIcon />} variant="contained" onClick={addDemoComplaint}>Add demo</Button>
        </Box>
      </Box>

      {/* controls */}
      <Paper sx={{ p: 2, mb: 2 }}>
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} md={5}>
            <TextField
              size="small"
              fullWidth
              placeholder="Search by id, user or subject"
              value={q}
              onChange={e => setQ(e.target.value)}
              InputProps={{ startAdornment: <SearchIcon sx={{ mr: 1, color: "text.secondary" }} /> }}
            />
          </Grid>

          <Grid item xs={6} md={3}>
            <FormControl fullWidth size="small">
              <InputLabel>Status</InputLabel>
              <Select value={statusFilter} label="Status" onChange={e => setStatusFilter(e.target.value)}>
                <MenuItem value="All">All</MenuItem>
                <MenuItem value="Open">Open</MenuItem>
                <MenuItem value="In Progress">In Progress</MenuItem>
                <MenuItem value="Resolved">Resolved</MenuItem>
                <MenuItem value="Closed">Closed</MenuItem>
              </Select>
            </FormControl>
          </Grid>

          <Grid item xs={6} md={2}>
            <FormControl fullWidth size="small">
              <InputLabel>Priority</InputLabel>
              <Select value={priorityFilter} label="Priority" onChange={e => setPriorityFilter(e.target.value)}>
                <MenuItem value="All">All</MenuItem>
                <MenuItem value="High">High</MenuItem>
                <MenuItem value="Medium">Medium</MenuItem>
                <MenuItem value="Low">Low</MenuItem>
              </Select>
            </FormControl>
          </Grid>

          <Grid item xs={12} md={2} sx={{ textAlign: "right" }}>
            <Typography variant="caption" color="text.secondary">Showing {filtered.length}</Typography>
          </Grid>
        </Grid>
      </Paper>

      {/* table */}
      <Paper>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Complaint</TableCell>
              <TableCell>Priority</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Assigned</TableCell>
              <TableCell>Received</TableCell>
              <TableCell align="right">Actions</TableCell>
            </TableRow>
          </TableHead>

          <TableBody>
            {pageSlice.map(c => (
              <TableRow key={c.id} hover>
                <TableCell>
                  <Box sx={{ display: "flex", gap: 2, alignItems: "center" }}>
                    <Avatar sx={{ bgcolor: "#60a5fa" }}>{(c.user || "U")[0]}</Avatar>
                    <Box>
                      <Typography sx={{ fontWeight: 700 }}>{c.id} — {c.subject}</Typography>
                      <Typography variant="caption" color="text.secondary">{c.user} • {c.userEmail}</Typography>
                    </Box>
                  </Box>
                </TableCell>

                <TableCell>
                  <Chip label={c.priority} color={c.priority === "High" ? "error" : c.priority === "Medium" ? "warning" : "default"} />
                </TableCell>

                <TableCell>
                  <Chip label={c.status} color={c.status === "Resolved" ? "success" : c.status === "In Progress" ? "info" : "default"} />
                </TableCell>

                <TableCell>{c.assignedTo || "—"}</TableCell>

                <TableCell>{c.createdAt}</TableCell>

                <TableCell align="right">
                  <Stack direction="row" spacing={1} justifyContent="flex-end">
                    <Tooltip title="Assign">
                      <IconButton onClick={() => { openComplaint(c); setAssignTo(c.assignedTo || ""); }}>
                        <AssignmentIndIcon />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Respond / details">
                      <IconButton onClick={() => openComplaint(c)}>
                        <ReplyIcon />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Quick resolve">
                      <IconButton onClick={() => changeStatus(c.id, "Resolved", "Resolved by admin (quick)")}>
                        <CheckCircleIcon color="success" />
                      </IconButton>
                    </Tooltip>
                  </Stack>
                </TableCell>
              </TableRow>
            ))}

            {pageSlice.length === 0 && (
              <TableRow>
                <TableCell colSpan={6} align="center" sx={{ py: 6 }}>
                  <Typography color="text.secondary">No complaints found</Typography>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>

        <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", p: 2 }}>
          <Typography variant="caption" color="text.secondary">Page {page + 1} / {Math.max(1, Math.ceil(filtered.length / rowsPerPage))}</Typography>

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

      {/* Drawer: details + respond */}
      <Drawer anchor="right" open={drawerOpen} onClose={closeDrawer}>
        <Box sx={{ width: { xs: 340, md: 560 }, p: 3, position: "relative" }}>
          <IconButton sx={{ position: "absolute", right: 8, top: 8 }} onClick={closeDrawer}><CloseIcon /></IconButton>

          {!active ? (
            <Typography>Loading...</Typography>
          ) : (
            <>
              <Box sx={{ display: "flex", gap: 2, alignItems: "center", mb: 2 }}>
                <Avatar sx={{ bgcolor: "#60a5fa", width: 64, height: 64 }}>{active.user?.[0]}</Avatar>
                <Box>
                  <Typography variant="h6" sx={{ fontWeight: 800 }}>{active.subject}</Typography>
                  <Typography variant="body2" color="text.secondary">{active.user} • {active.userEmail}</Typography>
                  <Typography variant="caption" color="text.secondary">{active.createdAt}</Typography>
                </Box>
              </Box>

              <Paper sx={{ p: 2, mb: 2, background: "#fafafa" }}>
                <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 1 }}>Message</Typography>
                <Typography variant="body2" color="text.secondary">{active.message}</Typography>
              </Paper>

              <Box sx={{ display: "flex", gap: 1, mb: 2 }}>
                <FormControl fullWidth size="small">
                  <InputLabel>Assign to</InputLabel>
                  <Select label="Assign to" value={assignTo} onChange={(e) => setAssignTo(e.target.value)}>
                    <MenuItem value="">Unassigned</MenuItem>
                    <MenuItem value="Ops1">Ops1</MenuItem>
                    <MenuItem value="Support2">Support2</MenuItem>
                    <MenuItem value="Logistics">Logistics</MenuItem>
                  </Select>
                </FormControl>

                <Button variant="contained" onClick={() => { assignComplaint(active.id, assignTo || null, `Assigned to ${assignTo || "unassigned"}`); }}>
                  Assign
                </Button>
              </Box>

              <Box sx={{ mb: 2 }}>
                <Typography variant="subtitle2">Admin response</Typography>
                <TextareaAutosize
                  minRows={4}
                  placeholder="Write a response to the user..."
                  style={{ width: "100%", padding: 12, borderRadius: 8, borderColor: "#e5e7eb" }}
                  value={responseText}
                  onChange={(e) => setResponseText(e.target.value)}
                />
                <Box sx={{ display: "flex", gap: 1, mt: 1 }}>
                  <Button startIcon={<ReplyIcon />} variant="contained" onClick={() => respondToComplaint(active.id, responseText)}>Send response</Button>
                  <Button variant="outlined" onClick={() => changeStatus(active.id, "Resolved", "Resolved by admin")}>Mark Resolved</Button>
                </Box>
              </Box>

              <Divider sx={{ my: 2 }} />

              <Typography variant="subtitle2" sx={{ mb: 1 }}>Timeline / Notes</Typography>
              <List dense>
                {active.notes && active.notes.slice().reverse().map((n, i) => (
                  <React.Fragment key={i}>
                    <ListItem>
                      <ListItemText
                        primary={<Typography sx={{ fontWeight: 700 }}>{n.by}</Typography>}
                        secondary={<Typography variant="body2" color="text.secondary">{n.text} • <Typography component="span" variant="caption" color="text.secondary">{n.at}</Typography></Typography>}
                      />
                    </ListItem>
                    <Divider />
                  </React.Fragment>
                ))}
              </List>
            </>
          )}
        </Box>
      </Drawer>
    </Box>
  );
}