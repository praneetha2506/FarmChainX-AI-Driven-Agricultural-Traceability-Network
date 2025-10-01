// src/lib/aiMock.js
// Tiny frontend-only "AI" mock. Returns Promise<string> to simulate a backend reply.

const roleHints = {
  farmer: "You are a farmer. Give practical farming advice (irrigation, planting, pests).",
  retailer: "You run a retail store. Give inventory, pricing and orders guidance.",
  distributor: "You handle shipments. Give logistics and shipment info.",
  consumer: "You are a shopper. Provide product, order and payment help.",
  admin: "Admin-level help: show dashboard controls, complaints and user management."
};

// Very small rule engine to give plausible replies
export async function aiReply({ role = "consumer", message = "" }) {
  // simulate network latency
  await new Promise((r) => setTimeout(r, 700 + Math.random() * 800));

  const m = message.trim().toLowerCase();

  // greetings
  if (/^(hi|hello|hey|hii)\b/.test(m)) {
    return `Hi! I'm FarmChainX assistant. I can help with crops, orders, shipments, settings or complaints. Try: "show my crops", "order status O1001", or "weather update".`;
  }

  // quick intents
  if (m.includes("show my crops") || m.includes("my crops")) {
    return `Open MyCrops -> you have crops saved locally. Tip: click the QR icon to view/share crop details.`;
  }

  if (m.match(/order status|order o[0-9]+/)) {
    const idMatch = m.match(/o\d+/i);
    if (idMatch) return `Order ${idMatch[0].toUpperCase()}: status is "Pending" (demo). You can mark shipped in Orders page.`;
    return `To check order status, say "order O1002" or go to My Orders.`;
  }

  if (m.includes("weather")) {
    return `Weather panel shows local forecast (demo). If you need live weather, add your location in Settings -> Weather API key.`;
  }

  if (m.includes("help") || m.includes("how to")) {
    return `You can ask me to "navigate to mycrops", "open farmer dashboard", "generate qr for crop X", or ask product/order related questions.`;
  }

  if (m.includes("complaint")) {
    return `To raise a complaint, go to Consumer -> Raise Complaint. Admin will see complaints in their dashboard.`;
  }

  // role-specific canned responses
  if (role === "farmer") {
    if (m.includes("pests") || m.includes("disease")) {
      return `For pest management: check crop history, isolate affected patches and use recommended pesticide per crop (demo advice only).`;
    }
    if (m.includes("irrigation") || m.includes("water")) {
      return `Irrigation tip: water early morning or late evening. Use drip irrigation for water efficiency.`;
    }
  }

  if (role === "retailer") {
    if (m.includes("reorder") || m.includes("stock")) {
      return `Low stock alerts are in Inventory. Consider reorder thresholds: Rice < 200 units. Use the "Reorder" button next to product.`;
    }
  }

  if (role === "distributor") {
    if (m.includes("ship") || m.includes("shipment")) {
      return `Shipments are viewable at Distributor -> Shipments. You can create shipments and sync inventory using the sidebar buttons.`;
    }
  }

  if (role === "admin") {
    if (m.includes("complaints")) {
      return `Open Admin -> Complaints to review user complaints. You can mark them resolved or escalate.`;
    }
  }

  // fallback: short paraphrase + hint
  const hint = roleHints[role] ? ` (${roleHints[role]})` : "";
  const fallback = [
    `Got it — I don't have full context but here's a suggestion: check the relevant dashboard.${hint}`,
    `I don't know that exactly, but try checking the pages or ask "how to" followed by a task.`,
    `Sorry, I can't do that here. You can try the Dashboard pages or ask me to "show X".`
  ];

  return fallback[Math.floor(Math.random() * fallback.length)];
}