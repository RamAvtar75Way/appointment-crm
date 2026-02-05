import { Button } from "@mui/material";
import GoogleIcon from "@mui/icons-material/Google";
import { API_BASE_URL } from "../../api/config";

export const GoogleLoginButton = () => {
  const handleClick = () => {
    window.location.assign(`${API_BASE_URL}/auth/google/start`);
  };

  return (
    <Button
      type="button"
      variant="outlined"
      fullWidth
      startIcon={<GoogleIcon />}
      className="normal-case"
      onClick={handleClick}
    >
      Continue with Google
    </Button>
  );
};
