// src/components/AIChatbot.jsx
import React, { useEffect, useState, useRef } from "react";
import {
  Box,
  Fab,
  Drawer,
  Typography,
  IconButton,
  TextField,
  Avatar,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  CircularProgress,
  Divider,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
  Stack,
  Button,
  Badge,
} from "@mui/material";
import ChatIcon from "@mui/icons-material/Chat";
import CloseIcon from "@mui/icons-material/Close";
import SendIcon from "@mui/icons-material/Send";
import SmartToyIcon from "@mui/icons-material/SmartToy";
import AccountCircleIcon from "@mui/icons-material/AccountCircle";

import { aiReply } from "../lib/aiMock"; // your mock reply function

const STORAGE_KEY = "farmchainx_chat_history_v1";
const DEFAULT_WELCOME = {
  id: "s1",
  from: "bot",
  text: "Hi — I'm FarmChainX assistant. Ask me about crops, orders, shipments or dashboards.",
};

export default function AIChatbot({ defaultRole = "consumer", showOnPaths = null }) {
  // showOnPaths: optional array of path prefixes to show the bubble, e.g. ["/farmer","/retailer"]
  const [open, setOpen] = useState(false);
  const [role, setRole] = useState(defaultRole);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [unread, setUnread] = useState(0);

  const [messages, setMessages] = useState(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return JSON.parse(raw);
    } catch (e) { /* ignore parse errors */ }
    return [DEFAULT_WELCOME];
  });

  const messagesContainerRef = useRef(null);

  // persist + auto-scroll + unread tracking
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(messages));
    // scroll to bottom
    setTimeout(() => {
      if (messagesContainerRef.current) {
        messagesContainerRef.current.scrollTop = messagesContainerRef.current.scrollHeight;
      }
    }, 80);
  }, [messages]);

  // reset unread when panel opens
  useEffect(() => {
    if (open) setUnread(0);
  }, [open]);

  async function handleSend() {
    const text = input.trim();
    if (!text) return;
    const userMsg = { id: `u_${Date.now()}`, from: "user", text };
    setMessages(m => [...m, userMsg]);
    setInput("");
    setLoading(true);

    try {
      const reply = await aiReply({ role, message: text });
      const botMsg = { id: `b_${Date.now()}`, from: "bot", text: reply };
      setMessages(m => [...m, botMsg]);
      // if drawer closed, increment unread
      setUnread(prev => (open ? 0 : prev + 1));
    } catch (e) {
      setMessages(m => [...m, { id: `b_err_${Date.now()}`, from: "bot", text: "Sorry, something went wrong (mock)." }]);
      setUnread(prev => (open ? 0 : prev + 1));
    } finally {
      setLoading(false);
    }
  }

  function quickAsk(q) {
    setInput(q);
    // slight delay so input updates visually
    setTimeout(() => handleSend(), 90);
  }

  function handleClear() {
    setMessages([DEFAULT_WELCOME]);
    localStorage.removeItem(STORAGE_KEY);
    setUnread(0);
  }

  // optionally implement showOnPaths: if provided, hide bubble when path doesn't match.
  // (We don't import useLocation here to keep this file flexible; if you want path-based control,
  // pass a boolean prop from a parent that uses useLocation, or uncomment below block.)

  /*
  import { useLocation } from "react-router-dom";
  const loc = useLocation();
  const shouldShow = !showOnPaths || showOnPaths.some(p => loc.pathname.startsWith(p));
  if (!shouldShow) return null;
  */

  return (
    <>
      {/* Floating bubble with unread badge */}
      <Box sx={{ position: "fixed", right: 20, bottom: 20, zIndex: 1400 }}>
        <Badge badgeContent={unread} color="error" invisible={unread === 0}>
          <Fab
            color="primary"
            onClick={() => setOpen(true)}
            aria-label="open chat"
            sx={{ boxShadow: "0 8px 24px rgba(2,6,23,0.12)" }}
          >
            <ChatIcon />
          </Fab>
        </Badge>
      </Box>

      {/* Drawer chat panel */}
      <Drawer
        anchor="right"
        open={open}
        onClose={() => setOpen(false)}
        PaperProps={{ sx: { width: { xs: "100%", sm: 420 } } }}
      >
        <Box sx={{ display: "flex", alignItems: "center", gap: 1, p: 2, borderBottom: "1px solid rgba(0,0,0,0.06)" }}>
          <SmartToyIcon sx={{ fontSize: 28, color: "primary.main" }} />
          <Box>
            <Typography sx={{ fontWeight: 800 }}>FarmChainX Assistant</Typography>
            <Typography variant="caption" color="text.secondary">Ask anything — demo AI (frontend-only)</Typography>
          </Box>

          <Box sx={{ flex: 1 }} />

          <FormControl size="small" sx={{ minWidth: 110, mr: 1 }}>
            <InputLabel>Role</InputLabel>
            <Select label="Role" value={role} onChange={(e) => setRole(e.target.value)}>
              <MenuItem value="farmer">Farmer</MenuItem>
              <MenuItem value="retailer">Retailer</MenuItem>
              <MenuItem value="distributor">Distributor</MenuItem>
              <MenuItem value="consumer">Consumer</MenuItem>
              <MenuItem value="admin">Admin</MenuItem>
            </Select>
          </FormControl>

          <IconButton onClick={() => setOpen(false)} aria-label="close chat"><CloseIcon /></IconButton>
        </Box>

        <Box sx={{ p: 2, height: "calc(100% - 140px)", overflow: "auto" }} ref={messagesContainerRef}>
          <List disablePadding>
            {messages.map((m) => (
              <ListItem key={m.id} sx={{ display: "block", py: 1.25 }}>
                <Box sx={{ display: "flex", gap: 1, alignItems: "flex-start" }}>
                  <ListItemAvatar>
                    <Avatar sx={{ bgcolor: m.from === "bot" ? "primary.main" : "grey.300", width: 40, height: 40 }}>
                      {m.from === "bot" ? <SmartToyIcon /> : <AccountCircleIcon />}
                    </Avatar>
                  </ListItemAvatar>

                  <Box sx={{
                    bgcolor: m.from === "bot" ? "rgba(37,99,235,0.06)" : "rgba(0,0,0,0.04)",
                    p: 1.25,
                    borderRadius: 2,
                    maxWidth: "86%",
                    boxShadow: "0 2px 6px rgba(0,0,0,0.03)"
                  }}>
                    <ListItemText
                      primary={<Typography sx={{ fontWeight: 600, fontSize: 14 }}>{m.from === "bot" ? "Assistant" : "You"}</Typography>}
                      secondary={<Typography sx={{ whiteSpace: "pre-wrap", mt: 0.5 }}>{m.text}</Typography>}
                    />
                  </Box>
                </Box>
              </ListItem>
            ))}

            {loading && (
              <ListItem sx={{ display: "flex", gap: 1, alignItems: "center", px: 1 }}>
                <CircularProgress size={18} />
                <Typography variant="caption" color="text.secondary"> Assistant is typing…</Typography>
              </ListItem>
            )}
          </List>
        </Box>

        <Divider />

        <Box sx={{ p: 2 }}>
          <Stack direction="row" spacing={1} mb={1}>
            <Button size="small" variant="outlined" onClick={() => quickAsk("show my crops")}>Show my crops</Button>
            <Button size="small" variant="outlined" onClick={() => quickAsk("order status O1002")}>Order status</Button>
            <Button size="small" variant="outlined" onClick={() => quickAsk("weather update")}>Weather</Button>
          </Stack>

          <Box sx={{ display: "flex", gap: 1 }}>
            <TextField
              placeholder="Ask the assistant..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter") handleSend(); }}
              fullWidth
              size="small"
              inputProps={{ "aria-label": "chat input" }}
            />
            <IconButton color="primary" onClick={() => handleSend()} disabled={loading || !input.trim()}>
              <SendIcon />
            </IconButton>
          </Box>

          <Box sx={{ mt: 1, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <Typography variant="caption" color="text.secondary">Responses are demo-only.</Typography>
            <Button size="small" onClick={handleClear}>Clear</Button>
          </Box>
        </Box>
      </Drawer>
    </>
  );
}