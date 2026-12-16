import { useEffect, useState, lazy, Suspense } from "react";
import { firstPass } from "@/lib/hydration";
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
import { AnimatePresence, LazyMotion, domAnimation } from "framer-motion";

/* Code-split routes. Loaders are kept in one table so main.tsx can load the current route's
   chunk before hydrating the pre-rendered HTML (see preloadRoute). */
type PageComponent = React.ComponentType<Record<string, unknown>>;
type Loader = () => Promise<{ default: PageComponent }>;
const legal = () => import("./pages/LegalPage");
const loaders = {
  "/": () => import("./pages/HomePage"),
  "/gateway": () => import("./pages/GatewayPage"),
  "/cohorts": () => import("./pages/CohortsPage"),
  "/vendors": () => import("./pages/VendorsPage"),
  "/network": () => import("./pages/NetworkPage"),
  "/solutions": () => import("./pages/SolutionsPage"),
  "/games": () => import("./pages/GamesPage"),
  "/about": () => import("./pages/AboutPage"),
  "/portfolio": () => import("./pages/PortfolioPage"),
  "/terms": legal,
  "/privacy": legal,
  "/insights": () => import("./pages/InsightsPage"),
  "/events": () => import("./pages/EventsPage"),
  "/apply": () => import("./pages/ApplyPage"),
} satisfies Record<string, Loader>;

// Modules that are already loaded render synchronously. React.lazy always suspends once, even for a
// cached module, and a suspended boundary cannot be hydrated in the same pass as the pre-rendered HTML.
const loaded = new Map<Loader, PageComponent>();
const remember = (load: Loader) => load().then((m) => { loaded.set(load, m.default); });

/** Load the page code for `pathname` (no trailing slash). Resolves when it is ready; used before hydrating. */
export const preloadRoute = (pathname: string): Promise<unknown> => {
  const load = (loaders as Record<string, Loader>)[pathname];
  return load ? remember(load) : Promise.resolve();
};

// During the build-time pre-render (Vite SSR) every page is loaded up front: renderToString cannot wait for lazy.
const ssrReady: Promise<unknown>[] = [];
/** Resolves when every page module is loaded. Only used by entry-server.tsx. */
export const pagesReady = () => Promise.all(ssrReady);
const page = (load: Loader) => {
  if (import.meta.env.SSR) ssrReady.push(remember(load));
  const Lazy = lazy(load);
  const Page: PageComponent = (props) => {
    const Ready = loaded.get(load);
    return Ready ? <Ready {...props} /> : import.meta.env.SSR ? null : <Lazy {...props} />;
  };
  return Page;
};

const HomePage = page(loaders["/"]);
const GatewayPage = page(loaders["/gateway"]);
const CohortsPage = page(loaders["/cohorts"]);
const VendorsPage = page(loaders["/vendors"]);
const NetworkPage = page(loaders["/network"]);
const SolutionsPage = page(loaders["/solutions"]);
const GamesPage = page(loaders["/games"]);
const AboutPage = page(loaders["/about"]);
const PortfolioPage = page(loaders["/portfolio"]);
const LegalPage = page(loaders["/terms"]);
const InvestPage = page(() => import("./pages/InvestPage"));
const InsightsPage = page(loaders["/insights"]);
const InsightDetail = page(() => import("./pages/InsightsPage").then((m) => ({ default: m.InsightDetail })));
const EventsPage = page(loaders["/events"]);
const ApplyPage = page(loaders["/apply"]);
const LoginPage = page(() => import("./pages/LoginPage"));
const SignupPage = page(() => import("./pages/SignupPage"));
const ResetPasswordPage = page(() => import("./pages/ResetPasswordPage"));
const DashboardPage = page(() => import("./pages/DashboardPage"));
const NotFound = page(() => import("./pages/NotFound"));

// One retry: a real outage shows the error state in seconds, not after three retries.
const queryClient = new QueryClient({ defaultOptions: { queries: { retry: 1 } } });

// Each route gets its own error boundary, so one broken page does not blank the whole site.
// The page hydrated from pre-rendered HTML skips Suspense (its code is already loaded; see firstPass).
const LazyPage = ({ children }: { children: React.ReactNode }) => {
  const [hydrated] = useState(() => import.meta.env.SSR || firstPass.active);
  return (
    <ErrorBoundary>
      {hydrated ? (
        <PageTransition>{children}</PageTransition>
      ) : (
        <Suspense fallback={<PageLoadingSkeleton />}>
          <PageTransition>{children}</PageTransition>
        </Suspense>
      )}
    </ErrorBoundary>
  );
};

/** Ends the first hydration pass once the whole hydrated tree has committed. */
// useEffect on purpose: useLayoutEffect does nothing during the server render and only adds warnings.
// Clearing after the first client effect is enough: no user can navigate before effects have run.
const EndFirstPass = () => {
  useEffect(() => {
    firstPass.active = false;
  }, []);
  return null;
};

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
        <Route path="/reset-password" element={<LazyPage><ResetPasswordPage /></LazyPage>} />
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

/** Everything that wraps the router: error boundary, head manager, data, language, tooltips. */
export const AppProviders = ({
  children,
  helmetContext,
  client = queryClient,
}: {
  children: React.ReactNode;
  helmetContext?: object;
  client?: QueryClient;
}) => (
  <ErrorBoundary>
    <HelmetProvider context={helmetContext}>
      <QueryClientProvider client={client}>
        <I18nProvider>
          <TooltipProvider>
            <Toaster />
            <Sonner />
            {/* Light animation feature set (no layout animation): about 20 kB less JavaScript. Components use `m.*`. */}
            <LazyMotion features={domAnimation}>{children}</LazyMotion>
          </TooltipProvider>
        </I18nProvider>
      </QueryClientProvider>
    </HelmetProvider>
  </ErrorBoundary>
);

/** The app inside a router. Shared by the browser entry and the pre-render entry. */
export const AppBody = () => (
  <AuthProvider>
    <ScrollManager />
    <ScrollProgressBar />
    <OfflineIndicator />
    <Layout>
      <AnimatedRoutes />
    </Layout>
    <CookieBanner />
    <EndFirstPass />
  </AuthProvider>
);

const App = () => (
  <AppProviders>
    {/* No intro screen: it held the whole site back for 1.5 s on every first visit. */}
    <BrowserRouter>
      <AppBody />
    </BrowserRouter>
  </AppProviders>
);

export default App;
