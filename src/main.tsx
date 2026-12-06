import React, { Suspense, lazy } from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter, Routes, Route } from "react-router-dom";

import "@fontsource/inter/400.css";
import "@fontsource/inter/500.css";
import "@fontsource/inter/600.css";
import "@fontsource/inter-tight/500.css";
import "@fontsource/inter-tight/600.css";
import "./index.css";

import { Layout } from "./components/Layout";
import { Home } from "./pages/Home";

// Home stays eager — it is the LCP route. Everything else loads on navigation.
const Services = lazy(() => import("./pages/Services").then((m) => ({ default: m.Services })));
const Work = lazy(() => import("./pages/Work").then((m) => ({ default: m.Work })));
const Careers = lazy(() => import("./pages/Careers").then((m) => ({ default: m.Careers })));
const CareerDetail = lazy(() => import("./pages/CareerDetail").then((m) => ({ default: m.CareerDetail })));
const About = lazy(() => import("./pages/About").then((m) => ({ default: m.About })));
const Contact = lazy(() => import("./pages/Contact").then((m) => ({ default: m.Contact })));
const Privacy = lazy(() => import("./pages/Privacy").then((m) => ({ default: m.Privacy })));
const Admin = lazy(() => import("./pages/Admin").then((m) => ({ default: m.Admin })));

function RouteFallback() {
  return (
    <div className="flex min-h-screen items-center justify-center" role="status" aria-label="Loading page">
      <div className="glass flex h-16 w-16 items-center justify-center rounded-full">
        <span className="h-6 w-6 animate-spin rounded-full border-2 border-lilac/25 border-t-lilac" />
      </div>
    </div>
  );
}

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <BrowserRouter basename={import.meta.env.BASE_URL.replace(/\/$/, "") || "/"}>
      <Routes>
        <Route
          path="/admin"
          element={
            <Suspense fallback={<RouteFallback />}>
              <Admin />
            </Suspense>
          }
        />
        <Route
          path="*"
          element={
            <Layout>
              <Suspense fallback={<RouteFallback />}>
                <Routes>
                  <Route path="/" element={<Home />} />
                  <Route path="/services" element={<Services />} />
                  <Route path="/work" element={<Work />} />
                  <Route path="/careers" element={<Careers />} />
                  <Route path="/careers/:slug" element={<CareerDetail />} />
                  <Route path="/about" element={<About />} />
                  <Route path="/contact" element={<Contact />} />
                  <Route path="/privacy" element={<Privacy />} />
                </Routes>
              </Suspense>
            </Layout>
          }
        />
      </Routes>
    </BrowserRouter>
  </React.StrictMode>,
);