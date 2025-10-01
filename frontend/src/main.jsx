// src/main.jsx
import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App";
import "./index.css"; // tailwind + small globals
import "./chartSetup";

// add chatbot
import AIChatbot from "./components/AIChatbot";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
      {/* Chatbot rendered globally so the floating bubble shows on every page */}
      <AIChatbot defaultRole="consumer" />
    </BrowserRouter>
  </React.StrictMode>
);