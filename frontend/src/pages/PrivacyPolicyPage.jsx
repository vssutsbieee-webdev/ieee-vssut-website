import { Link } from "react-router-dom";
import { ArrowRightIcon } from "../components/Icons.jsx";
import PageBanner from "../components/PageBanner.jsx";
import PageTicker from "../components/PageTicker.jsx";

const LAST_UPDATED = "December 23, 2026";

const SECTIONS = [
  { id: "overview", title: "1. Overview" },
  { id: "information-collected", title: "2. Information We Collect" },
  { id: "how-we-use", title: "3. How We Use Information" },
  { id: "cookies-sessions", title: "4. Cookies & Sessions" },
  { id: "third-party-services", title: "5. Third-Party Services" },
  { id: "sharing-security", title: "6. Data Sharing & Security" },
  { id: "retention-rights", title: "7. Data Retention & Your Rights" },
  { id: "changes", title: "8. Changes to This Policy" },
  { id: "contact", title: "9. Contact Us" },
];

export default function PrivacyPolicyPage() {
  return (
    <div className="events-page">
      <PageBanner
        eyebrow="LEGAL"
        title="Privacy Policy"
        description="How IEEE VSSUT Student Branch collects, uses, and protects information when you visit this website or sign in to a branch account."
        cardLabel="EFFECTIVE DATE"
        cardTitle={LAST_UPDATED}
        cardText="Applies to the official IEEE VSSUT Student Branch website and member portal."
      />

      <section className="section section--transparent">
        <div className="container legal-layout">
          <aside className="legal-toc" aria-label="On this page">
            <p className="legal-toc__heading">ON THIS PAGE</p>
            <ul className="legal-toc__list">
              {SECTIONS.map((sec) => (
                <li key={sec.id}>
                  <a href={`#${sec.id}`} className="legal-toc__link">
                    {sec.title}
                  </a>
                </li>
              ))}
            </ul>
            <div className="legal-toc__related">
              <p className="legal-toc__heading">RELATED</p>
              <Link to="/terms-of-service" className="text-link">
                Terms of Service
                <ArrowRightIcon size={14} />
              </Link>
            </div>
          </aside>

          <article className="legal-content">
            <p className="legal-meta">Last updated: {LAST_UPDATED}</p>

            <section id="overview" className="legal-section">
              <h2>1. Overview</h2>
              <p>
                IEEE VSSUT Student Branch (&ldquo;we,&rdquo; &ldquo;our,&rdquo;
                or &ldquo;the branch&rdquo;), operating at Veer Surendra Sai
                University of Technology (VSSUT), Burla, Sambalpur, Odisha,
                India, is committed to respecting your privacy. This Privacy
                Policy explains what information we collect through this
                website, why we collect it, and how you can manage your data.
              </p>
            </section>

            <section id="information-collected" className="legal-section">
              <h2>2. Information We Collect</h2>
              <p>
                You can browse all public pages of this website—including branch
                information, events, societies, executive committee details,
                achievements, and gallery items—without creating an account.
              </p>
              <p>
                If you choose to register or sign in, we may collect and store:
              </p>
              <ul>
                <li>
                  <strong>Account details:</strong> Your full name, email
                  address, and authentication provider (email/password or Google
                  Sign-In).
                </li>
                <li>
                  <strong>Google Sign-In data:</strong> When you sign in with
                  Google, we receive your Google account identifier, verified
                  email address, display name, and profile picture URL as
                  provided by Google OAuth. We do not receive your Google
                  password or access your Google Drive, Gmail, or contacts.
                </li>
                <li>
                  <strong>Optional profile information:</strong> Your IEEE
                  Member ID and a short bio, if you choose to add them on your
                  profile page.
                </li>
                <li>
                  <strong>Role &amp; editorial activity:</strong> Role
                  assignments, section permissions, and content updates made by
                  authorized editors or administrators.
                </li>
                <li>
                  <strong>Password security:</strong> For email/password
                  accounts, passwords are stored only as cryptographic hashes
                  (never in plain text).
                </li>
              </ul>
            </section>

            <section id="how-we-use" className="legal-section">
              <h2>3. How We Use Information</h2>
              <p>We use collected information solely to:</p>
              <ul>
                <li>Create, authenticate, and maintain your member account.</li>
                <li>
                  Display your profile information back to you when signed in.
                </li>
                <li>
                  Enforce role-based access control for branch editors and
                  administrators managing website content.
                </li>
                <li>
                  Communicate with members or respond to inquiries sent to the
                  branch.
                </li>
                <li>
                  Protect the website against abuse, unauthorized access, and
                  automated authentication attempts (such as rate limiting).
                </li>
              </ul>
            </section>

            <section id="cookies-sessions" className="legal-section">
              <h2>4. Cookies &amp; Sessions</h2>
              <p>
                We use an essential, HTTP-only authentication session cookie
                when you sign in so the browser can securely maintain your
                logged-in state across pages. This cookie is used strictly for
                authentication and security—we do <strong>not</strong> use
                third-party advertising cookies or cross-site tracking pixels.
              </p>
              <p>
                You can sign out at any time using the logout option, which
                clears your session cookie.
              </p>
            </section>

            <section id="third-party-services" className="legal-section">
              <h2>5. Third-Party Services</h2>
              <p>
                This website integrates with or links to selected third-party
                services, which operate under their own privacy policies:
              </p>
              <ul>
                <li>
                  <strong>Google Identity Services (Google Sign-In):</strong>{" "}
                  Used for optional account authentication.
                </li>
                <li>
                  <strong>Google Fonts:</strong> Used to load site typography
                  (Inter and Barlow Condensed).
                </li>
                <li>
                  <strong>External links:</strong> Links to IEEE.org, IEEE
                  Xplore, VSSUT official pages, social profiles, and event
                  registration forms are provided for convenience. We are not
                  responsible for the privacy practices of external websites.
                </li>
                <li>
                  <strong>Hosting &amp; database infrastructure:</strong> Our
                  frontend, backend API, and database are hosted on cloud
                  service providers that process requests strictly to deliver
                  this website.
                </li>
              </ul>
            </section>

            <section id="sharing-security" className="legal-section">
              <h2>6. Data Sharing &amp; Security</h2>
              <p>
                We do <strong>not</strong> sell, rent, or trade your personal
                information to third parties. Access to account records is
                restricted to authorized branch administrators strictly for
                operating and managing the website.
              </p>
              <p>
                We apply standard security safeguards including HTTPS
                encryption in transit, hashed passwords, HTTP-only session
                cookies, and API rate limiting. However, no online service can
                guarantee absolute security.
              </p>
            </section>

            <section id="retention-rights" className="legal-section">
              <h2>7. Data Retention &amp; Your Rights</h2>
              <p>
                We retain account data for as long as your account remains
                active or as needed to operate branch services. You may:
              </p>
              <ul>
                <li>
                  View and update your profile details (name, bio, and optional
                  IEEE Member ID) directly on your Profile page while signed in.
                </li>
                <li>
                  Request access to, correction of, or deletion of your account
                  and associated personal data by emailing{" "}
                  <a href="mailto:vssutsbieee@gmail.com" className="text-link">
                    vssutsbieee@gmail.com
                  </a>
                  .
                </li>
              </ul>
            </section>

            <section id="changes" className="legal-section">
              <h2>8. Changes to This Policy</h2>
              <p>
                We may update this Privacy Policy from time to time to reflect
                changes in our website features or legal obligations. Any
                updates will be posted on this page with a revised &ldquo;Last
                updated&rdquo; date.
              </p>
            </section>

            <section id="contact" className="legal-section">
              <h2>9. Contact Us</h2>
              <p>
                If you have questions about this Privacy Policy or how your data
                is handled, please contact us:
              </p>
              <div className="legal-note">
                <p>
                  <strong>IEEE VSSUT Student Branch</strong>
                  <br />
                  Veer Surendra Sai University of Technology
                  <br />
                  Siddhi Vihar, Burla, Sambalpur, Odisha 768018, India
                  <br />
                  Email:{" "}
                  <a href="mailto:vssutsbieee@gmail.com" className="text-link">
                    vssutsbieee@gmail.com
                  </a>
                </p>
              </div>
              <p className="legal-footer-links">
                <Link to="/contact" className="text-link">
                  Go to Contact page
                  <ArrowRightIcon size={14} />
                </Link>
              </p>
            </section>
          </article>
        </div>
      </section>

      <PageTicker label="Privacy Policy" />
    </div>
  );
}
