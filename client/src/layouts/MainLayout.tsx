import { useMemo, useState, type ReactNode } from "react";
import {
  AppBar,
  Badge,
  Box,
  Button,
  Chip,
  Divider,
  Drawer,
  IconButton,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Toolbar,
  Typography,
  useMediaQuery
} from "@mui/material";
import {
  AccessTimeRounded,
  CalendarMonthRounded,
  HomeRounded,
  InsightsRounded,
  LogoutRounded,
  MenuRounded,
  NotificationsNoneRounded,
  PeopleAltRounded,
  TaskAltRounded,
  EventRounded,
  GroupRounded
} from "@mui/icons-material";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useTheme } from "@mui/material/styles";
import { useLogoutMutation } from "../api/authApi";
import { useAppDispatch, useAppSelector } from "../store/hooks";
import { clearAccessToken } from "../store/authSlice";
import type { RootState } from "../store";
import { ALL_ROLES, MANAGER_ROLES, ROLE_LABELS } from "../constants/roles";
import type { UserRole } from "shared-types";

type NavItem = {
  label: string;
  to: string;
  icon: ReactNode;
  match: (path: string) => boolean;
  roles?: UserRole[];
};

const drawerWidth = 264;

const navItems: NavItem[] = [
  { label: "Overview", to: "/app", icon: <HomeRounded />, match: (path) => path === "/app", roles: ALL_ROLES },
  {
    label: "Appointments",
    to: "/appointments",
    icon: <EventRounded />,
    match: (path) => path.startsWith("/appointments") && !path.startsWith("/appointments/calendar"),
    roles: ALL_ROLES
  },
  {
    label: "Calendar",
    to: "/appointments/calendar",
    icon: <CalendarMonthRounded />,
    match: (path) => path.startsWith("/appointments/calendar"),
    roles: ALL_ROLES
  },
  {
    label: "Customers",
    to: "/customers",
    icon: <PeopleAltRounded />,
    match: (path) => path.startsWith("/customers"),
    roles: ALL_ROLES
  },
  {
    label: "Staff",
    to: "/staff",
    icon: <GroupRounded />,
    match: (path) => path.startsWith("/staff"),
    roles: MANAGER_ROLES
  },
  {
    label: "Reminders",
    to: "/reminders/templates",
    icon: <NotificationsNoneRounded />,
    match: (path) => path.startsWith("/reminders"),
    roles: MANAGER_ROLES
  },
  {
    label: "Waitlist",
    to: "/waitlist",
    icon: <AccessTimeRounded />,
    match: (path) => path.startsWith("/waitlist"),
    roles: ALL_ROLES
  },
  {
    label: "Follow-ups",
    to: "/followups",
    icon: <TaskAltRounded />,
    match: (path) => path.startsWith("/followups"),
    roles: ALL_ROLES
  },
  {
    label: "Analytics",
    to: "/analytics",
    icon: <InsightsRounded />,
    match: (path) => path.startsWith("/analytics"),
    roles: MANAGER_ROLES
  }
];

type MainLayoutProps = {
  children: ReactNode;
};

export const MainLayout = ({ children }: MainLayoutProps) => {
  const theme = useTheme();
  const isDesktop = useMediaQuery(theme.breakpoints.up("md"));
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const role = useAppSelector((state: RootState) => state.auth.role);
  const [logout, { isLoading }] = useLogoutMutation();

  const activeLabel = useMemo(() => {
    const found = navItems.find((item) => item.match(location.pathname));
    return found?.label ?? "Workspace";
  }, [location.pathname]);

  const handleLogout = async () => {
    await logout().unwrap();
    dispatch(clearAccessToken());
    navigate("/login", { replace: true });
  };

  const visibleItems = navItems.filter((item) => !item.roles || (role ? item.roles.includes(role) : false));

  const drawerContent = (
    <div className="h-full flex flex-col">
      <div className="px-5 pt-6 pb-4 space-y-3">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-2xl bg-emerald-600 text-white flex items-center justify-center font-semibold">
            AC
          </div>
          <div>
            <Typography variant="subtitle1" className="font-semibold">
              Appointment CRM
            </Typography>
            <Typography className="text-xs text-slate-500">Studio workspace</Typography>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <Chip label="Live operations" size="small" color="success" />
          {role ? <Chip label={ROLE_LABELS[role]} size="small" variant="outlined" /> : null}
        </div>
      </div>
      <Divider />
      <List className="flex-1 px-2 py-3">
        {visibleItems.map((item) => {
          const selected = item.match(location.pathname);
          return (
            <ListItemButton
              key={item.to}
              component={Link}
              to={item.to}
              selected={selected}
              className="rounded-2xl mb-1"
              onClick={() => setMobileOpen(false)}
            >
              <ListItemIcon>{item.icon}</ListItemIcon>
              <ListItemText primary={item.label} />
            </ListItemButton>
          );
        })}
      </List>
      <Divider />
      <div className="p-4 space-y-3">
        <Typography className="text-xs uppercase tracking-[0.2em] text-slate-500">Quick actions</Typography>
        <Button variant="contained" fullWidth component={Link} to="/appointments/new" className="mb-2">
          New appointment
        </Button>
        <Button variant="outlined" fullWidth component={Link} to="/customers/new">
          New customer
        </Button>
      </div>
    </div>
  );

  return (
    <Box sx={{ display: "flex", minHeight: "100vh" }}>
      <AppBar
        position="fixed"
        color="transparent"
        elevation={0}
        sx={{
          width: { md: `calc(100% - ${drawerWidth}px)` },
          ml: { md: `${drawerWidth}px` },
          backdropFilter: "blur(16px)",
          backgroundColor: "rgba(255, 255, 255, 0.75)",
          borderBottom: "1px solid rgba(148, 163, 184, 0.3)"
        }}
      >
        <Toolbar sx={{ gap: 2 }}>
          {!isDesktop ? (
            <IconButton onClick={() => setMobileOpen(true)} edge="start" color="inherit">
              <MenuRounded />
            </IconButton>
          ) : null}
          <div className="flex flex-1 items-center gap-3">
            <Typography variant="h6" className="font-semibold">
              {activeLabel}
            </Typography>
            <Badge variant="dot" color="success">
              <Typography className="text-xs text-slate-500">Operations synced</Typography>
            </Badge>
          </div>
          <Button
            variant="outlined"
            size="small"
            startIcon={<LogoutRounded />}
            onClick={handleLogout}
            disabled={isLoading}
          >
            Sign out
          </Button>
        </Toolbar>
      </AppBar>

      <Box
        component="nav"
        sx={{ width: { md: drawerWidth }, flexShrink: { md: 0 } }}
        aria-label="primary navigation"
      >
        <Drawer
          variant="temporary"
          open={mobileOpen}
          onClose={() => setMobileOpen(false)}
          ModalProps={{ keepMounted: true }}
          sx={{
            display: { xs: "block", md: "none" },
            "& .MuiDrawer-paper": {
              width: drawerWidth,
              background: "var(--app-panel)",
              borderRight: "1px solid var(--app-border)"
            }
          }}
        >
          {drawerContent}
        </Drawer>
        <Drawer
          variant="permanent"
          sx={{
            display: { xs: "none", md: "block" },
            "& .MuiDrawer-paper": {
              width: drawerWidth,
              background: "var(--app-panel)",
              borderRight: "1px solid var(--app-border)"
            }
          }}
          open
        >
          {drawerContent}
        </Drawer>
      </Box>

      <Box
        component="main"
        sx={{
          flexGrow: 1,
          px: { xs: 2, sm: 3, lg: 5 },
          py: { xs: 3, sm: 4 }
        }}
      >
        <Toolbar />
        <div className="space-y-6 page-motion">{children}</div>
      </Box>
    </Box>
  );
};
