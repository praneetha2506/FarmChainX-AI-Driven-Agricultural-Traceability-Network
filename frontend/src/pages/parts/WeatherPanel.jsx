// src/pages/parts/WeatherPanel.jsx
import React, { useEffect, useState } from "react";
import {
  Box,
  Paper,
  Typography,
  TextField,
  Button,
  Grid,
  CircularProgress,
  Chip,
  IconButton
} from "@mui/material";
import { WiDaySunny, WiCloud, WiRain, WiThunderstorm, WiFog, WiSnow } from "react-icons/wi";
import { FaSync } from "react-icons/fa";

// --- Demo fallback data (used if fetch fails) ---
const DEMO = {
  timezone: "Asia/Kolkata",
  current: {
    dt: Date.now() / 1000,
    temp: 30,
    weather: [{ id: 800, main: "Clear", description: "clear sky" }],
    humidity: 55,
    wind_speed: 3.2,
  },
  daily: Array.from({ length: 7 }).map((_, i) => ({
    dt: Math.floor(Date.now() / 1000) + i * 86400,
    temp: { max: 30 - i, min: 22 - i },
    weather: [{ id: 800 + (i % 4 ? 0 : 200), main: i % 3 === 0 ? "Clear" : i % 3 === 1 ? "Clouds" : "Rain", description: "demo" }],
    pop: Math.round(Math.random() * 100) / 100, // 0..1
  })),
  alerts: null
};

// small helper: pick icon component & color by weather id/main
function pickWeatherIcon(main, id) {
  // Use main (Clear/Clouds/Rain/Thunderstorm/Snow/Mist/Fog)
  const lower = (main || "").toLowerCase();
  if (lower.includes("clear") || id === 800) return { Icon: WiDaySunny, color: "#F59E0B" }; // amber
  if (lower.includes("cloud")) return { Icon: WiCloud, color: "#6B7280" }; // gray
  if (lower.includes("rain")) return { Icon: WiRain, color: "#0EA5E9" }; // blue
  if (lower.includes("thunder")) return { Icon: WiThunderstorm, color: "#0B84FF" };
  if (lower.includes("snow")) return { Icon: WiSnow, color: "#60A5FA" };
  if (lower.includes("mist") || lower.includes("fog")) return { Icon: WiFog, color: "#94A3B8" };
  return { Icon: WiCloud, color: "#6B7280" };
}

// format date labels
function weekdayLabel(ts, timezone) {
  try {
    const d = new Date(ts * 1000);
    return d.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
  } catch {
    return "";
  }
}

export default function WeatherPanel() {
  const [q, setQ] = useState("Amalapuram"); // default city (you can change)
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState(null);
  const [units, setUnits] = useState("metric"); // metric | imperial
  const [errorMsg, setErrorMsg] = useState("");

  const API_KEY = import.meta.env.VITE_OPENWEATHER_KEY || "";

  // fetch current coords by city name (geocoding) then onecall
  async function fetchWeatherByCity(city) {
    setLoading(true);
    setErrorMsg("");
    try {
      if (!API_KEY) {
        throw new Error("No API key (VITE_OPENWEATHER_KEY) — using demo data.");
      }

      // 1) geocode
      const geoRes = await fetch(
        `https://api.openweathermap.org/geo/1.0/direct?q=${encodeURIComponent(city)}&limit=1&appid=${API_KEY}`
      );
      const geoJson = await geoRes.json();
      if (!Array.isArray(geoJson) || geoJson.length === 0) {
        throw new Error("Location not found");
      }
      const { lat, lon } = geoJson[0];

      // 2) onecall
      const onecallRes = await fetch(
        `https://api.openweathermap.org/data/2.5/onecall?lat=${lat}&lon=${lon}&units=${units}&exclude=minutely&appid=${API_KEY}`
      );
      if (!onecallRes.ok) {
        const t = await onecallRes.text();
        throw new Error("OpenWeather error: " + t);
      }
      const onecall = await onecallRes.json();
      setData({ ...onecall, locationName: `${geoJson[0].name}, ${geoJson[0].country}` });
    } catch (err) {
      console.warn("Weather fetch failed", err);
      setErrorMsg(err.message || "Failed to fetch weather; using demo data.");
      setData({ ...DEMO, locationName: `${q} (demo)` });
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    // initial load
    fetchWeatherByCity(q);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [units]);

  // UI helpers
  const current = data?.current;
  const daily = data?.daily || [];

  return (
    <Box className="p-6">
      <Typography variant="h4" sx={{ fontWeight: 800, mb: 1 }}>Weather</Typography>
      <Typography variant="body2" sx={{ mb: 3, color: "text.secondary" }}>Local conditions & 7-day forecast</Typography>

      <Paper sx={{ p: 4, mb: 3 }}>
        <Grid container spacing={3} alignItems="center">
          {/* left: big current card */}
          <Grid item xs={12} md={5}>
            <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
              <Box sx={{
                display: "flex",
                gap: 2,
                alignItems: "center"
              }}>
                <Box sx={{ flex: 1 }}>
                  <Typography variant="h6" sx={{ fontWeight: 700 }}>Weather</Typography>
                  <Typography variant="body2" sx={{ color: "text.secondary" }}>Overview of your farm operations</Typography>
                </Box>

                <Box sx={{ display: "flex", gap: 1 }}>
                  <Button variant={units === "metric" ? "contained" : "outlined"} onClick={() => setUnits("metric")}>°C</Button>
                  <Button variant={units === "imperial" ? "contained" : "outlined"} onClick={() => setUnits("imperial")}>°F</Button>
                  <IconButton onClick={() => fetchWeatherByCity(q)} title="Refresh"><FaSync /></IconButton>
                </Box>
              </Box>

              <Paper sx={{ p: 3, display: "flex", gap: 2, alignItems: "center" }}>
                {/* big icon & temp */}
                <Box sx={{
                  width: 140,
                  height: 120,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  borderRadius: 2,
                  background: current ? (() => {
                    const w = current.weather?.[0];
                    const { color } = pickWeatherIcon(w?.main, w?.id);
                    return `${color}20`; // light tint
                  })() : "#f3f4f6",
                }}>
                  {current ? (() => {
                    const w = current.weather?.[0] || {};
                    const { Icon, color } = pickWeatherIcon(w?.main, w?.id);
                    return <Icon size={72} color={color} />;
                  })() : <CircularProgress />}
                </Box>

                <Box sx={{ flex: 1 }}>
                  <Typography variant="h2" sx={{ fontWeight: 800, lineHeight: 1 }}>{current ? Math.round(current.temp) : "--"}°{units === "metric" ? "C" : "F"}</Typography>
                  <Typography variant="subtitle1" sx={{ color: "text.secondary" }}>{current?.weather?.[0]?.description || "—"}</Typography>

                  <Box sx={{ display: "flex", gap: 2, mt: 2 }}>
                    <Typography variant="body2" sx={{ color: "text.secondary" }}>
                      Humidity: <strong>{current?.humidity ?? "—"}%</strong>
                    </Typography>
                    <Typography variant="body2" sx={{ color: "text.secondary" }}>
                      Wind: <strong>{current?.wind_speed ?? "—"} {units === "metric" ? "m/s" : "mph"}</strong>
                    </Typography>
                  </Box>

                  {data?.alerts?.length > 0 && (
                    <Chip label="Weather alert" color="error" sx={{ mt: 2 }} />
                  )}
                </Box>
              </Paper>

              {/* small meta row */}
              <Box sx={{ display: "flex", justifyContent: "space-between", mt: 1 }}>
                <Typography variant="body2" sx={{ color: "text.secondary" }}>{data?.locationName || data?.timezone || "—"}</Typography>
                <Typography variant="body2" sx={{ color: "text.secondary" }}>
                  Updated: {current?.dt ? new Date(current.dt * 1000).toLocaleString() : "—"}
                </Typography>
              </Box>

              {errorMsg && <Typography variant="body2" color="error" sx={{ mt: 1 }}>{errorMsg}</Typography>}
            </Box>
          </Grid>

          {/* right: forecast chart-ish area */}
          <Grid item xs={12} md={7}>
            <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 1 }}>
              <Typography variant="h6" sx={{ fontWeight: 700 }}>7-day forecast</Typography>

              <Box sx={{ display: "flex", gap: 1, alignItems: "center" }}>
                <TextField size="small" placeholder="City" value={q} onChange={(e) => setQ(e.target.value)} />
                <Button variant="contained" onClick={() => fetchWeatherByCity(q)}>Search</Button>
              </Box>
            </Box>

            <Box sx={{ display: "flex", gap: 2, overflowX: "auto", py: 1 }}>
              {loading && <Box sx={{ minWidth: 200, display: "flex", alignItems: "center", justifyContent: "center" }}><CircularProgress /></Box>}
              {(!loading && daily.length === 0) && <Typography variant="body2" sx={{ color: "text.secondary" }}>No forecast data</Typography>}

              {daily.map((d, i) => {
                const w = d.weather?.[0] || {};
                const pop = Math.round((d.pop ?? 0) * 100); // percent
                const { Icon, color } = pickWeatherIcon(w?.main, w?.id);
                // heavy rain highlight, e.g., pop >= 0.6
                const heavy = pop >= 60 && (w?.main?.toLowerCase()?.includes("rain") || w?.main?.toLowerCase()?.includes("thunder"));
                return (
                  <Paper key={i} sx={{
                    minWidth: 140,
                    p: 2,
                    textAlign: "center",
                    borderRadius: 2,
                    boxShadow: 1,
                    background: heavy ? "#FEF3F2" : "#fff"
                  }}>
                    <Typography variant="caption" sx={{ color: "text.secondary" }}>{i === 0 ? "Today" : weekdayLabel(d.dt, data?.timezone)}</Typography>

                    <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", mt: 1 }}>
                      <Icon size={36} color={color} />
                    </Box>

                    <Typography variant="subtitle1" sx={{ mt: 1, fontWeight: 700 }}>{Math.round(d.temp.max)}° / {Math.round(d.temp.min)}°</Typography>

                    <Box sx={{ mt: 1, display: "flex", justifyContent: "center", gap: 1 }}>
                      <Chip label={`${pop}%`} size="small" color={pop >= 60 ? "error" : "default"} />
                      {heavy && <Chip label="Heavy rain risk" size="small" color="warning" />}
                    </Box>
                  </Paper>
                );
              })}
            </Box>

            {/* optional alerts block */}
            {data?.alerts?.length > 0 && (
              <Paper sx={{ mt: 2, p: 2, background: "#FFF7ED" }}>
                <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>Alerts</Typography>
                {data.alerts.map((a, idx) => (
                  <Box key={idx} sx={{ mt: 1 }}>
                    <Typography variant="body2" sx={{ fontWeight: 700 }}>{a.event}</Typography>
                    <Typography variant="body2" sx={{ color: "text.secondary" }}>{a.description}</Typography>
                  </Box>
                ))}
              </Paper>
            )}
          </Grid>
        </Grid>
      </Paper>

      <Typography variant="caption" sx={{ color: "text.secondary" }}>Data from OpenWeather (demo used when fetch fails)</Typography>
    </Box>
  );
}