import { StrictMode, Suspense, lazy, ComponentType, ReactNode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import "@fontsource-variable/nunito";
import "@fontsource-variable/bricolage-grotesque/opsz.css";
import "./base.css";
import { GlobalContextProviders } from "./components/_globalContextProviders";
import { ReleaseShell } from "./components/ReleaseShell";
import { Capacitor } from "@capacitor/core";
import { registerSW } from "virtual:pwa-register";

// The Android app already ships every file inside the APK, so offline caching is only needed on the web.
if (!Capacitor.isNativePlatform()) registerSW({ immediate: true });

// Every page used Floot's ReleaseShell layout; routes mirror the Floot file names.
const pages: Record<string, () => Promise<{ default: ComponentType }>> = {
  "/": () => import("./pages/_index"),
  "/episode-2": () => import("./pages/episode-2"),
  "/episode-3": () => import("./pages/episode-3"),
  "/episode-4": () => import("./pages/episode-4"),
  "/episode-5": () => import("./pages/episode-5"),
  "/final-challenge": () => import("./pages/final-challenge"),
  "/activity-pack": () => import("./pages/activity-pack"),
  "/about": () => import("./pages/about"),
  "/help": () => import("./pages/help"),
  "/science-sources": () => import("./pages/science-sources"),
  "/privacy": () => import("./pages/privacy"),
  "/pilot-feedback": () => import("./pages/pilot-feedback"),
};

const Loading = () => (
  <div role="status" style={{ minHeight: "100vh", display: "grid", placeItems: "center", fontFamily: "Nunito, system-ui, sans-serif", color: "#4e388e" }}>
    🚀 Loading adventure…
  </div>
);

const withShell = (load: () => Promise<{ default: ComponentType }>): ReactNode => {
  const Page = lazy(load);
  return (
    <ReleaseShell>
      <Suspense fallback={<Loading />}>
        <Page />
      </Suspense>
    </ReleaseShell>
  );
};

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <BrowserRouter>
      <GlobalContextProviders>
        <Routes>
          {Object.entries(pages).map(([path, load]) => (
            <Route key={path} path={path} element={withShell(load)} />
          ))}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </GlobalContextProviders>
    </BrowserRouter>
  </StrictMode>
);
