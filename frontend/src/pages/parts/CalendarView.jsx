// src/pages/parts/CalendarView.jsx
import React, { useEffect, useMemo, useState } from "react";
import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  TextField,
  Typography,
  Select,
  MenuItem,
  InputLabel,
  FormControl,
  IconButton,
  Paper,
} from "@mui/material";
import ChevronLeftIcon from "@mui/icons-material/ChevronLeft";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import TodayIcon from "@mui/icons-material/Today";
import EventAvailableIcon from "@mui/icons-material/EventAvailable";

const LS_EVENTS = "farmchainx_events_v1";
const LS_CROPS = "farmchainx_crops_v1";

/* --- helpers (no external date lib) --- */
function startOfMonth(date) {
  return new Date(date.getFullYear(), date.getMonth(), 1);
}
function endOfMonth(date) {
  return new Date(date.getFullYear(), date.getMonth() + 1, 0);
}
function addMonths(date, n) {
  return new Date(date.getFullYear(), date.getMonth() + n, 1);
}
function formatDateISO(d) {
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}
function parseISODate(s) {
  if (!s) return null;
  const [y, m, d] = s.split("-").map(Number);
  return new Date(y, m - 1, d);
}
function getDaysForMonth(date) {
  const start = startOfMonth(date);
  const end = endOfMonth(date);
  const days = [];
  // find day of week index of start (0 Sun .. 6 Sat)
  let startIndex = start.getDay();
  // Show previous month days to fill week start
  const prevDays = startIndex;
  const firstGridDate = new Date(start);
  firstGridDate.setDate(start.getDate() - prevDays);

  for (let i = 0; i < 42; i++) {
    const d = new Date(firstGridDate);
    d.setDate(firstGridDate.getDate() + i);
    days.push(d);
  }
  return days;
}

/* Event color mapping */
const EVENT_TYPES = [
  { id: "irrigation", label: "Irrigation", color: "#60A5FA" }, // blue
  { id: "fertilize", label: "Fertilize", color: "#F59E0B" },   // amber
  { id: "spray", label: "Spray/Pest", color: "#F97316" },      // orange
  { id: "harvest", label: "Harvest", color: "#34D399" },      // green
];

export default function CalendarView() {
  const [viewDate, setViewDate] = useState(() => startOfMonth(new Date()));
  const [events, setEvents] = useState(() => {
    try {
      const raw = localStorage.getItem(LS_EVENTS);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  // crops list from localStorage (for select)
  const [crops, setCrops] = useState(() => {
    try {
      const raw = localStorage.getItem(LS_CROPS);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem(LS_EVENTS, JSON.stringify(events));
  }, [events]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(LS_CROPS);
      setCrops(raw ? JSON.parse(raw) : []);
    } catch {
      setCrops([]);
    }
  }, []);

  // modal state
  const [openAdd, setOpenAdd] = useState(false);
  const [openView, setOpenView] = useState(false);
  const [selectedDate, setSelectedDate] = useState(formatDateISO(new Date()));
  const [editingEvent, setEditingEvent] = useState(null);

  // form state
  const emptyForm = {
    id: null,
    date: formatDateISO(new Date()),
    cropId: crops?.[0]?.id || "",
    type: "irrigation",
    note: "",
  };
  const [form, setForm] = useState(emptyForm);

  // days to render
  const days = useMemo(() => getDaysForMonth(viewDate), [viewDate]);

  // events by date map
  const eventsByDate = useMemo(() => {
    const map = {};
    events.forEach((ev) => {
      map[ev.date] = map[ev.date] || [];
      map[ev.date].push(ev);
    });
    return map;
  }, [events]);

  // upcoming 7 days
  const upcoming = useMemo(() => {
    const list = [];
    const today = new Date();
    for (let i = 0; i < 7; i++) {
      const d = new Date(today);
      d.setDate(today.getDate() + i);
      const ds = formatDateISO(d);
      const evs = eventsByDate[ds] || [];
      evs.forEach((e) => list.push({ ...e, date: ds }));
    }
    // sort by date
    list.sort((a, b) => a.date.localeCompare(b.date));
    return list;
  }, [eventsByDate]);

  /* ----- actions ----- */
  function openAddForDate(dateISO) {
    setForm((f) => ({ ...emptyForm, date: dateISO, cropId: crops?.[0]?.id || "" }));
    setSelectedDate(dateISO);
    setEditingEvent(null);
    setOpenAdd(true);
  }

  function handleSave() {
    if (!form.date || !form.type) return alert("Please select date and type.");
    if (!form.cropId) return alert("Select a crop (or create crops first).");

    if (form.id) {
      // edit existing
      setEvents((prev) => prev.map((p) => (p.id === form.id ? { ...form } : p)));
    } else {
      const newEv = { ...form, id: `ev-${Date.now()}` };
      setEvents((prev) => [newEv, ...prev]);
    }
    setOpenAdd(false);
  }

  function handleDeleteEvent(id) {
    if (!confirm("Delete this event?")) return;
    setEvents((prev) => prev.filter((p) => p.id !== id));
    setOpenView(false);
  }

  function handleOpenEvent(ev) {
    setEditingEvent(ev);
    setForm({ ...ev });
    setOpenView(true);
  }

  function handleUpdateFromView() {
    handleSave();
    setOpenView(false);
  }

  /* UI helpers */
  function getCropName(id) {
    const c = crops.find((x) => x.id === id);
    return c ? c.name : "—";
  }

  function getTypeMeta(typeId) {
    return EVENT_TYPES.find((t) => t.id === typeId) || { label: typeId, color: "#9CA3AF" };
  }

  return (
    <Box className="p-6">
      <Box className="flex items-start gap-6">
        {/* left: calendar */}
        <Box className="flex-1">
          <Paper sx={{ p: 4, mb: 4 }}>
            <Box className="flex items-center justify-between mb-4">
              <Box className="flex items-center gap-2">
                <IconButton onClick={() => setViewDate(addMonths(viewDate, -1))}>
                  <ChevronLeftIcon />
                </IconButton>
                <IconButton onClick={() => setViewDate(startOfMonth(new Date()))}>
                  <TodayIcon />
                </IconButton>
                <IconButton onClick={() => setViewDate(addMonths(viewDate, 1))}>
                  <ChevronRightIcon />
                </IconButton>

                <Typography variant="h5" sx={{ ml: 2, fontWeight: 800 }}>
                  {viewDate.toLocaleString(undefined, { month: "long", year: "numeric" })}
                </Typography>
              </Box>

              <Box className="flex items-center gap-2">
                <Button
                  variant="contained"
                  onClick={() => openAddForDate(formatDateISO(new Date()))}
                >
                  <EventAvailableIcon sx={{ mr: 1 }} />
                  Add Event (Today)
                </Button>
              </Box>
            </Box>

            {/* weekday headers */}
            <div className="grid grid-cols-7 gap-1 text-sm text-gray-600 mb-2">
              {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((wd) => (
                <div key={wd} className="text-center font-medium">{wd}</div>
              ))}
            </div>

            {/* days grid */}
            <div className="grid grid-cols-7 gap-2">
              {days.map((d) => {
                const iso = formatDateISO(d);
                const isOtherMonth = d.getMonth() !== viewDate.getMonth();
                const evs = eventsByDate[iso] || [];
                return (
                  <div key={iso} className={`border rounded-lg p-2 h-28 flex flex-col justify-between ${isOtherMonth ? "bg-gray-50 text-gray-400" : "bg-white"}`}>
                    <div className="flex justify-between items-start">
                      <div className="text-sm font-semibold">{d.getDate()}</div>
                      <div>
                        <Button size="small" variant="text" onClick={() => openAddForDate(iso)}>+</Button>
                      </div>
                    </div>

                    <div className="flex-1 overflow-hidden">
                      {evs.slice(0, 3).map((ev) => {
                        const meta = getTypeMeta(ev.type);
                        return (
                          <div
                            key={ev.id}
                            onClick={() => handleOpenEvent(ev)}
                            className="mb-1 text-xs cursor-pointer"
                          >
                            <div style={{
                              display: "inline-block",
                              padding: "4px 8px",
                              borderRadius: 8,
                              background: meta.color + "20", // slight transparency
                              color: meta.color,
                              fontWeight: 700
                            }}>
                              {getCropName(ev.cropId)} — {meta.label}
                            </div>
                          </div>
                        );
                      })}
                      {evs.length > 3 && (
                        <div className="text-xs text-gray-500">+{evs.length - 3} more</div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </Paper>
        </Box>

        {/* right: sidebar - upcoming & legend */}
        <Box sx={{ width: 320 }}>
          <Paper sx={{ p: 4, mb: 4 }}>
            <Typography variant="h6" sx={{ fontWeight: 800, mb: 2 }}>Upcoming (7 days)</Typography>

            {upcoming.length === 0 && <Typography variant="body2" sx={{ color: "#6B7280" }}>No tasks scheduled for next 7 days.</Typography>}

            <div className="flex flex-col gap-3">
              {upcoming.map((u) => (
                <div key={u.id} className="flex items-start gap-3 p-2 rounded-lg bg-gray-50">
                  <div style={{
                    width: 10,
                    height: 44,
                    background: getTypeMeta(u.type).color,
                    borderRadius: 6
                  }} />
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <div className="font-semibold">{getCropName(u.cropId)}</div>
                      <div className="text-sm text-gray-500">{u.date}</div>
                    </div>
                    <div className="text-sm text-gray-600">{getTypeMeta(u.type).label}</div>
                    {u.note && <div className="text-xs text-gray-500 mt-1">{u.note}</div>}
                  </div>
                </div>
              ))}
            </div>
          </Paper>

          <Paper sx={{ p: 4 }}>
            <Typography variant="h6" sx={{ fontWeight: 800, mb: 2 }}>Legend</Typography>
            <div className="flex flex-col gap-2">
              {EVENT_TYPES.map((t) => (
                <div key={t.id} className="flex items-center gap-3">
                  <div style={{ width: 14, height: 14, background: t.color, borderRadius: 4 }} />
                  <div className="text-sm">{t.label}</div>
                </div>
              ))}
            </div>
          </Paper>
        </Box>
      </Box>

      {/* Add Event Modal */}
      <Dialog open={openAdd} onClose={() => setOpenAdd(false)} fullWidth maxWidth="sm">
        <DialogTitle>{form.id ? "Edit Event" : "Add Event"}</DialogTitle>
        <DialogContent dividers>
          <Box className="grid grid-cols-1 gap-4 p-2">
            <TextField
              label="Date"
              type="date"
              value={form.date}
              onChange={(e) => setForm((f) => ({ ...f, date: e.target.value }))}
              fullWidth
            />

            <FormControl fullWidth>
              <InputLabel id="crop-select-label">Crop</InputLabel>
              <Select
                labelId="crop-select-label"
                value={form.cropId || ""}
                label="Crop"
                onChange={(e) => setForm((f) => ({ ...f, cropId: e.target.value }))}
              >
                {crops.length === 0 && <MenuItem value="">No crops found</MenuItem>}
                {crops.map((c) => (
                  <MenuItem key={c.id} value={c.id}>{c.name}</MenuItem>
                ))}
              </Select>
            </FormControl>

            <FormControl fullWidth>
              <InputLabel id="type-select-label">Event Type</InputLabel>
              <Select
                labelId="type-select-label"
                value={form.type}
                label="Event Type"
                onChange={(e) => setForm((f) => ({ ...f, type: e.target.value }))}
              >
                {EVENT_TYPES.map((t) => (
                  <MenuItem key={t.id} value={t.id}>{t.label}</MenuItem>
                ))}
              </Select>
            </FormControl>

            <TextField
              label="Notes (optional)"
              value={form.note}
              onChange={(e) => setForm((f) => ({ ...f, note: e.target.value }))}
              fullWidth
              multiline
              rows={3}
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenAdd(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleSave}>{form.id ? "Update" : "Save"}</Button>
        </DialogActions>
      </Dialog>

      {/* View Event modal (edit/delete) */}
      <Dialog open={openView} onClose={() => setOpenView(false)} fullWidth maxWidth="sm">
        <DialogTitle>Event</DialogTitle>
        <DialogContent dividers>
          {editingEvent ? (
            <Box className="p-2">
              <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>{getCropName(editingEvent.cropId)}</Typography>
              <Typography variant="body2" sx={{ color: "#6b7280" }}>{editingEvent.date} • {getTypeMeta(editingEvent.type).label}</Typography>
              {editingEvent.note && <Typography sx={{ mt: 2 }}>{editingEvent.note}</Typography>}
              <Box sx={{ mt: 3 }}>
                <Button variant="outlined" onClick={() => {
                  // copy to form for editing
                  setForm({ ...editingEvent });
                  setOpenView(false);
                  setOpenAdd(true);
                }}>Edit</Button>
                <Button color="error" sx={{ ml: 2 }} onClick={() => handleDeleteEvent(editingEvent.id)}>Delete</Button>
              </Box>
            </Box>
          ) : (
            <Typography>Loading...</Typography>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenView(false)}>Close</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}