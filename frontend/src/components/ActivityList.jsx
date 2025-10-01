// src/components/ActivityList.jsx
import React from "react";
import { List, ListItem, ListItemText } from "@mui/material";

export default function ActivityList({ items = [] }) {
  return (
    <List dense>
      {items.map((it, i) => (
        <ListItem key={i}>
          <ListItemText primary={it.text} secondary={it.when} />
        </ListItem>
      ))}
    </List>
  );
}