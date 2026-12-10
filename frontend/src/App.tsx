import { useState, useCallback, useEffect, lazy, Suspense } from "react";
import { HelmetProvider } from "react-helmet-async";
import Layout from "@/components/Layout";
import PageTransition from "@/components/PageTransition";
import ProtectedRoute from "@/components/ProtectedRoute";
import ErrorBoundary from "@/components/ErrorBoundary";
import ScrollProgressBar from "@/components/ScrollProgressBar";
import CookieBanner from "@/components/CookieBanner";
import OfflineIndicator from "@/components/OfflineIndicator";
import PageLoadingSkeleton from "@/components/PageLoadingSkeleton";
import { AuthProvider } from "@/contexts/AuthContext";
import { I18nProvider } from "@/i18n";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Navigate, Routes, Route, useLocation } from "react-router-dom";
import { AnimatePresence } from "framer-motion";
import LoadingScreen from "@/components/LoadingScreen";

/* Code-split routes */
const HomePage = lazy(() => import("./pages/HomePage"));
const GatewayPage = lazy(() => import("./pages/GatewayPage"));
const CohortsPage = lazy(() => import("./pages/CohortsPage"));
const VendorsPage = lazy(() => import("./pages/VendorsPage"));
const NetworkPage = lazy(() => import("./pages/NetworkPage"));
const SolutionsPage = lazy(() => import("./pages/SolutionsPage"));
const GamesPage = lazy(() => import("./pages/GamesPage"));
const AboutPage = lazy(() => import("./pages/AboutPage"));
const PortfolioPage = lazy(() => import("./pages/PortfolioPage"));
const LegalPage = lazy(() => import("./pages/LegalPage"));
const InvestPage = lazy(() => import("./pages/InvestPage"));
const InsightsPage = lazy(() => import("./pages/InsightsPage"));
const InsightDetail = lazy(() => import("./pages/InsightsPage").then((m) => ({ default: m.InsightDetail })));
const EventsPage = lazy(() => import("./pages/EventsPage"));
const ApplyPage = lazy(() => import("./pages/ApplyPage"));
const LoginPage = lazy(() => import("./pages/LoginPage"));
const SignupPage = lazy(() => import("./pages/SignupPage"));
const DashboardPage = lazy(() => import("./pages/DashboardPage"));
const NotFound = lazy(() => import("./pages/NotFound"));

const queryClient = new QueryClient();

// Each route gets its own error boundary, so one broken page does not blank the whole site.
const LazyPage = ({ children }: { children: React.ReactNode }) => (
  <ErrorBoundary>
    <Suspense fallback={<PageLoadingSkeleton />}>
      <PageTransition>{children}</PageTransition>
    </Suspense>
  </ErrorBoundary>
);

/** Scroll to #anchor after navigation (e.g. /vendors#contact), otherwise to the top of the new page. */
const ScrollManager = () => {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (!hash) {
      window.scrollTo(0, 0);
      return;
    }
    // Lazy pages mount a moment after the route changes, so retry briefly until the anchor exists.
    let tries = 0;
    const timer = window.setInterval(() => {
      const el = document.getElementById(decodeURIComponent(hash.slice(1)));
      if (el || ++tries > 20) {
        window.clearInterval(timer);
        el?.scrollIntoView({ block: "start" });
      }
    }, 100);
    return () => window.clearInterval(timer);
  }, [pathname, hash]);
  return null;
};

export const AnimatedRoutes = () => {
  const location = useLocation();

  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route path="/" element={<LazyPage><HomePage /></LazyPage>} />
        <Route path="/gateway" element={<LazyPage><GatewayPage /></LazyPage>} />
        <Route path="/cohorts" element={<LazyPage><CohortsPage /></LazyPage>} />
        <Route path="/vendors" element={<LazyPage><VendorsPage /></LazyPage>} />
        <Route path="/network" element={<LazyPage><NetworkPage /></LazyPage>} />
        <Route path="/solutions" element={<LazyPage><SolutionsPage /></LazyPage>} />
        <Route path="/games" element={<LazyPage><GamesPage /></LazyPage>} />
        <Route path="/about" element={<LazyPage><AboutPage /></LazyPage>} />
        <Route path="/portfolio" element={<LazyPage><PortfolioPage /></LazyPage>} />
        {/* Old URLs keep working: they redirect to the new pages. */}
        <Route path="/ecosystem" element={<Navigate to="/network" replace />} />
        <Route path="/programs" element={<Navigate to="/cohorts" replace />} />
        <Route path="/terms" element={<LazyPage><LegalPage kind="terms" /></LazyPage>} />
        <Route path="/privacy" element={<LazyPage><LegalPage kind="privacy" /></LazyPage>} />
        <Route path="/invest" element={<LazyPage><InvestPage /></LazyPage>} />
        <Route path="/insights" element={<LazyPage><InsightsPage /></LazyPage>} />
        <Route path="/insights/:slug" element={<LazyPage><InsightDetail /></LazyPage>} />
        <Route path="/events" element={<LazyPage><EventsPage /></LazyPage>} />
        <Route path="/apply" element={<LazyPage><ApplyPage /></LazyPage>} />
        <Route path="/login" element={<LazyPage><LoginPage /></LazyPage>} />
        <Route path="/signup" element={<LazyPage><SignupPage /></LazyPage>} />
        <Route
          path="/dashboard/*"
          element={
            <LazyPage>
              <ProtectedRoute><DashboardPage /></ProtectedRoute>
            </LazyPage>
          }
        />
        <Route path="*" element={<LazyPage><NotFound /></LazyPage>} />
      </Routes>
    </AnimatePresence>
  );
};

const App = () => {
  // Show the intro once per browser session, never on in-session reloads or for reduced motion.
  const [loading, setLoading] = useState(() => {
    try {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
      if (sessionStorage.getItem("shv-intro-seen")) return false;
      sessionStorage.setItem("shv-intro-seen", "1");
    } catch {
      /* storage blocked: show the intro */
    }
    return true;
  });
  const handleLoadingComplete = useCallback(() => setLoading(false), []);

  return (
    <ErrorBoundary>
      <HelmetProvider>
        <QueryClientProvider client={queryClient}>
          <I18nProvider>
          <TooltipProvider>
            <Toaster />
            <Sonner />
            <AnimatePresence>
              {loading && <LoadingScreen onComplete={handleLoadingComplete} />}
            </AnimatePresence>
            {!loading && (
              <BrowserRouter>
                <AuthProvider>
                  <ScrollManager />
                  <ScrollProgressBar />
                  <OfflineIndicator />
                  <Layout>
                    <AnimatedRoutes />
                  </Layout>
                  <CookieBanner />
                </AuthProvider>
              </BrowserRouter>
            )}
          </TooltipProvider>
          </I18nProvider>
        </QueryClientProvider>
      </HelmetProvider>
    </ErrorBoundary>
  );
};

export default App;
