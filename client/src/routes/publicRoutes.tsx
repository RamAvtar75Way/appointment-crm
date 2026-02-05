import type { RouteObject } from "react-router-dom";
import { lazy, Suspense } from "react";
import { AuthErrorBoundary } from "../components/auth/AuthErrorBoundary";
import { LoadingFallback } from "../components/common/LoadingFallback";

const LoginPage = lazy(() => import("../pages/auth/LoginPage").then(module => ({ default: module.LoginPage })));
const SignupPage = lazy(() => import("../pages/auth/SignupPage").then(module => ({ default: module.SignupPage })));
const OtpVerifyPage = lazy(() => import("../pages/auth/OtpVerifyPage").then(module => ({ default: module.OtpVerifyPage })));

export const publicRoutes: RouteObject[] = [
  {
    element: <AuthErrorBoundary />,
    children: [
      {
        path: "/login",
        element: (
          <Suspense fallback={<LoadingFallback />}>
            <LoginPage />
          </Suspense>
        )
      },
      {
        path: "/signup",
        element: (
          <Suspense fallback={<LoadingFallback />}>
            <SignupPage />
          </Suspense>
        )
      },
      {
        path: "/verify-otp",
        element: (
          <Suspense fallback={<LoadingFallback />}>
            <OtpVerifyPage />
          </Suspense>
        )
      }
    ]
  }
];
