import { useEffect } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import Footer from "./components/Footer.jsx";
import Header from "./components/Header.jsx";
import InstallAppPrompt from "./components/InstallAppPrompt.jsx";
import IntroSplash from "./components/IntroSplash.jsx";
import MembershipBand from "./components/MembershipBand.jsx";
import NoticePopupModal from "./components/NoticePopupModal.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import { ThemeProvider } from "./context/ThemeContext.jsx";
import AboutPage from "./pages/AboutPage.jsx";
import AchievementsPage from "./pages/AchievementsPage.jsx";
import CertificateVerifyPage from "./pages/CertificateVerifyPage.jsx";
import JoinTeamPage from "./pages/JoinTeamPage.jsx";
import AdminPanelPage from "./pages/AdminPanelPage.jsx";
import CommitteePage from "./pages/CommitteePage.jsx";
import ContactPage from "./pages/ContactPage.jsx";
import EditorPanelPage from "./pages/EditorPanelPage.jsx";
import EventDetailPage from "./pages/EventDetailPage.jsx";
import EventRegistrationPage from "./pages/EventRegistrationPage.jsx";
import EventsPage from "./pages/EventsPage.jsx";
import GalleryPage from "./pages/GalleryPage.jsx";
import HomePage from "./pages/HomePage.jsx";
import LoginPage from "./pages/LoginPage.jsx";
import PrivacyPolicyPage from "./pages/PrivacyPolicyPage.jsx";
import ProfilePage from "./pages/ProfilePage.jsx";
import RegisterPage from "./pages/RegisterPage.jsx";
import SocietiesPage from "./pages/SocietiesPage.jsx";
import TermsOfServicePage from "./pages/TermsOfServicePage.jsx";
import "./App.css";

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [pathname]);
  return null;
}

function App() {
  return (
    <ThemeProvider>
      <div className="page">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>
      <ScrollToTop />
      <IntroSplash />
      <NoticePopupModal />
      <Header />
      <main id="main-content" tabIndex={-1}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/ec-members" element={<CommitteePage />} />
          <Route path="/events" element={<EventsPage />} />
          <Route path="/events/:id" element={<EventDetailPage />} />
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
          <Route path="/certificate" element={<CertificateVerifyPage />} />
          <Route
            path="/certificate/:certificateId"
            element={<CertificateVerifyPage />}
          />
          <Route path="/join-team" element={<JoinTeamPage />} />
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
        <MembershipBand />
      </main>
      <Footer />
      <InstallAppPrompt />
      </div>
    </ThemeProvider>
  );
}

export default App;
