// src/components/WeatherPanel.jsx
import React from "react";
import { Box, Typography } from "@mui/material";

export default function WeatherPanel({ temp = 28, desc = "Sunny", humidity = 50, wind = "8 km/h" }) {
  return (
    <Box>
      <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>Weather Forecast</Typography>
      <Typography variant="h3" sx={{ fontWeight: 800 }}>{temp}°C</Typography>
      <Typography variant="body2" color="text.secondary">{desc}</Typography>
      <Typography variant="caption" color="text.secondary">Humidity: {humidity}% | Wind: {wind}</Typography>
    </Box>
  );
}