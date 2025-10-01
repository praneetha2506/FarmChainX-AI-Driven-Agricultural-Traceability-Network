// src/pages/parts/ConsumerWishlist.jsx
import React, { useEffect, useState } from "react";
import {
  Box,
  Typography,
  Paper,
  Grid,
  Button,
  IconButton,
  Snackbar,
  Alert,
  Avatar,
} from "@mui/material";
import DeleteIcon from "@mui/icons-material/Delete";
import ShoppingCartIcon from "@mui/icons-material/ShoppingCart";

const LS_WISHLIST = "fcx_wishlist_v1";
const LS_CART = "fcx_cart_v1";

function readLS(key, fallback = []) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (e) {
    console.warn("ls read err", e);
    return fallback;
  }
}
function writeLS(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    console.warn("ls write err", e);
  }
}

export default function ConsumerWishlist() {
  // wishlist items schema: { id, name, sku, price, img? }
  const [wishlist, setWishlist] = useState(() => readLS(LS_WISHLIST, []));
  const [toast, setToast] = useState(null);

  useEffect(() => {
    writeLS(LS_WISHLIST, wishlist);
  }, [wishlist]);

  // remove single item
  const removeFromWishlist = (id) => {
    setWishlist((prev) => prev.filter((w) => w.id !== id));
    setToast({ severity: "info", msg: "Removed from wishlist" });
  };

  // move to cart (simple localStorage cart)
  const moveToCart = (item) => {
    const cart = readLS(LS_CART, []);
    // find if exists -> increment qty else push
    const idx = cart.findIndex((c) => c.id === item.id);
    if (idx >= 0) {
      cart[idx] = { ...cart[idx], qty: (cart[idx].qty || 1) + 1 };
    } else {
      cart.unshift({ ...item, qty: 1 });
    }
    writeLS(LS_CART, cart);

    // remove from wishlist
    setWishlist((prev) => prev.filter((w) => w.id !== item.id));
    setToast({ severity: "success", msg: `${item.name} moved to cart` });
  };

  // convenience: clear wishlist
  const clearWishlist = () => {
    setWishlist([]);
    setToast({ severity: "info", msg: "Wishlist cleared" });
  };

  return (
    <Box sx={{ p: { xs: 2, md: 4 }, maxWidth: 1200, mx: "auto" }}>
      <Box sx={{ display: "flex", justifyContent: "space-between", mb: 2, alignItems: "center" }}>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 800 }}>
            My Wishlist
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Items you've saved for later. You can move them to cart or remove.
          </Typography>
        </Box>

        <Box sx={{ display: "flex", gap: 1 }}>
          <Button
            variant="outlined"
            onClick={() => {
              // quick helper: open products page
              window.location.href = "/consumer/products";
            }}
          >
            Browse products
          </Button>

          <Button variant="contained" color="error" onClick={clearWishlist} disabled={wishlist.length === 0}>
            Clear wishlist
          </Button>
        </Box>
      </Box>

      {wishlist.length === 0 ? (
        <Paper sx={{ p: 6, textAlign: "center" }}>
          <Typography variant="h6" gutterBottom>
            Your wishlist is empty
          </Typography>
          <Typography color="text.secondary" mb={2}>
            Save items you like and access them here later.
          </Typography>
          <Button variant="contained" onClick={() => (window.location.href = "/consumer/products")}>
            Shop products
          </Button>
        </Paper>
      ) : (
        <Grid container spacing={2}>
          {wishlist.map((item) => (
            <Grid item xs={12} sm={6} md={4} lg={3} key={item.id}>
              <Paper sx={{ p: 2, display: "flex", flexDirection: "column", gap: 1, minHeight: 180 }}>
                <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <Box sx={{ display: "flex", gap: 1, alignItems: "center" }}>
                    <Avatar
                      sx={{
                        bgcolor: "#fef3c7",
                        color: "#92400e",
                        width: 56,
                        height: 56,
                        fontWeight: 800,
                      }}
                    >
                      {item.name
                        .split(" ")
                        .map((w) => w[0])
                        .join("")
                        .slice(0, 2)
                        .toUpperCase()}
                    </Avatar>

                    <Box>
                      <Typography sx={{ fontWeight: 700 }}>{item.name}</Typography>
                      <Typography variant="caption" color="text.secondary">
                        {item.sku || "SKU N/A"}
                      </Typography>
                    </Box>
                  </Box>

                  <Typography variant="h6" sx={{ fontWeight: 800 }}>
                    ₹{item.price}
                  </Typography>
                </Box>

                <Box sx={{ display: "flex", gap: 1, mt: "auto" }}>
                  <Button
                    variant="contained"
                    startIcon={<ShoppingCartIcon />}
                    fullWidth
                    onClick={() => moveToCart(item)}
                  >
                    Add to cart
                  </Button>

                  <IconButton
                    color="error"
                    onClick={() => removeFromWishlist(item.id)}
                    sx={{ alignSelf: "center" }}
                  >
                    <DeleteIcon />
                  </IconButton>
                </Box>
              </Paper>
            </Grid>
          ))}
        </Grid>
      )}

      <Snackbar
        open={!!toast}
        autoHideDuration={1800}
        onClose={() => setToast(null)}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      >
        <Alert onClose={() => setToast(null)} severity={toast?.severity || "info"} sx={{ width: "100%" }}>
          {toast?.msg}
        </Alert>
      </Snackbar>
    </Box>
  );
}