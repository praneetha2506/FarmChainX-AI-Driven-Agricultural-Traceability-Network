// src/pages/parts/Analytics.jsx
import React, { useState, useEffect } from "react";
import { Box, Paper, Typography } from "@mui/material";
import { FaLeaf } from "react-icons/fa";      // Crop health
import { IoMdWater } from "react-icons/io";  // Soil moisture
import { RiBarChart2Line } from "react-icons/ri"; // Yield forecast

export default function Analytics() {
  // Simulated real-time values
  const [metrics, setMetrics] = useState({
    health: 82,
    moisture: 60,
    yield: 1200,
  });

  // Fake live updates every 3s
  useEffect(() => {
    const interval = setInterval(() => {
      setMetrics(prev => ({
        health: Math.min(100, Math.max(60, prev.health + (Math.random() * 4 - 2))),
        moisture: Math.min(100, Math.max(40, prev.moisture + (Math.random() * 6 - 3))),
        yield: Math.round(prev.yield + (Math.random() * 20 - 10)),
      }));
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  return (
    <Box className="p-6 space-y-6">
      <Typography variant="h4" className="font-bold text-green-700">
        Analytics Dashboard
      </Typography>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Crop Health */}
        <Paper className="p-6 rounded-2xl shadow-md flex items-center gap-4 bg-green-50">
          <FaLeaf className="text-green-600 text-3xl" />
          <div>
            <Typography variant="h6" className="font-semibold text-green-800">
              Crop Health
            </Typography>
            <Typography variant="body2" className="text-gray-600">
              Current Index
            </Typography>
            <p className="text-2xl font-bold text-green-700">{metrics.health.toFixed(1)}%</p>
          </div>
        </Paper>

        {/* Soil Moisture */}
        <Paper className="p-6 rounded-2xl shadow-md flex items-center gap-4 bg-blue-50">
          <IoMdWater className="text-blue-600 text-3xl" />
          <div>
            <Typography variant="h6" className="font-semibold text-blue-800">
              Soil Moisture
            </Typography>
            <Typography variant="body2" className="text-gray-600">
              Field Average
            </Typography>
            <p className="text-2xl font-bold text-blue-700">{metrics.moisture.toFixed(1)}%</p>
          </div>
        </Paper>

        {/* Yield Forecast */}
        <Paper className="p-6 rounded-2xl shadow-md flex items-center gap-4 bg-yellow-50">
          <RiBarChart2Line className="text-yellow-600 text-3xl" />
          <div>
            <Typography variant="h6" className="font-semibold text-yellow-800">
              Yield Forecast
            </Typography>
            <Typography variant="body2" className="text-gray-600">
              Expected (kg)
            </Typography>
            <p className="text-2xl font-bold text-yellow-700">{metrics.yield} kg</p>
          </div>
        </Paper>
      </div>
    </Box>
  );
}