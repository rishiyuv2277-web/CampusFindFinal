import { lazy, Suspense } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import { AppProvider } from "@/context/AppContext";
import { GamingBackground } from "@/components/ui/GamingBackground";
import { Navbar } from "@/components/ui/Navbar";
import { Footer } from "@/components/ui/Footer";
import { ToastContainer } from "@/components/ui/ToastContainer";
import { RequireAuth } from "@/components/RequireAuth";
import { ItemCardSkeleton } from "@/components/ui/Skeletons";

const LandingPage = lazy(() => import("@/pages/LandingPage"));
const BrowsePage = lazy(() => import("@/pages/BrowsePage"));
const AuthPage = lazy(() => import("@/pages/AuthPage"));
const ReportItemPage = lazy(() => import("@/pages/ReportItemPage"));
const ItemDetailPage = lazy(() => import("@/pages/ItemDetailPage"));
const DashboardPage = lazy(() => import("@/pages/DashboardPage"));
const NotFoundPage = lazy(() => import("@/pages/NotFoundPage"));

function PageFallback() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="h-8 w-56 animate-pulse rounded-lg bg-slate-800" />
      <div className="mt-3 h-4 w-80 animate-pulse rounded-lg bg-slate-800/80" />
      <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <ItemCardSkeleton key={i} />
        ))}
      </div>
    </div>
  );
}

function AnimatedRoutes() {
  const location = useLocation();

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={location.pathname}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -6 }}
        transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
        className="flex-1"
      >
        <Suspense fallback={<PageFallback />}>
          <Routes location={location}>
            <Route path="/" element={<LandingPage />} />
            <Route path="/browse" element={<BrowsePage />} />
            <Route path="/items/:id" element={<ItemDetailPage />} />
            <Route path="/login" element={<AuthPage initialMode="login" />} />
            <Route path="/signup" element={<AuthPage initialMode="signup" />} />
            <Route
              path="/report"
              element={
                <RequireAuth>
                  <ReportItemPage />
                </RequireAuth>
              }
            />
            <Route
              path="/report/edit/:id"
              element={
                <RequireAuth>
                  <ReportItemPage />
                </RequireAuth>
              }
            />
            <Route
              path="/dashboard"
              element={
                <RequireAuth>
                  <DashboardPage />
                </RequireAuth>
              }
            />
            <Route path="/home" element={<Navigate to="/" replace />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </Suspense>
      </motion.div>
    </AnimatePresence>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <AppProvider>
        <div className="relative flex min-h-screen flex-col">
          <GamingBackground />
          <Navbar />
          <main className="flex flex-1 flex-col">
            <AnimatedRoutes />
          </main>
          <Footer />
          <ToastContainer />
        </div>
      </AppProvider>
    </MotionConfig>
  );
}
