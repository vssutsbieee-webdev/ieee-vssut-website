import { useEffect } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import Footer from "./components/Footer.jsx";
import Header from "./components/Header.jsx";
import MembershipBand from "./components/MembershipBand.jsx";
import AboutPage from "./pages/AboutPage.jsx";
import CommitteePage from "./pages/CommitteePage.jsx";
import ContactPage from "./pages/ContactPage.jsx";
import EventDetailPage from "./pages/EventDetailPage.jsx";
import EventsPage from "./pages/EventsPage.jsx";
import HomePage from "./pages/HomePage.jsx";
import SocietiesPage from "./pages/SocietiesPage.jsx";
import "./App.css";

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

function App() {
  return (
    <div className="page">
      <ScrollToTop />
      <Header />
      <main>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/ec-members" element={<CommitteePage />} />
          <Route path="/events" element={<EventsPage />} />
          <Route path="/events/:id" element={<EventDetailPage />} />
          <Route path="/societies" element={<SocietiesPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        <MembershipBand />
      </main>
      <Footer />
    </div>
  );
}

export default App;
