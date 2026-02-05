import { useEffect, useMemo, useState } from "react";
import { Alert, Button, Chip, Paper, Stack, TextField, Typography } from "@mui/material";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useRequestOtpMutation, useVerifyOtpMutation } from "../../api/authApi";
import { getApiErrorMessage, isBaseQueryError } from "../../utils/apiErrors";

const maskEmail = (email: string): string => {
  const [user, domain] = email.split("@");
  if (!user || !domain) {
    return email;
  }
  const maskedUser = `${user.charAt(0)}${"*".repeat(Math.max(0, user.length - 2))}${user.charAt(
    user.length - 1
  )}`;
  return `${maskedUser}@${domain}`;
};

export const OtpVerifyPage = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const email = searchParams.get("email") ?? "";
  const [code, setCode] = useState("");
  const [cooldown, setCooldown] = useState(60);

  const [requestOtp, { isLoading: isRequesting, error: requestError }] = useRequestOtpMutation();
  const [verifyOtp, { isLoading: isVerifying, error: verifyError }] = useVerifyOtpMutation();

  useEffect(() => {
    if (!email) {
      return;
    }
    setCooldown(60);
  }, [email]);

  useEffect(() => {
    if (cooldown <= 0) {
      return;
    }
    const timer = window.setInterval(() => {
      setCooldown((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [cooldown]);

  const errorMessage = useMemo(() => {
    const requestMsg = isBaseQueryError(requestError) ? getApiErrorMessage(requestError) : null;
    const verifyMsg = isBaseQueryError(verifyError) ? getApiErrorMessage(verifyError) : null;
    return verifyMsg ?? requestMsg;
  }, [requestError, verifyError]);

  const handleVerify = async () => {
    if (!email) {
      return;
    }
    await verifyOtp({ email, code }).unwrap();
    navigate("/login?verified=1", { replace: true });
  };

  const handleResend = async () => {
    if (!email) {
      return;
    }
    await requestOtp({ email }).unwrap();
    setCooldown(60);
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6 md:p-10">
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
            <Chip label="Verify email" color="secondary" size="small" />
            <Typography variant="h4" className="font-semibold">
              Enter your code
            </Typography>
            <Typography className="text-slate-600">
              We sent a 6-digit code to {email ? maskEmail(email) : "your email"}.
            </Typography>
          </div>

          {!email ? (
            <Alert severity="warning">Missing email. Please return to signup.</Alert>
          ) : null}

          {errorMessage ? <Alert severity="error">{errorMessage}</Alert> : null}

          <Stack spacing={2}>
            <TextField
              label="Verification code"
              value={code}
              onChange={(event) => setCode(event.target.value.replace(/\D/g, "").slice(0, 6))}
              inputProps={{ inputMode: "numeric", maxLength: 6 }}
              fullWidth
              placeholder="123456"
              sx={{ "& input": { letterSpacing: "0.35em", textAlign: "center" } }}
            />
            <Button
              variant="contained"
              onClick={handleVerify}
              disabled={!email || code.length !== 6 || isVerifying}
            >
              Verify email
            </Button>
            <Button
              variant="text"
              onClick={handleResend}
              disabled={!email || cooldown > 0 || isRequesting}
            >
              {cooldown > 0 ? `Resend in ${cooldown}s` : "Resend code"}
            </Button>
          </Stack>

          <Typography className="text-sm text-slate-600">
            Need to change your email?{" "}
            <Link to="/signup" className="text-slate-900 font-semibold">
              Update email
            </Link>
          </Typography>
        </Stack>
      </Paper>
    </div>
  );
};
