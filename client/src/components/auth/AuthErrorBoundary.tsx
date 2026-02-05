import { ErrorBoundary } from "react-error-boundary";
import type { FallbackProps } from "react-error-boundary";
import { Alert, Button, Paper, Stack, Typography } from "@mui/material";
import { Outlet } from "react-router-dom";

const ErrorFallback = ({ error, resetErrorBoundary }: FallbackProps) => {
  const message = error instanceof Error ? error.message : String(error);
  return (
    <div className="min-h-screen flex items-center justify-center p-6 md:p-10">
      <Paper
        className="w-full max-w-lg app-surface page-motion"
        elevation={0}
        sx={{
          p: { xs: 3, sm: 4 },
          borderRadius: 3,
          boxShadow: "0 24px 60px rgba(15, 23, 42, 0.08)"
        }}
      >
        <Stack spacing={2}>
          <Typography variant="h5" className="font-semibold">
            Something went wrong
          </Typography>
          <Alert severity="error">{message}</Alert>
          <Button variant="contained" onClick={resetErrorBoundary}>
            Try again
          </Button>
        </Stack>
      </Paper>
    </div>
  );
};

export const AuthErrorBoundary = () => {
  return (
    <ErrorBoundary FallbackComponent={ErrorFallback}>
      <Outlet />
    </ErrorBoundary>
  );
};
