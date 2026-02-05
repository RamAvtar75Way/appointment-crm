import type { RouteObject } from "react-router-dom";
import { Navigate } from "react-router-dom";
import { protectedRoutes } from "./protectedRoutes";
import { publicRoutes } from "./publicRoutes";

const commonRoutes: RouteObject[] = [
  {
    path: "/",
    element: <Navigate to="/login" replace />
  }
];

export const appRoutes: RouteObject[] = [
  ...publicRoutes,
  ...protectedRoutes,
  ...commonRoutes
];
