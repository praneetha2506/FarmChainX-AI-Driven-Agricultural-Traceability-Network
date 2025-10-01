// src/pages/Login.jsx
import React, { useState } from "react";
import {
  Paper,
  Box,
  Typography,
  TextField,
  Checkbox,
  FormControlLabel,
  Button,
  IconButton,
  InputAdornment,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Link
} from "@mui/material";
import Visibility from "@mui/icons-material/Visibility";
import VisibilityOff from "@mui/icons-material/VisibilityOff";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";

export default function Login() {
  const [email, setEmail] = useState("farmer@example.com");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(false);
  const [role, setRole] = useState("farmer");
  const navigate = useNavigate();

  const handleSubmit = (e) => {
    e.preventDefault();
    // Demo navigation by role
    switch (role) {
      case "admin":
        navigate("/admin");
        break;
      case "retailer":
        navigate("/retailer");
        break;
      case "distributor":
        navigate("/distributor");
        break;
      case "consumer":
        navigate("/consumer");
        break;
      default:
        navigate("/farmer");
    }
  };

  return (
    <div className="app-center min-h-screen">
      <div className="w-full max-w-7xl mx-auto flex flex-col md:flex-row items-stretch">
        {/* LEFT HERO PANEL */}
        <div className="flex-1 hero-left-panel p-8 md:p-16 overflow-hidden flex items-center relative">
          <div className="max-w-lg">
            <motion.h1
              initial={{ opacity: 0, x: -18 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6 }}
              className="text-5xl md:text-6xl font-extrabold text-emerald-700 leading-tight"
            >
              FarmChainX
            </motion.h1>

            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.12 }}
              className="mt-4 text-gray-700 text-base md:text-lg leading-relaxed max-w-xl"
            >
              AI-driven agricultural traceability — from farm to fork.<br />
              Track cold-chain, carbon score, and product provenance.
            </motion.p>

            <div className="mt-7 flex flex-wrap gap-4">
              <div className="flex items-center gap-3 bg-white px-4 py-2 rounded-full shadow-sm">
                <span className="bg-yellow-300 text-xs font-bold px-2 py-1 rounded-full">AI</span>
                <span className="text-sm">Cold-chain intact</span>
              </div>

              <div className="flex items-center gap-3 bg-white px-4 py-2 rounded-full shadow-sm">
                <span className="bg-yellow-300 text-xs font-bold px-2 py-1 rounded-full">AI</span>
                <span className="text-sm">Carbon score A</span>
              </div>
            </div>

            <div className="mt-10">
              <div className="flex items-center gap-4">
                <div className="bg-white rounded-lg p-4 shadow-sm text-xl">🏠</div>
                <div className="text-gray-400">→</div>
                <div className="bg-white rounded-lg p-4 shadow-sm text-xl">🚚</div>
                <div className="text-gray-400">→</div>
                <div className="bg-white rounded-lg p-4 shadow-sm text-xl">🏪</div>
              </div>
            </div>
          </div>

          {/* Simple decorative shapes (instead of grass) */}
          <div className="hidden md:block absolute right-8 top-12 opacity-20">
            <div style={{ width: 220, height: 220, borderRadius: 36, background: "linear-gradient(120deg,#dff6ef,#eaf7ff)" }} />
          </div>
          <div className="hidden md:block absolute left-10 bottom-10 opacity-15">
            <div style={{ width: 120, height: 120, borderRadius: 24, background: "linear-gradient(120deg,#fff0db,#e6fff0)" }} />
          </div>
        </div>

        {/* RIGHT LOGIN FORM */}
        <div className="w-full md:w-[520px] flex items-center justify-center p-6 md:p-10 bg-transparent">
          <Paper elevation={8} sx={{ width: "100%", maxWidth: 520, p: { xs: 3, md: 6 } }}>
            <Typography variant="h5" sx={{ mb: 1.5, fontWeight: 700 }}>
              Sign in
            </Typography>

            <Box component="form" onSubmit={handleSubmit} sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
              <TextField
                label="Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                fullWidth
                required
                autoComplete="email"
              />

              <TextField
                label="Password"
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                fullWidth
                required
                autoComplete="current-password"
                InputProps={{
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton onClick={() => setShowPassword((s) => !s)} edge="end" size="small">
                        {showPassword ? <VisibilityOff /> : <Visibility />}
                      </IconButton>
                    </InputAdornment>
                  )
                }}
              />

              <FormControl fullWidth>
                <InputLabel id="role-label">Role</InputLabel>
                <Select labelId="role-label" value={role} label="Role" onChange={(e) => setRole(e.target.value)}>
                  <MenuItem value="farmer">Farmer</MenuItem>
                  <MenuItem value="admin">Admin</MenuItem>
                  <MenuItem value="retailer">Retailer</MenuItem>
                  <MenuItem value="distributor">Distributor</MenuItem>
                  <MenuItem value="consumer">Consumer</MenuItem>
                </Select>
              </FormControl>

              <FormControlLabel
                control={<Checkbox checked={remember} onChange={(e) => setRemember(e.target.checked)} />}
                label="Remember me"
              />

              <Button type="submit" variant="contained" color="primary" sx={{ py: 1.4, borderRadius: 2 }}>
                Sign in
              </Button>

              <Typography variant="body2" sx={{ textAlign: "center", color: "text.secondary" }}>
                Don’t have an account?{" "}
                <Link component="button" underline="hover" onClick={() => navigate("/register")}>
                  Register
                </Link>
              </Typography>
            </Box>
          </Paper>
        </div>
      </div>
    </div>
  );
}