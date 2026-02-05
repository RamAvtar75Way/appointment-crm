
// Fix: Import from @mui/material, not react-redux
import { CircularProgress as MuiCircularProgress, Box as MuiBox } from "@mui/material";

export const LoadingFallback = () => {
    return (
        <MuiBox
            sx={{
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                height: '100vh',
                width: '100%'
            }}
        >
            <MuiCircularProgress />
        </MuiBox>
    );
};
