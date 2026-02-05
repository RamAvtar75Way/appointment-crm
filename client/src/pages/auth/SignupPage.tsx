import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Alert, Button, Chip, Divider, Paper, Stack, TextField, Typography } from "@mui/material";
import { Link, useNavigate } from "react-router-dom";
import { useSignupMutation } from "../../api/authApi";
import { GoogleLoginButton } from "../../components/auth/GoogleLoginButton";
import { signupSchema, type SignupFormValues } from "../../validation/authSchemas";
import { getApiErrorMessage, isBaseQueryError } from "../../utils/apiErrors";

export const SignupPage = () => {
  const [signup, { isLoading, error }] = useSignupMutation();
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors }
  } = useForm<SignupFormValues>({
    resolver: zodResolver(signupSchema)
  });

  const onSubmit = async (values: SignupFormValues) => {
    await signup(values).unwrap();
    navigate(`/verify-otp?email=${encodeURIComponent(values.email)}`, { replace: true });
  };

  const errorMessage = isBaseQueryError(error) ? getApiErrorMessage(error) : null;

  return (
    <div className="min-h-screen grid lg:grid-cols-2">
      <div className="hidden lg:flex flex-col justify-between p-10">
        <div className="space-y-4">
          <div className="h-12 w-12 rounded-2xl bg-emerald-600 text-white flex items-center justify-center font-semibold text-lg">
            AC
          </div>
          <Typography variant="h3" className="font-semibold">
            Build your client flow.
          </Typography>
          <Typography className="text-slate-600 max-w-md">
            Launch reminders, staff availability, and reporting without switching tools.
          </Typography>
        </div>
        <div className="space-y-3 text-sm text-slate-600">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            Create templates for reminders and follow-ups.
          </div>
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            Manage waitlists and schedule fills instantly.
          </div>
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            Track revenue and performance trends weekly.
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
              <Chip label="Get started" color="secondary" size="small" />
              <Typography variant="h4" className="font-semibold">
                Create your account
              </Typography>
              <Typography className="text-slate-600">
                Start managing appointments in minutes.
              </Typography>
            </div>

            {errorMessage ? <Alert severity="error">{errorMessage}</Alert> : null}

            <form onSubmit={handleSubmit(onSubmit)}>
              <Stack spacing={2.5}>
                <TextField
                  label="Full name"
                  fullWidth
                  error={Boolean(errors.name)}
                  helperText={errors.name?.message}
                  {...register("name")}
                />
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
                  Create account
                </Button>
              </Stack>
            </form>

            <Divider>or</Divider>

            <GoogleLoginButton />

            <Typography className="text-sm text-slate-600">
              Already have an account?{" "}
              <Link to="/login" className="text-slate-900 font-semibold">
                Sign in
              </Link>
            </Typography>
          </Stack>
        </Paper>
      </div>
    </div>
  );
};
