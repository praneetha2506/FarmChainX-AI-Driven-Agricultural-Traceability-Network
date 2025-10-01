// src/pages/parts/ConsumerCart.jsx
import React, { useEffect, useState } from "react";
import {
  Box, Typography, Paper, Button, Divider,
  IconButton, TextField, Snackbar, Alert
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import RemoveIcon from "@mui/icons-material/Remove";
import DeleteIcon from "@mui/icons-material/Delete";
import ShoppingCartCheckoutIcon from "@mui/icons-material/ShoppingCartCheckout";
import LocalMallIcon from "@mui/icons-material/LocalMall";

const LS_CART = "fcx_cart_v1";
const LS_WALLET = "fcx_wallet_v1";

export default function ConsumerCart() {
  const [items, setItems] = useState([]);
  const [wallet, setWallet] = useState(2000);
  const [coupon, setCoupon] = useState("");
  const [discount, setDiscount] = useState(0);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    setItems(JSON.parse(localStorage.getItem(LS_CART) || "[]"));
    setWallet(Number(localStorage.getItem(LS_WALLET) || 2000));
  }, []);

  const saveCart = (next) => {
    setItems(next);
    localStorage.setItem(LS_CART, JSON.stringify(next));
  };
  const saveWallet = (next) => {
    setWallet(next);
    localStorage.setItem(LS_WALLET, next);
  };

  const changeQty = (id, delta) => {
    const next = items.map(i =>
      i.id === id ? { ...i, qty: Math.max(1, i.qty + delta) } : i
    );
    saveCart(next);
  };

  const removeItem = (id) => {
    saveCart(items.filter(i => i.id !== id));
  };

  const clearCart = () => {
    saveCart([]);
    setToast({ type: "info", msg: "Cart cleared" });
  };

  const applyCoupon = () => {
    if (coupon === "SAVE10") {
      setDiscount(0.1);
      setToast({ type: "success", msg: "Coupon applied: 10% off" });
    } else if (coupon === "FREESHIP") {
      setDiscount("freeship");
      setToast({ type: "success", msg: "Coupon applied: Free shipping" });
    } else {
      setDiscount(0);
      setToast({ type: "error", msg: "Invalid coupon" });
    }
  };

  const subtotal = items.reduce((a, b) => a + b.price * b.qty, 0);
  const shipping = subtotal > 0 ? 40 : 0;
  const tax = subtotal * 0.05;
  let discountVal = 0;
  if (discount === "freeship") discountVal = shipping;
  else discountVal = subtotal * (discount || 0);

  const total = subtotal + shipping + tax - discountVal;

  const checkout = () => {
    if (items.length === 0) {
      setToast({ type: "warning", msg: "Cart is empty" });
      return;
    }
    if (wallet < total) {
      setToast({ type: "error", msg: "Insufficient wallet balance" });
      return;
    }
    saveWallet(wallet - total);
    clearCart();
    setToast({ type: "success", msg: "Payment successful 🎉" });
  };

  const quickTopUp = (amt) => {
    saveWallet(wallet + amt);
    setToast({ type: "info", msg: `Wallet topped up by ₹${amt}` });
  };

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" sx={{ fontWeight: 800, mb: 2 }}>
        Shopping Cart
      </Typography>

      {items.length === 0 ? (
        <Paper sx={{ p: 4, textAlign: "center" }}>
          <Typography variant="h6" gutterBottom>
            Your cart is empty
          </Typography>
          <Button
            variant="contained"
            startIcon={<LocalMallIcon />}
            onClick={() => (window.location.href = "/consumer/products")}
            sx={{ borderRadius: 2 }}
          >
            Browse Products
          </Button>
        </Paper>
      ) : (
        <Box sx={{ display: "flex", gap: 3, flexWrap: "wrap" }}>
          {/* Items list */}
          <Paper sx={{ flex: 2, p: 2 }}>
            {items.map((it) => (
              <Box
                key={it.id}
                sx={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  mb: 2,
                  p: 1,
                  borderBottom: "1px solid #eee",
                }}
              >
                <Box>
                  <Typography sx={{ fontWeight: 600 }}>{it.name}</Typography>
                  <Typography variant="body2" color="text.secondary">
                    Price: ₹{it.price}
                  </Typography>
                </Box>

                <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                  <IconButton onClick={() => changeQty(it.id, -1)}>
                    <RemoveIcon />
                  </IconButton>
                  <Typography>{it.qty}</Typography>
                  <IconButton onClick={() => changeQty(it.id, 1)}>
                    <AddIcon />
                  </IconButton>
                </Box>

                <Typography sx={{ fontWeight: 700 }}>
                  ₹{it.price * it.qty}
                </Typography>

                <IconButton color="error" onClick={() => removeItem(it.id)}>
                  <DeleteIcon />
                </IconButton>
              </Box>
            ))}

            <Button variant="outlined" color="error" onClick={clearCart}>
              Clear Cart
            </Button>
          </Paper>

          {/* Order summary */}
          <Paper sx={{ flex: 1, p: 2, minWidth: 280 }}>
            <Typography variant="h6" gutterBottom>
              Order Summary
            </Typography>
            <Divider sx={{ mb: 2 }} />

            <Typography>Subtotal: ₹{subtotal}</Typography>
            <Typography>Shipping: ₹{shipping}</Typography>
            <Typography>Tax (5%): ₹{tax.toFixed(0)}</Typography>
            <Typography color="success.main">
              Discount: -₹{discountVal.toFixed(0)}
            </Typography>

            <Divider sx={{ my: 1 }} />
            <Typography variant="h5" sx={{ fontWeight: 800 }}>
              Total: ₹{total.toFixed(0)}
            </Typography>

            <TextField
              size="small"
              placeholder="Enter coupon"
              value={coupon}
              onChange={(e) => setCoupon(e.target.value)}
              sx={{ mt: 2, mr: 1 }}
            />
            <Button onClick={applyCoupon} variant="outlined">
              Apply
            </Button>

            <Divider sx={{ my: 2 }} />
            <Typography variant="subtitle1">Wallet: ₹{wallet}</Typography>
            <Box sx={{ display: "flex", gap: 1, mt: 1 }}>
              {[250, 500, 1000].map((amt) => (
                <Button
                  key={amt}
                  size="small"
                  variant="outlined"
                  onClick={() => quickTopUp(amt)}
                >
                  +₹{amt}
                </Button>
              ))}
            </Box>

            <Button
              fullWidth
              startIcon={<ShoppingCartCheckoutIcon />}
              variant="contained"
              sx={{ mt: 2, borderRadius: 2 }}
              onClick={checkout}
            >
              Checkout
            </Button>
          </Paper>
        </Box>
      )}

      <Snackbar
        open={!!toast}
        autoHideDuration={2000}
        onClose={() => setToast(null)}
      >
        <Alert severity={toast?.type || "info"} variant="filled">
          {toast?.msg}
        </Alert>
      </Snackbar>
    </Box>
  );
}