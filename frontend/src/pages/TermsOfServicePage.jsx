import { Link } from "react-router-dom";
import { ArrowRightIcon } from "../components/Icons.jsx";
import PageBanner from "../components/PageBanner.jsx";
import PageTicker from "../components/PageTicker.jsx";

const LAST_UPDATED = "December 23, 2026";

const SECTIONS = [
  { id: "acceptance", title: "1. Acceptance of Terms" },
  { id: "purpose", title: "2. Purpose of This Website" },
  { id: "accounts", title: "3. User Accounts & Authentication" },
  { id: "roles", title: "4. Roles & Editorial Permissions" },
  { id: "acceptable-use", title: "5. Acceptable Use" },
  { id: "events-links", title: "6. Events & External Links" },
  { id: "intellectual-property", title: "7. Intellectual Property" },
  { id: "disclaimers", title: "8. Disclaimers & Liability" },
  { id: "termination", title: "9. Suspension & Termination" },
  { id: "changes", title: "10. Changes to These Terms" },
  { id: "governing-law", title: "11. Governing Law & Contact" },
];

export default function TermsOfServicePage() {
  return (
    <div className="events-page">
      <PageBanner
        eyebrow="LEGAL"
        title="Terms of Service"
        description="The rules and guidelines governing your use of the IEEE VSSUT Student Branch website, member accounts, and published resources."
        cardLabel="EFFECTIVE DATE"
        cardTitle={LAST_UPDATED}
        cardText="By accessing or using this website, you agree to these terms."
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
              <Link to="/privacy-policy" className="text-link">
                Privacy Policy
                <ArrowRightIcon size={14} />
              </Link>
            </div>
          </aside>

          <article className="legal-content">
            <p className="legal-meta">Last updated: {LAST_UPDATED}</p>

            <section id="acceptance" className="legal-section">
              <h2>1. Acceptance of Terms</h2>
              <p>
                By accessing or using the IEEE VSSUT Student Branch website, you
                agree to be bound by these Terms of Service and our{" "}
                <Link to="/privacy-policy" className="text-link">
                  Privacy Policy
                </Link>
                . If you do not agree with these terms, please discontinue use
                of the website.
              </p>
            </section>

            <section id="purpose" className="legal-section">
              <h2>2. Purpose of This Website</h2>
              <p>
                This website provides public information about IEEE VSSUT
                Student Branch at Veer Surendra Sai University of Technology,
                Burla—including branch overview, technical societies and
                affinity groups, executive committee listings, events,
                achievements, gallery media, and contact information—along with
                authenticated member and content-management features.
              </p>
            </section>

            <section id="accounts" className="legal-section">
              <h2>3. User Accounts &amp; Authentication</h2>
              <p>
                You may create an account using email/password registration or
                Google Sign-In. When using an account, you agree to:
              </p>
              <ul>
                <li>
                  Provide accurate, current information and keep your profile
                  details up to date.
                </li>
                <li>
                  Keep your login credentials confidential and not share your
                  account with others.
                </li>
                <li>
                  Notify the branch promptly if you suspect unauthorized use of
                  your account.
                </li>
              </ul>
            </section>

            <section id="roles" className="legal-section">
              <h2>4. Roles &amp; Editorial Permissions</h2>
              <p>
                Standard accounts receive member-level access. Elevated editor
                or administrator permissions are granted solely by branch
                administrators. Authorized editors and administrators must only
                publish accurate, appropriate, and authorized content related to
                IEEE VSSUT Student Branch activities and societies.
              </p>
            </section>

            <section id="acceptable-use" className="legal-section">
              <h2>5. Acceptable Use</h2>
              <p>When using this website, you agree not to:</p>
              <ul>
                <li>
                  Attempt to gain unauthorized access to restricted panels,
                  other users&rsquo; accounts, backend APIs, or hosting systems.
                </li>
                <li>
                  Disrupt, overload, or interfere with the site&rsquo;s normal
                  operation, including bypassing rate limits or security
                  controls.
                </li>
                <li>
                  Upload, submit, or share unlawful, defamatory, misleading,
                  harassing, or infringing content.
                </li>
                <li>
                  Impersonate IEEE officers, faculty advisors, students, or
                  other organizations.
                </li>
              </ul>
            </section>

            <section id="events-links" className="legal-section">
              <h2>6. Events &amp; External Links</h2>
              <p>
                Event schedules, venues, speakers, and registration links are
                subject to change. While we strive to keep listings accurate,
                please verify critical event details through official branch
                announcements.
              </p>
              <p>
                This website contains links to external websites (such as
                IEEE.org, IEEE Xplore, VSSUT official portals, and third-party
                event/registration platforms). We do not control or endorse the
                content or policies of external sites.
              </p>
            </section>

            <section id="intellectual-property" className="legal-section">
              <h2>7. Intellectual Property</h2>
              <p>
                Unless otherwise noted, text, layout, graphics, event posters,
                and photography published on this website belong to IEEE VSSUT
                Student Branch, VSSUT, or their respective contributors. The
                IEEE name, emblem, and society logos are trademarks of the
                Institute of Electrical and Electronics Engineers, Inc. (IEEE)
                and are used in accordance with IEEE student branch guidelines.
              </p>
              <p>
                You may view and share links to public content for personal,
                educational, and non-commercial purposes with proper
                attribution. Republishing branch branding or media for
                commercial use requires prior permission.
              </p>
            </section>

            <section id="disclaimers" className="legal-section">
              <h2>8. Disclaimers &amp; Liability</h2>
              <p>
                This website is maintained on a voluntary, educational basis and
                is provided &ldquo;as is&rdquo; and &ldquo;as available&rdquo;
                without warranties of any kind, whether express or implied. To
                the fullest extent permitted by law, IEEE VSSUT Student Branch,
                its student officers, and faculty advisors are not liable for
                any indirect, incidental, or consequential damages arising from
                your use of or inability to use this website.
              </p>
            </section>

            <section id="termination" className="legal-section">
              <h2>9. Suspension &amp; Termination</h2>
              <p>
                We reserve the right to suspend or revoke account access—or
                modify or discontinue features of the website—if these Terms of
                Service are violated or if necessary to maintain security and
                compliance with IEEE or university policies.
              </p>
            </section>

            <section id="changes" className="legal-section">
              <h2>10. Changes to These Terms</h2>
              <p>
                We may revise these Terms of Service periodically. Updated
                versions will be posted on this page with an updated &ldquo;Last
                updated&rdquo; date. Continued use of the website after changes
                take effect constitutes acceptance of the revised terms.
              </p>
            </section>

            <section id="governing-law" className="legal-section">
              <h2>11. Governing Law &amp; Contact</h2>
              <p>
                These Terms of Service are governed by the applicable laws of
                India. For questions regarding these terms, please reach out to:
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

      <PageTicker label="Terms of Service" />
    </div>
  );
}
