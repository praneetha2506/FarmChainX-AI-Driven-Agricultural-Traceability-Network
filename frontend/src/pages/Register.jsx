// src/pages/Register.jsx
import React, { useState } from "react";
import {
  Paper,
  Box,
  Typography,
  TextField,
  Button,
  InputAdornment,
  IconButton,
  Select,
  MenuItem,
  FormControl,
  InputLabel
} from "@mui/material";
import Visibility from "@mui/icons-material/Visibility";
import VisibilityOff from "@mui/icons-material/VisibilityOff";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";

export default function Register() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("farmer");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [show, setShow] = useState(false);
  const navigate = useNavigate();

  const handleCreate = (e) => {
    e.preventDefault();
    if (password !== confirm) {
      alert("Passwords do not match");
      return;
    }
    // Replace with backend call if you have one
    console.log({ fullName, email, role });
    alert("Registered (demo). You can now sign in.");
    navigate("/login");
  };

  return (
    <div className="app-center">
      <div className="w-full max-w-6xl mx-auto flex flex-col md:flex-row items-stretch">
        {/* LEFT HERO: features instead of tractor */}
        <div className="flex-1 hero-left-panel p-6 md:p-12 overflow-hidden flex items-center">
          <div className="max-w-lg">
            <motion.h1 initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.5 }} className="text-4xl font-extrabold text-emerald-700">
              FarmChainX
            </motion.h1>
            <Typography sx={{ mt: 2, color: "text.secondary" }}>Create your account</Typography>

            <div className="mt-6 grid gap-3">
              <div className="flex items-start gap-3">
                <div className="w-12 h-12 bg-white rounded-lg shadow-sm flex items-center justify-center">🔍</div>
                <div>
                  <div className="font-semibold">Traceability</div>
                  <div className="text-sm text-gray-600">See the complete cold-chain and origin data for produce.</div>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-12 h-12 bg-white rounded-lg shadow-sm flex items-center justify-center">🌱</div>
                <div>
                  <div className="font-semibold">AI Insights</div>
                  <div className="text-sm text-gray-600">Get yield & carbon score recommendations powered by AI.</div>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-12 h-12 bg-white rounded-lg shadow-sm flex items-center justify-center">🔒</div>
                <div>
                  <div className="font-semibold">Secure</div>
                  <div className="text-sm text-gray-600">Permissioned access & QR-based crop tagging.</div>
                </div>
              </div>
            </div>

            <div className="mt-8 text-sm text-gray-500">
              Sign up as a Farmer, Retailer, Distributor, Consumer or Admin. After adding crops you’ll get QR tags for each item.
            </div>
          </div>
        </div>

        {/* RIGHT FORM */}
        <div className="w-full md:w-[480px] flex items-center justify-center p-6 md:p-8">
          <Paper elevation={6} sx={{ width: "100%", maxWidth: 520, p: { xs: 3, md: 6 } }}>
            <Typography variant="h5" sx={{ mb: 1.5, fontWeight: 700 }}>
              Register
            </Typography>

            <Box component="form" onSubmit={handleCreate} sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
              <TextField label="Full name" placeholder="e.g., Naga Praneetha" value={fullName} onChange={(e) => setFullName(e.target.value)} fullWidth required />
              <TextField label="Email" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} fullWidth required />

              <FormControl fullWidth>
                <InputLabel id="role-label">Select role</InputLabel>
                <Select labelId="role-label" value={role} label="Select role" onChange={(e) => setRole(e.target.value)}>
                  <MenuItem value="admin">Admin</MenuItem>
                  <MenuItem value="farmer">Farmer</MenuItem>
                  <MenuItem value="consumer">Consumer</MenuItem>
                  <MenuItem value="retailer">Retailer</MenuItem>
                  <MenuItem value="distributor">Distributor</MenuItem>
                </Select>
              </FormControl>

              <TextField
                label="Password"
                type={show ? "text" : "password"}
                placeholder="Min 8 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                fullWidth
                required
                InputProps={{
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton onClick={() => setShow((s) => !s)} edge="end" size="small">
                        {show ? <VisibilityOff /> : <Visibility />}
                      </IconButton>
                    </InputAdornment>
                  )
                }}
              />

              <TextField label="Confirm password" type={show ? "text" : "password"} placeholder="Re-enter password" value={confirm} onChange={(e) => setConfirm(e.target.value)} fullWidth required />

              <Button type="submit" variant="contained" color="success" sx={{ py: 1.4, borderRadius: 2 }}>
                Create account
              </Button>

              <Typography variant="body2" sx={{ textAlign: "center", color: "text.secondary" }}>
                Already have an account?{" "}
                <Button size="small" onClick={() => navigate("/login")}>
                  Sign in
                </Button>
              </Typography>
            </Box>
          </Paper>
        </div>
      </div>
    </div>
  );
}