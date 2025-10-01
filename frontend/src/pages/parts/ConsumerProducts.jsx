// src/pages/parts/ConsumerProducts.jsx
import React, { useEffect, useState } from "react";
import {
  Box, Grid, Card, CardContent, CardActions,
  Typography, Button, Chip, Stack, Rating, Snackbar, Alert
} from "@mui/material";
import AddShoppingCartIcon from "@mui/icons-material/AddShoppingCart";
import FavoriteBorderIcon from "@mui/icons-material/FavoriteBorder";
import FavoriteIcon from "@mui/icons-material/Favorite";

const LS_CART = "fcx_cart_v1";
const LS_WISHLIST = "fcx_wishlist_v1";

// Demo products
const SEED = [
  { id: "P-1", name: "Sona Masuri Rice 5kg", price: 420, rating: 4.5, tag: "Fresh Harvest" },
  { id: "P-2", name: "Premium Wheat 10kg", price: 380, rating: 4.2, tag: "Best Seller" },
  { id: "P-3", name: "Organic Pulses 2kg", price: 260, rating: 4.3, tag: "Organic" },
  { id: "P-4", name: "Sunflower Oil 5L", price: 520, rating: 4.0, tag: "Refined" },
];

export default function ConsumerProducts() {
  const [cart, setCart] = useState([]);
  const [wishlist, setWishlist] = useState([]);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    setCart(JSON.parse(localStorage.getItem(LS_CART) || "[]"));
    setWishlist(JSON.parse(localStorage.getItem(LS_WISHLIST) || "[]"));
  }, []);

  const saveCart = (next) => {
    setCart(next);
    localStorage.setItem(LS_CART, JSON.stringify(next));
  };
  const saveWishlist = (next) => {
    setWishlist(next);
    localStorage.setItem(LS_WISHLIST, JSON.stringify(next));
  };

  const addToCart = (p) => {
    if (cart.some(c => c.id === p.id)) {
      setToast({ type: "info", msg: "Already in cart" });
    } else {
      saveCart([...cart, { ...p, qty: 1 }]);
      setToast({ type: "success", msg: "Added to cart" });
    }
  };

  const toggleWishlist = (p) => {
    if (wishlist.some(w => w.id === p.id)) {
      saveWishlist(wishlist.filter(w => w.id !== p.id));
      setToast({ type: "info", msg: "Removed from wishlist" });
    } else {
      saveWishlist([...wishlist, p]);
      setToast({ type: "success", msg: "Added to wishlist" });
    }
  };

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" sx={{ fontWeight: 800, mb: 2 }}>Available Products</Typography>
      <Grid container spacing={2}>
        {SEED.map(p => (
          <Grid item xs={12} sm={6} md={4} key={p.id}>
            <Card sx={{ borderRadius: 3, boxShadow: 3, bgcolor: "#f9fafb" }}>
              <CardContent>
                <Chip label={p.tag} color="primary" sx={{ mb: 1 }} />
                <Typography variant="h6" sx={{ fontWeight: 700 }}>{p.name}</Typography>
                <Typography variant="h5" sx={{ fontWeight: 800, mt: 1 }}>₹{p.price}</Typography>
                <Rating value={p.rating} precision={0.5} readOnly size="small" sx={{ mt: 1 }} />
              </CardContent>
              <CardActions sx={{ justifyContent: "space-between" }}>
                <Button
                  startIcon={<AddShoppingCartIcon />}
                  variant="contained"
                  sx={{ borderRadius: 2, textTransform: "none" }}
                  onClick={() => addToCart(p)}
                >
                  Add to Cart
                </Button>
                <Button
                  startIcon={wishlist.some(w => w.id === p.id) ? <FavoriteIcon /> : <FavoriteBorderIcon />}
                  color={wishlist.some(w => w.id === p.id) ? "error" : "inherit"}
                  onClick={() => toggleWishlist(p)}
                >
                  Wishlist
                </Button>
              </CardActions>
            </Card>
          </Grid>
        ))}
      </Grid>

      <Snackbar open={!!toast} autoHideDuration={2000} onClose={() => setToast(null)}>
        <Alert severity={toast?.type || "info"} variant="filled">{toast?.msg}</Alert>
      </Snackbar>
    </Box>
  );
}