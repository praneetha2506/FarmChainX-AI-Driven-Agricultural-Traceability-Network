// src/App.jsx
import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";

/* Auth / top pages */
import Login from "./pages/Login";
import Register from "./pages/Register";

/* Top-level dashboards */
import FarmerDashboard from "./pages/FarmerDashboard";
import RetailerDashboard from "./pages/RetailerDashboard";
import DistributorDashboard from "./pages/DistributorDashboard";
import ConsumerDashboard from "./pages/ConsumerDashboard";
import AdminDashboard from "./pages/AdminDashboard"; // create this file (layout + AdminSidebar)

/* Farmer sub-pages */
import MyCrops from "./pages/parts/MyCrops";
import Analytics from "./pages/parts/Analytics";
import CalendarView from "./pages/parts/CalendarView";
import WeatherPanel from "./pages/parts/WeatherPanel";
import SettingsPanel from "./pages/parts/SettingsPanel";
import CropDetail from "./pages/CropDetail";

/* Retailer sub-pages */
import RetailerOverview from "./pages/parts/RetailerOverview";
import RetailerInventory from "./pages/parts/RetailerInventory";
import RetailerOrders from "./pages/parts/RetailerOrders";
import RetailerAnalytics from "./pages/parts/RetailerAnalytics";
import RetailerSettings from "./pages/parts/RetailerSettings";

/* Distributor sub-pages */
import DistributorOverview from "./pages/parts/DistributorOverview";
import DistributorShipments from "./pages/parts/DistributorShipments";
import DistributorProducts from "./pages/parts/DistributorProducts";
import DistributorAnalytics from "./pages/parts/DistributorAnalytics";
import DistributorSettings from "./pages/parts/DistributorSettings";

/* Consumer sub-pages (nested) */
import ConsumerOverview from "./pages/parts/ConsumerOverview";
import ConsumerProducts from "./pages/parts/ConsumerProducts";
import ConsumerCart from "./pages/parts/ConsumerCart";
import ConsumerOrders from "./pages/parts/ConsumerOrders";
import ConsumerWishlist from "./pages/parts/ConsumerWishlist";
import ConsumerFeedback from "./pages/parts/ConsumerFeedback";
import ConsumerSettings from "./pages/parts/ConsumerSettings";
import ConsumerComplaints from "./pages/parts/ConsumerComplaints";

/* Admin sub-pages (create these in src/pages/parts/) */
import AdminOverview from "./pages/parts/AdminOverview";
import AdminUsers from "./pages/parts/AdminUsers";
import AdminComplaints from "./pages/parts/AdminComplaints";
import AdminInventory from "./pages/parts/AdminInventory";
import AdminTransactions from "./pages/parts/AdminTransactions";
import AdminAnalytics from "./pages/parts/AdminAnalytics";
import AdminSettings from "./pages/parts/AdminSettings";

export default function App() {
  return (
    <Routes>
      {/* top-level / auth */}
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* Farmer dashboard */}
      <Route path="/farmer" element={<FarmerDashboard />}>
        <Route index element={<MyCrops />} />
        <Route path="mycrops" element={<MyCrops />} />
        <Route path="analytics" element={<Analytics />} />
        <Route path="calendar" element={<CalendarView />} />
        <Route path="weather" element={<WeatherPanel />} />
        <Route path="settings" element={<SettingsPanel />} />
      </Route>

      {/* Retailer dashboard (nested) */}
      <Route path="/retailer" element={<RetailerDashboard />}>
        <Route index element={<RetailerOverview />} />
        <Route path="overview" element={<RetailerOverview />} />
        <Route path="inventory" element={<RetailerInventory />} />
        <Route path="orders" element={<RetailerOrders />} />
        <Route path="analytics" element={<RetailerAnalytics />} />
        <Route path="settings" element={<RetailerSettings />} />
      </Route>

      {/* Distributor dashboard (nested) */}
      <Route path="/distributor" element={<DistributorDashboard />}>
        <Route index element={<DistributorOverview />} />
        <Route path="overview" element={<DistributorOverview />} />
        <Route path="shipments" element={<DistributorShipments />} />
        <Route path="products" element={<DistributorProducts />} />
        <Route path="analytics" element={<DistributorAnalytics />} />
        <Route path="settings" element={<DistributorSettings />} />
      </Route>

      {/* Consumer dashboard (nested) */}
      <Route path="/consumer" element={<ConsumerDashboard />}>
        <Route index element={<ConsumerOverview />} />
        <Route path="overview" element={<ConsumerOverview />} />
        <Route path="products" element={<ConsumerProducts />} />
        <Route path="cart" element={<ConsumerCart />} />
        <Route path="orders" element={<ConsumerOrders />} />
        <Route path="wishlist" element={<ConsumerWishlist />} />
        <Route path="feedback" element={<ConsumerFeedback />} />
        <Route path="settings" element={<ConsumerSettings />} />
        <Route path="complaints" element={<ConsumerComplaints />} />
      </Route>

      {/* Admin dashboard (nested) */}
      <Route path="/admin" element={<AdminDashboard />}>
        <Route index element={<AdminOverview />} />
        <Route path="overview" element={<AdminOverview />} />
        <Route path="users" element={<AdminUsers />} />
        <Route path="complaints" element={<AdminComplaints />} />
        <Route path="inventory" element={<AdminInventory />} />
        <Route path="transactions" element={<AdminTransactions />} />
        <Route path="analytics" element={<AdminAnalytics />} />
        <Route path="settings" element={<AdminSettings />} />
      </Route>

      {/* crop detail (supports /crop and /crop/:id and ?data= decode in CropDetail) */}
      <Route path="/crop/:id" element={<CropDetail />} />
      <Route path="/crop" element={<CropDetail />} />

      {/* fallback */}
      <Route path="*" element={<div style={{ padding: 32 }}>Page not found</div>} />
    </Routes>
  );
}