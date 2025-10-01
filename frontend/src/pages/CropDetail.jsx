// CropDetail.jsx - can decode ?data=<base64> or read by id from localStorage
import React from "react";
import { useLocation, useParams, useNavigate } from "react-router-dom";
import { Box, Paper, Typography, Avatar, Button } from "@mui/material";

const LS_KEY = "farmchainx_crops_v1";

function base64ToUtf8(b64) {
  try {
    const binary = atob(b64);
    const len = binary.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) bytes[i] = binary.charCodeAt(i);
    const decoder = new TextDecoder();
    return decoder.decode(bytes);
  } catch (e) {
    try {
      return decodeURIComponent(escape(atob(b64)));
    } catch (err) {
      return null;
    }
  }
}

function safeDecodeDataParam(dataParam) {
  if (!dataParam) return null;
  try {
    const decodedParam = decodeURIComponent(dataParam);
    const jsonStr = base64ToUtf8(decodedParam);
    if (!jsonStr) throw new Error("bad jsonStr");
    return JSON.parse(jsonStr);
  } catch (e) {
    try {
      const raw = decodeURIComponent(dataParam);
      const jsonStr2 = atob(raw);
      return JSON.parse(jsonStr2);
    } catch (err) {
      console.warn("CropDetail: decode failed", e, err);
      return null;
    }
  }
}

export default function CropDetail(){
  const { id } = useParams();
  const loc = useLocation();
  const navigate = useNavigate();

  const params = new URLSearchParams(loc.search);
  const dataParam = params.get("data");
  let crop = null;

  if (dataParam) {
    crop = safeDecodeDataParam(dataParam);
  }

  if (!crop) {
    crop = loc.state?.crop || null;
  }

  if (!crop && id) {
    try {
      const all = JSON.parse(localStorage.getItem(LS_KEY) || "[]");
      crop = all.find(c => c.id === id) || null;
    } catch (e) {
      crop = null;
    }
  }

  if (!crop) {
    return (
      <Box className="p-8">
        <Typography variant="h5">Crop not found</Typography>
        <Button onClick={() => navigate(-1)} sx={{ mt: 2 }}>Go back</Button>
      </Box>
    );
  }

  return (
    <Box className="p-8">
      <Paper sx={{ p: 6 }}>
        <Box sx={{ display: "flex", gap: 4, alignItems: "flex-start" }}>
          <Avatar src={crop.image} variant="rounded" sx={{ width: 160, height: 120, boxShadow: "0 8px 20px rgba(0,0,0,0.06)" }} />
          <Box>
            <Typography variant="h4" sx={{ fontWeight: 800 }}>{crop.name}</Typography>
            <Typography variant="subtitle1" sx={{ color: "#374151", mt: 1 }}>{crop.type || "—"} • {crop.soil || "—"}</Typography>

            <Box sx={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 2, mt: 4 }}>
              <Paper sx={{ p: 2 }}>
                <Typography variant="caption" sx={{ color: "#6b7280" }}>Area</Typography>
                <Typography sx={{ fontWeight: 700 }}>{crop.area}</Typography>
              </Paper>

              <Paper sx={{ p: 2 }}>
                <Typography variant="caption" sx={{ color: "#6b7280" }}>Status</Typography>
                <Typography sx={{ fontWeight: 700 }}>{crop.status}</Typography>
              </Paper>

              <Paper sx={{ p: 2 }}>
                <Typography variant="caption" sx={{ color: "#6b7280" }}>Planted</Typography>
                <Typography sx={{ fontWeight: 700 }}>{crop.planted}</Typography>
              </Paper>
            </Box>

            <Box sx={{ mt: 4 }}>
              <Typography variant="h6" sx={{ fontWeight: 700 }}>Overview</Typography>
              <Typography variant="body2" sx={{ color: "#374151", mt: 1 }}>
                Expected harvest: {crop.expected || "—"} <br />
                GPS: {crop.gps || "—"}
              </Typography>
            </Box>
          </Box>
        </Box>
      </Paper>
    </Box>
  );
}