import type { RouteObject } from "react-router-dom";
import { lazy, Suspense } from "react";
import { ProtectedRoute } from "../components/auth/ProtectedRoute";
import { ALL_ROLES, MANAGER_ROLES } from "../constants/roles";
import type { UserRole } from "shared-types";
import { LoadingFallback } from "../components/common/LoadingFallback";

const AnalyticsDashboardPage = lazy(() => import("../pages/analytics/AnalyticsDashboardPage").then(m => ({ default: m.AnalyticsDashboardPage })));
const AppointmentCalendarPage = lazy(() => import("../pages/appointments/AppointmentCalendarPage").then(m => ({ default: m.AppointmentCalendarPage })));
const AppointmentFormPage = lazy(() => import("../pages/appointments/AppointmentFormPage").then(m => ({ default: m.AppointmentFormPage })));
const AppointmentListPage = lazy(() => import("../pages/appointments/AppointmentListPage").then(m => ({ default: m.AppointmentListPage })));
const CustomerDetailPage = lazy(() => import("../pages/customers/CustomerDetailPage").then(m => ({ default: m.CustomerDetailPage })));
const CustomerFormPage = lazy(() => import("../pages/customers/CustomerFormPage").then(m => ({ default: m.CustomerFormPage })));
const CustomersListPage = lazy(() => import("../pages/customers/CustomersListPage").then(m => ({ default: m.CustomersListPage })));
const FollowupsDashboardPage = lazy(() => import("../pages/followups/FollowupsDashboardPage").then(m => ({ default: m.FollowupsDashboardPage })));
const ProtectedHome = lazy(() => import("../pages/home/ProtectedHome").then(m => ({ default: m.ProtectedHome })));
const ReminderTemplateFormPage = lazy(() => import("../pages/reminders/ReminderTemplateFormPage").then(m => ({ default: m.ReminderTemplateFormPage })));
const ReminderTemplatesPage = lazy(() => import("../pages/reminders/ReminderTemplatesPage").then(m => ({ default: m.ReminderTemplatesPage })));
const StaffDetailPage = lazy(() => import("../pages/staff/StaffDetailPage").then(m => ({ default: m.StaffDetailPage })));
const StaffFormPage = lazy(() => import("../pages/staff/StaffFormPage").then(m => ({ default: m.StaffFormPage })));
const StaffListPage = lazy(() => import("../pages/staff/StaffListPage").then(m => ({ default: m.StaffListPage })));
const WaitlistPage = lazy(() => import("../pages/waitlist/WaitlistPage").then(m => ({ default: m.WaitlistPage })));

type ProtectedRouteConfig = RouteObject & { roles?: UserRole[] };

const protectedRouteConfigs: ProtectedRouteConfig[] = [
  { path: "/app", element: <ProtectedHome />, roles: ALL_ROLES },
  { path: "/customers", element: <CustomersListPage />, roles: ALL_ROLES },
  { path: "/customers/new", element: <CustomerFormPage />, roles: ALL_ROLES },
  { path: "/customers/:id", element: <CustomerDetailPage />, roles: ALL_ROLES },
  { path: "/customers/:id/edit", element: <CustomerFormPage />, roles: ALL_ROLES },
  { path: "/staff", element: <StaffListPage />, roles: MANAGER_ROLES },
  { path: "/staff/new", element: <StaffFormPage />, roles: MANAGER_ROLES },
  { path: "/staff/:id", element: <StaffDetailPage />, roles: MANAGER_ROLES },
  { path: "/staff/:id/edit", element: <StaffFormPage />, roles: MANAGER_ROLES },
  { path: "/appointments", element: <AppointmentListPage />, roles: ALL_ROLES },
  { path: "/appointments/calendar", element: <AppointmentCalendarPage />, roles: ALL_ROLES },
  { path: "/appointments/new", element: <AppointmentFormPage />, roles: ALL_ROLES },
  { path: "/appointments/:id/edit", element: <AppointmentFormPage />, roles: ALL_ROLES },
  { path: "/reminders/templates", element: <ReminderTemplatesPage />, roles: MANAGER_ROLES },
  { path: "/reminders/templates/new", element: <ReminderTemplateFormPage />, roles: MANAGER_ROLES },
  { path: "/reminders/templates/:id/edit", element: <ReminderTemplateFormPage />, roles: MANAGER_ROLES },
  { path: "/waitlist", element: <WaitlistPage />, roles: ALL_ROLES },
  { path: "/followups", element: <FollowupsDashboardPage />, roles: ALL_ROLES },
  { path: "/analytics", element: <AnalyticsDashboardPage />, roles: MANAGER_ROLES }
];

const wrapProtected = (route: ProtectedRouteConfig): RouteObject => {
  const { roles, element, ...rest } = route;
  return {
    ...rest,
    element: (
      <ProtectedRoute allowedRoles={roles}>
        <Suspense fallback={<LoadingFallback />}>
          {element}
        </Suspense>
      </ProtectedRoute>
    )
  };
};

export const protectedRoutes = protectedRouteConfigs.map(wrapProtected);
