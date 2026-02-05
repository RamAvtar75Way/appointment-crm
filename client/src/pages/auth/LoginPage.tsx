import { useEffect, useMemo } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Alert,
  Button,
  Chip,
  Divider,
  Paper,
  Stack,
  TextField,
  Typography
} from "@mui/material";
import { Link, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import type { Location } from "react-router-dom";
import { useLoginMutation, useRefreshMutation } from "../../api/authApi";
import { GoogleLoginButton } from "../../components/auth/GoogleLoginButton";
import { setAccessToken } from "../../store/authSlice";
import { useAppDispatch } from "../../store/hooks";
import { loginSchema, type LoginFormValues } from "../../validation/authSchemas";
import { getApiErrorMessage, isBaseQueryError } from "../../utils/apiErrors";

export const LoginPage = () => {
  const dispatch = useAppDispatch();
  const [login, { isLoading, error }] = useLoginMutation();
  const [refresh] = useRefreshMutation();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const isVerified = searchParams.get("verified") === "1";

  const redirectTo = useMemo(() => {
    const state = location.state as { from?: Location } | null;
    return state?.from?.pathname ?? "/app";
  }, [location.state]);

  const {
    register,
    handleSubmit,
    formState: { errors }
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {}
  });

  const onSubmit = async (values: LoginFormValues) => {
    const response = await login(values).unwrap();
    dispatch(setAccessToken(response.accessToken));
    navigate(redirectTo, { replace: true });
  };

  useEffect(() => {
    const authStatus = searchParams.get("auth");
    if (authStatus !== "success") {
      return;
    }

    const refreshFromGoogle = async () => {
      const response = await refresh().unwrap();
      dispatch(setAccessToken(response.accessToken));
      navigate(redirectTo, { replace: true });
    };

    refreshFromGoogle().catch(() => {
      return;
    });
  }, [dispatch, navigate, redirectTo, refresh, searchParams]);

  const errorMessage = isBaseQueryError(error) ? getApiErrorMessage(error) : null;

  return (
    <div className="min-h-screen grid lg:grid-cols-2">
      <div className="hidden lg:flex flex-col justify-between p-10">
        <div className="space-y-4">
          <div className="h-12 w-12 rounded-2xl bg-emerald-600 text-white flex items-center justify-center font-semibold text-lg">
            AC
          </div>
          <Typography variant="h3" className="font-semibold">
            Plan, greet, repeat.
          </Typography>
          <Typography className="text-slate-600 max-w-md">
            Keep appointments, staff, reminders, and analytics in one calm workspace built for busy teams.
          </Typography>
        </div>
        <div className="space-y-3 text-sm text-slate-600">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            Unified appointment calendar with smart visibility.
          </div>
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            Automated reminders and follow-ups that reduce no-shows.
          </div>
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            Live insights across staff, revenue, and demand.
          </div>
        </div>
      </div>

      <div className="flex items-center justify-center p-6 md:p-10">
        <Paper
          className="w-full max-w-md app-surface page-motion"
          elevation={0}
          sx={{
            p: { xs: 3, sm: 4, md: 5 },
            borderRadius: 3,
            boxShadow: "0 24px 60px rgba(15, 23, 42, 0.08)",
            "& .MuiFormHelperText-root": { marginLeft: 0 }
          }}
        >
          <Stack spacing={3}>
            <div className="space-y-2">
              <Chip label="Welcome back" color="secondary" size="small" />
              <Typography variant="h4" className="font-semibold">
                Sign in
              </Typography>
              <Typography className="text-slate-600">Log in to keep schedules moving.</Typography>
            </div>

            {isVerified ? <Alert severity="success">Email verified. You can sign in now.</Alert> : null}
            {errorMessage ? <Alert severity="error">{errorMessage}</Alert> : null}

            <form onSubmit={handleSubmit(onSubmit)}>
              <Stack spacing={2.5}>
                <TextField
                  label="Email"
                  type="email"
                  fullWidth
                  error={Boolean(errors.email)}
                  helperText={errors.email?.message}
                  {...register("email")}
                />
                <TextField
                  label="Password"
                  type="password"
                  fullWidth
                  error={Boolean(errors.password)}
                  helperText={errors.password?.message}
                  {...register("password")}
                />
                <Button type="submit" variant="contained" fullWidth disabled={isLoading}>
                  Sign in
                </Button>
              </Stack>
            </form>

            <Divider>or</Divider>

            <GoogleLoginButton />

            <Typography className="text-sm text-slate-600">
              New here?{" "}
              <Link to="/signup" className="text-slate-900 font-semibold">
                Create an account
              </Link>
            </Typography>
          </Stack>
        </Paper>
      </div>
    </div>
  );
};
