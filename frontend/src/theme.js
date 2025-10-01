import { createTheme } from "@mui/material/styles";

const theme = createTheme({
  palette: {
    primary: { main: "#059669" },
    secondary: { main: "#F59E0B" },
    background: { default: "#F6FBFF", paper: "#fff" },
  },
  typography: {
    fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif'
  },
  components: {
    MuiButton: {
      styleOverrides: { root: { borderRadius: 10, textTransform: "none" } }
    },
    MuiPaper: {
      styleOverrides: { root: { borderRadius: 12 } }
    },
  }
});

export default theme;