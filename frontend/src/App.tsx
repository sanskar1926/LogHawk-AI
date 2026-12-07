import React, { Suspense } from "react";
import { createBrowserRouter, RouterProvider } from "react-router-dom";
import { AppLayout } from "./layout/AppLayout";
import { LoadingState } from "./components/shared/LoadingState";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "./query";

// Lazy load pages
const Dashboard = React.lazy(() => import("./pages/Dashboard"));
const Incidents = React.lazy(() => import("./pages/IncidentExplorer"));
const ThreatIntel = React.lazy(() => import("./pages/ThreatIntel"));
const MITRE = React.lazy(() => import("./pages/MITRE"));
const LiveMonitoring = React.lazy(() => import("./pages/LiveMonitoring"));
const Investigation = React.lazy(() => import("./pages/Investigation"));

const Notifications = React.lazy(() => import("./pages/Notifications"));
const AI = React.lazy(() => import("./pages/AI"));
const Settings = React.lazy(() => import("./pages/Settings"));

const router = createBrowserRouter([
  {
    path: "/",
    element: <AppLayout />,
    children: [
      {
        index: true,
        element: (
          <Suspense fallback={<LoadingState />}>
            <Dashboard />
          </Suspense>
        ),
      },
      {
        path: "incidents",
        element: (
          <Suspense fallback={<LoadingState />}>
            <Incidents />
          </Suspense>
        ),
      },
      {
        path: "threat-intel",
        element: (
          <Suspense fallback={<LoadingState />}>
            <ThreatIntel />
          </Suspense>
        ),
      },
      {
        path: "mitre",
        element: (
          <Suspense fallback={<LoadingState />}>
            <MITRE />
          </Suspense>
        ),
      },
      {
        path: "live",
        element: (
          <Suspense fallback={<LoadingState />}>
            <LiveMonitoring />
          </Suspense>
        ),
      },
      {
        path: "investigation",
        element: (
          <Suspense fallback={<LoadingState />}>
            <Investigation />
          </Suspense>
        ),
      },

      {
        path: "notifications",
        element: (
          <Suspense fallback={<LoadingState />}>
            <Notifications />
          </Suspense>
        ),
      },
      {
        path: "ai",
        element: (
          <Suspense fallback={<LoadingState />}>
            <AI />
          </Suspense>
        ),
      },
      {
        path: "settings",
        element: (
          <Suspense fallback={<LoadingState />}>
            <Settings />
          </Suspense>
        ),
      },
    ],
  },
]);

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  );
}
