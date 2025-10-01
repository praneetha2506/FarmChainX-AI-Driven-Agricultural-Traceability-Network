// src/pages/parts/ConsumerFeedback.jsx
import React, { useState, useEffect } from "react";
import {
  Box,
  Typography,
  Paper,
  TextField,
  Button,
  Snackbar,
  Alert,
  MenuItem,
  Rating,
  Divider,
  List,
  ListItem,
  ListItemText,
  ListItemAvatar,
  Avatar,
} from "@mui/material";
import FeedbackIcon from "@mui/icons-material/Feedback";

const LS_FEEDBACK = "fcx_feedback_v1";

function readLS(key, fallback = []) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}
function writeLS(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {}
}

export default function ConsumerFeedback() {
  const [feedbacks, setFeedbacks] = useState(() => readLS(LS_FEEDBACK, []));
  const [category, setCategory] = useState("Product");
  const [rating, setRating] = useState(3);
  const [comment, setComment] = useState("");
  const [toast, setToast] = useState(null);

  useEffect(() => {
    writeLS(LS_FEEDBACK, feedbacks);
  }, [feedbacks]);

  const handleSubmit = () => {
    if (!comment.trim()) {
      setToast({ severity: "warning", msg: "Please write your feedback." });
      return;
    }

    const newFb = {
      id: Date.now(),
      category,
      rating,
      comment,
      date: new Date().toLocaleString(),
    };
    setFeedbacks((prev) => [newFb, ...prev]);
    setCategory("Product");
    setRating(3);
    setComment("");
    setToast({ severity: "success", msg: "Feedback submitted successfully!" });
  };

  return (
    <Box sx={{ p: { xs: 2, md: 4 }, maxWidth: 800, mx: "auto" }}>
      {/* Header */}
      <Box sx={{ mb: 3 }}>
        <Typography variant="h4" sx={{ fontWeight: 800, display: "flex", alignItems: "center", gap: 1 }}>
          <FeedbackIcon color="primary" /> Feedback
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Share your experience with us — your input helps improve the service.
        </Typography>
      </Box>

      {/* Feedback Form */}
      <Paper sx={{ p: 3, mb: 4 }}>
        <Typography variant="h6" gutterBottom>
          Submit Feedback
        </Typography>

        <TextField
          select
          label="Category"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          fullWidth
          sx={{ mb: 2 }}
        >
          <MenuItem value="Product">Product</MenuItem>
          <MenuItem value="Delivery">Delivery</MenuItem>
          <MenuItem value="Payment">Payment</MenuItem>
          <MenuItem value="Support">Support</MenuItem>
        </TextField>

        <Box sx={{ mb: 2 }}>
          <Typography variant="body2" sx={{ mb: 0.5 }}>
            Rate your experience
          </Typography>
          <Rating value={rating} onChange={(e, newVal) => setRating(newVal)} />
        </Box>

        <TextField
          label="Your feedback"
          multiline
          rows={3}
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          fullWidth
          sx={{ mb: 2 }}
        />

        <Button variant="contained" onClick={handleSubmit}>
          Submit
        </Button>
      </Paper>

      {/* Feedback history */}
      <Typography variant="h6" sx={{ mb: 1 }}>
        Your Previous Feedback
      </Typography>
      {feedbacks.length === 0 ? (
        <Typography variant="body2" color="text.secondary">
          No feedback submitted yet.
        </Typography>
      ) : (
        <Paper sx={{ p: 2 }}>
          <List>
            {feedbacks.map((fb) => (
              <React.Fragment key={fb.id}>
                <ListItem alignItems="flex-start">
                  <ListItemAvatar>
                    <Avatar sx={{ bgcolor: "#fef3c7", color: "#92400e" }}>
                      {fb.category[0]}
                    </Avatar>
                  </ListItemAvatar>
                  <ListItemText
                    primary={
                      <Box sx={{ display: "flex", justifyContent: "space-between" }}>
                        <Typography sx={{ fontWeight: 700 }}>
                          {fb.category} • <Rating size="small" value={fb.rating} readOnly />
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {fb.date}
                        </Typography>
                      </Box>
                    }
                    secondary={fb.comment}
                  />
                </ListItem>
                <Divider />
              </React.Fragment>
            ))}
          </List>
        </Paper>
      )}

      {/* Toast */}
      <Snackbar
        open={!!toast}
        autoHideDuration={2500}
        onClose={() => setToast(null)}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      >
        <Alert severity={toast?.severity || "info"}>{toast?.msg}</Alert>
      </Snackbar>
    </Box>
  );
}