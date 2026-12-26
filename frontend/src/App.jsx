import { lazy, Suspense, useEffect } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import Footer from "./components/Footer.jsx";
import AmbientBackdrop from "./components/AmbientBackdrop.jsx";
import Header from "./components/Header.jsx";
import InstallAppPrompt from "./components/InstallAppPrompt.jsx";
import MembershipBand from "./components/MembershipBand.jsx";
import NoticePopupModal from "./components/NoticePopupModal.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import RouteBoundary from "./components/RouteBoundary.jsx";
import ScrollCircuitSpine from "./components/ScrollCircuitSpine.jsx";
import { ThemeProvider } from "./context/ThemeContext.jsx";
import HomePage from "./pages/HomePage.jsx";
import { useGlobalTextAnimations } from "./utils/scrollMotion.js";
import "./App.css";

const HomeBackdrop = lazy(() => import("./components/HomeBackdrop.jsx"));
const IntroSplash = lazy(() => import("./components/IntroSplash.jsx"));
const AboutPage = lazy(() => import("./pages/AboutPage.jsx"));
const AchievementsPage = lazy(() => import("./pages/AchievementsPage.jsx"));
const AlumniPage = lazy(() => import("./pages/AlumniPage.jsx"));
const CertificateVerifyPage = lazy(() => import("./pages/CertificateVerifyPage.jsx"));
const CommitteePage = lazy(() => import("./pages/CommitteePage.jsx"));
const ContactPage = lazy(() => import("./pages/ContactPage.jsx"));
const DevelopersPage = lazy(() => import("./pages/DevelopersPage.jsx"));
const EventDetailPage = lazy(() => import("./pages/EventDetailPage.jsx"));
const EventsPage = lazy(() => import("./pages/EventsPage.jsx"));
const FestivalDetailPage = lazy(() => import("./pages/FestivalDetailPage.jsx"));
const GalleryPage = lazy(() => import("./pages/GalleryPage.jsx"));
const JoinTeamPage = lazy(() => import("./pages/JoinTeamPage.jsx"));
const LoginPage = lazy(() => import("./pages/LoginPage.jsx"));
const PrivacyPolicyPage = lazy(() => import("./pages/PrivacyPolicyPage.jsx"));
const RegisterPage = lazy(() => import("./pages/RegisterPage.jsx"));
const SocietiesPage = lazy(() => import("./pages/SocietiesPage.jsx"));
const TermsOfServicePage = lazy(() => import("./pages/TermsOfServicePage.jsx"));
const AdminPanelPage = lazy(() => import("./pages/AdminPanelPage.jsx"));
const EditorPanelPage = lazy(() => import("./pages/EditorPanelPage.jsx"));
const EventRegistrationPage = lazy(() => import("./pages/EventRegistrationPage.jsx"));
const ProfilePage = lazy(() => import("./pages/ProfilePage.jsx"));

function shouldLoadIntroSplash() {
  try {
    if (sessionStorage.getItem("ieee_vssut_intro_seen_v1") === "1") {
      return false;
    }
    if (
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
    ) {
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [pathname]);
  return null;
}

function RouteTransition({ children }) {
  const { pathname } = useLocation();
  useGlobalTextAnimations(pathname);
  return (
    <div className="route-transition">
      <div key={`view-${pathname}`} className="ieee-route-stage">
        {children}
      </div>
    </div>
  );
}

function App() {
  const showSplash = shouldLoadIntroSplash();
  const { pathname } = useLocation();

  return (
    <ThemeProvider>
      <div className="page">
        <a href="#main-content" className="skip-link">
          Skip to main content
        </a>
        <ScrollToTop />
        {showSplash && (
          <Suspense fallback={null}>
            <IntroSplash />
          </Suspense>
        )}
        <NoticePopupModal />
        <AmbientBackdrop />
        {pathname === "/" && (
          <Suspense fallback={null}>
            <HomeBackdrop />
          </Suspense>
        )}
        <ScrollCircuitSpine />
        <Header />
        <main id="main-content" tabIndex={-1}>
          <RouteBoundary resetKey={pathname}>
            <RouteTransition>
              <Suspense
                fallback={
                  <div
                    className="container"
                    style={{ padding: "4rem 0", textAlign: "center" }}
                  >
                    <p className="loading-text">Loading…</p>
                  </div>
                }
              >
                <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/ec-members" element={<CommitteePage />} />
              <Route path="/events" element={<EventsPage />} />
              <Route path="/events/:id" element={<EventDetailPage />} />
              <Route path="/festivals" element={<Navigate to="/events?status=festivals" replace />} />
              <Route path="/festivals/:id" element={<FestivalDetailPage />} />
              <Route
                path="/events/:id/register"
                element={
                  <ProtectedRoute>
                    <EventRegistrationPage />
                  </ProtectedRoute>
                }
              />
              <Route path="/societies" element={<SocietiesPage />} />
              <Route path="/gallery" element={<GalleryPage />} />
              <Route path="/achievements" element={<AchievementsPage />} />
              <Route path="/achievements/:id" element={<AchievementsPage />} />
              <Route path="/alumni" element={<AlumniPage />} />
              <Route path="/certificate" element={<CertificateVerifyPage />} />
              <Route
                path="/certificate/:certificateId"
                element={<CertificateVerifyPage />}
              />
              <Route path="/join-team" element={<JoinTeamPage />} />
              <Route path="/developers" element={<DevelopersPage />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
              <Route path="/terms-of-service" element={<TermsOfServicePage />} />

              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route
                path="/profile"
                element={
                  <ProtectedRoute>
                    <ProfilePage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/editor"
                element={
                  <ProtectedRoute requireEditor>
                    <EditorPanelPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin"
                element={
                  <ProtectedRoute requireAdmin>
                    <AdminPanelPage />
                  </ProtectedRoute>
                }
              />

              <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
              </Suspense>
            </RouteTransition>
          </RouteBoundary>
          <MembershipBand />
        </main>
        <Footer />
        <InstallAppPrompt />
      </div>
    </ThemeProvider>
  );
}

export default App;
