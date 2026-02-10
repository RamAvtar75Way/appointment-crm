import { createTheme, type Shadows } from "@mui/material/styles";

const baseShadow = "0 18px 40px rgba(15, 23, 42, 0.08)";
const shadows = Array.from({ length: 25 }, (_, index) => (index === 0 ? "none" : baseShadow)) as Shadows;

const theme = createTheme({
  palette: {
    mode: "light",
    primary: {
      main: "#0f766e",
      light: "#14b8a6",
      dark: "#0b5f59",
      contrastText: "#ffffff"
    },
    secondary: {
      main: "#f97316",
      light: "#fdba74",
      dark: "#c2410c",
      contrastText: "#ffffff"
    },
    info: { main: "#2563eb" },
    success: { main: "#16a34a" },
    warning: { main: "#d97706" },
    error: { main: "#dc2626" },
    background: {
      default: "#f7f5ef",
      paper: "#ffffff"
    },
    text: {
      primary: "#0f172a",
      secondary: "#475569"
    },
    divider: "rgba(148, 163, 184, 0.35)"
  },
  typography: {
    fontFamily: "\"Sora\", \"Urbanist\", sans-serif",
    h1: { fontFamily: "\"Fraunces\", \"Sora\", sans-serif", fontWeight: 700 },
    h2: { fontFamily: "\"Fraunces\", \"Sora\", sans-serif", fontWeight: 700 },
    h3: { fontFamily: "\"Fraunces\", \"Sora\", sans-serif", fontWeight: 700 },
    h4: { fontFamily: "\"Fraunces\", \"Sora\", sans-serif", fontWeight: 700 },
    h5: { fontFamily: "\"Sora\", \"Urbanist\", sans-serif", fontWeight: 600 },
    h6: { fontFamily: "\"Sora\", \"Urbanist\", sans-serif", fontWeight: 600 },
    button: { textTransform: "none", fontWeight: 600 }
  },
  shape: {
    borderRadius: 16
  },
  shadows: shadows,
  components: {
    MuiPaper: {
      styleOverrides: {
        root: {
          border: "1px solid rgba(148, 163, 184, 0.35)",
          boxShadow: "0 18px 40px rgba(15, 23, 42, 0.08)"
        }
      }
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 20
        }
      }
    },
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 999,
          paddingLeft: 18,
          paddingRight: 18
        },
        contained: {
          boxShadow: "0 10px 22px rgba(15, 118, 110, 0.25)"
        }
      }
    },
    MuiTableHead: {
      styleOverrides: {
        root: {
          backgroundColor: "rgba(15, 23, 42, 0.03)"
        }
      }
    },
    MuiTableCell: {
      styleOverrides: {
        head: {
          fontWeight: 700,
          color: "#0f172a"
        }
      }
    },
    MuiTextField: {
      defaultProps: {
        variant: "outlined",
        size: "medium"
      }
    }
  }
});

export default theme;
