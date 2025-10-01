// src/pages/DistributorDashboard.jsx
import React, { useMemo, useState } from "react";
import { Box } from "@mui/material";
import { Outlet } from "react-router-dom";
import DistributorSidebar from "../components/DistributorSidebar";

// --- demo helper: seed shipments ---
function seedShipments() {
  return [
    { id: "S-101", retailer: "Retailer A", status: "Pending", region: "North", items: 25 },
    { id: "S-102", retailer: "Retailer B", status: "Shipped", region: "South", items: 42 },
    { id: "S-103", retailer: "Retailer C", status: "Delivered", region: "East", items: 30 },
    { id: "S-104", retailer: "Retailer D", status: "Pending", region: "West", items: 18 },
    { id: "S-105", retailer: "Retailer E", status: "Pending", region: "North", items: 12 },
  ];
}

function seedInventory() {
  return [
    { sku: "Rice", qty: 420, reorderThreshold: 100 },
    { sku: "Wheat", qty: 300, reorderThreshold: 120 },
    { sku: "Oil", qty: 520, reorderThreshold: 200 },
    { sku: "Pulses", qty: 150, reorderThreshold: 80 },
    { sku: "Spices", qty: 60, reorderThreshold: 70 },
  ];
}

export default function DistributorDashboard() {
  const [shipments, setShipments] = useState(seedShipments());
  const [inventory, setInventory] = useState(seedInventory());

  // 🔹 Derived badge counts for sidebar
  const pendingShipments = useMemo(
    () => shipments.filter((s) => s.status === "Pending").length,
    [shipments]
  );
  const lowStockAlerts = useMemo(
    () => inventory.filter((i) => i.qty < i.reorderThreshold).length,
    [inventory]
  );
  const newMessages = 0; // hook for notifications/messages later

  // 🔹 Quick action handlers
  const handleCreateShipment = () => {
    const id = `S-${Math.floor(100 + Math.random() * 900)}`;
    const newShipment = {
      id,
      retailer: "New Retailer",
      status: "Pending",
      region: ["North", "South", "East", "West"][Math.floor(Math.random() * 4)],
      items: Math.floor(10 + Math.random() * 50),
    };
    setShipments((prev) => [newShipment, ...prev]);
    alert(`New shipment ${id} created ✅`);
  };

  const handleSyncInventory = () => {
    setInventory((prev) =>
      prev.map((i) => ({ ...i, qty: Math.max(10, i.qty + Math.round((Math.random() - 0.5) * 40)) }))
    );
    alert("Inventory synced 🔄");
  };

  return (
    <Box sx={{ display: "flex", minHeight: "100vh", bgcolor: "#f9fafb" }}>
      {/* Sidebar */}
      <Box sx={{ width: 260, borderRight: "1px solid #eee", bgcolor: "#fff" }}>
        <DistributorSidebar
          pendingShipments={pendingShipments}
          lowStockAlerts={lowStockAlerts}
          newMessages={newMessages}
          distributorName="DistributorX"
          onCreateShipment={handleCreateShipment}
          onSyncInventory={handleSyncInventory}
        />
      </Box>

      {/* Main content */}
      <Box sx={{ flex: 1, bgcolor: "#fff", p: { xs: 2, md: 3 }, overflowX: "hidden" }}>
        <Outlet
          context={{
            shipments,
            setShipments,
            inventory,
            setInventory,
          }}
        />
      </Box>
    </Box>
  );
}