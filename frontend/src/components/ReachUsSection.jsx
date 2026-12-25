import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRightIcon, ArrowUpRightIcon, PinIcon } from "./Icons.jsx";
import { useEditorialReveal, useSectionScrollVar } from "../utils/scrollMotion.js";

const MAP_QUERY =
  "Veer+Surendra+Sai+University+of+Technology,+Burla,+Odisha+768018";

const DEFAULT_SATELLITE_EMBED_URL = `https://maps.google.com/maps?q=${MAP_QUERY}&t=k&z=17&ie=UTF8&iwloc=&output=embed`;
const DEFAULT_ROAD_EMBED_URL = `https://maps.google.com/maps?q=${MAP_QUERY}&t=m&z=16&ie=UTF8&iwloc=&output=embed`;

const DEFAULT_DIRECTIONS_URL = `https://www.google.com/maps/search/?api=1&query=${MAP_QUERY}`;
const DEFAULT_EARTH_3D_URL =
  "https://earth.google.com/web/search/Veer+Surendra+Sai+University+of+Technology,+Burla,+Odisha+768018";

const DEFAULT_ADDRESS = [
  "Veer Surendra Sai University of Technology",
  "Siddhi Vihar, Burla",
  "Sambalpur, Odisha 768018, India",
];

export default function ReachUsSection({
  contact = null,
  showContactLink = true,
  sectionId = "reach-us",
}) {
  const sectionRef = useRef(null);
  useSectionScrollVar(sectionRef, { startOffset: 0.94, endOffset: 0.32 });
  useEditorialReveal(sectionRef);
  const [mapMode, setMapMode] = useState("satellite");
  const customMapUrl = contact?.mapEmbedUrl?.trim() || "";
  const mapSrc =
    customMapUrl ||
    (mapMode === "satellite"
      ? DEFAULT_SATELLITE_EMBED_URL
      : DEFAULT_ROAD_EMBED_URL);
  const addressLines =
    Array.isArray(contact?.addressLines) && contact.addressLines.length > 0
      ? contact.addressLines
      : DEFAULT_ADDRESS;
  const emails =
    Array.isArray(contact?.emails) && contact.emails.length > 0
      ? contact.emails
      : ["vssutsbieee@gmail.com"];

  return (
    <section
      id={sectionId}
      ref={sectionRef}
      className="section section--tint reach-us editorial-reveal"
      aria-labelledby={`${sectionId}-heading`}
    >
      <div className="container">
        <div className="reach-us__grid">
          <div className="reach-us__copy">
            <span className="eyebrow">REACH US</span>
            <h2 id={`${sectionId}-heading`} className="section-heading">
              Visit VSSUT, Burla
            </h2>
            <p className="section-subtitle">
              Find our university campus in Siddhi Vihar, Burla, Sambalpur,
              Odisha — explore the live satellite map or open 3D Earth view.
            </p>

            <div className="reach-us__details">
              <div className="reach-us__detail-card">
                <span className="card-kicker">CAMPUS ADDRESS</span>
                <address className="reach-us__address">
                  {addressLines.map((line, i) => (
                    <span key={i}>
                      {line}
                      {i < addressLines.length - 1 && <br />}
                    </span>
                  ))}
                </address>
              </div>

              <div className="reach-us__detail-card">
                <span className="card-kicker">BRANCH EMAIL</span>
                <div className="reach-us__emails">
                  {emails.map((email) => (
                    <a
                      key={email}
                      href={`mailto:${email}`}
                      className="text-link"
                    >
                      {email}
                    </a>
                  ))}
                </div>
              </div>
            </div>

            <div className="reach-us__actions">
              <a
                href={DEFAULT_DIRECTIONS_URL}
                target="_blank"
                rel="noreferrer"
                className="btn btn--primary"
              >
                <PinIcon size={15} />
                Get Directions
                <ArrowUpRightIcon size={15} />
              </a>
              <a
                href={DEFAULT_EARTH_3D_URL}
                target="_blank"
                rel="noreferrer"
                className="btn btn--secondary"
              >
                3D Earth View
                <ArrowUpRightIcon size={15} />
              </a>
              {showContactLink && (
                <Link to="/contact" className="btn btn--secondary">
                  Contact Us
                  <ArrowRightIcon size={15} />
                </Link>
              )}
            </div>
          </div>

          <div className="reach-us__map-card">
            {!customMapUrl && (
              <div className="reach-us__map-toolbar">
                <div
                  className="reach-us__mode-pills"
                  role="tablist"
                  aria-label="Map view mode"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={mapMode === "satellite"}
                    onClick={() => setMapMode("satellite")}
                    className={`reach-us__mode-pill ${
                      mapMode === "satellite"
                        ? "reach-us__mode-pill--active"
                        : ""
                    }`}
                  >
                    Satellite
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={mapMode === "map"}
                    onClick={() => setMapMode("map")}
                    className={`reach-us__mode-pill ${
                      mapMode === "map" ? "reach-us__mode-pill--active" : ""
                    }`}
                  >
                    Road Map
                  </button>
                </div>
              </div>
            )}
            <div className="reach-us__map-frame">
              <iframe
                title="VSSUT Burla Campus Satellite Map"
                src={mapSrc}
                className="reach-us__iframe"
                loading="lazy"
                allowFullScreen
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
            <div className="reach-us__map-caption">
              <PinIcon size={13} />
              <span>
                {contact?.campusCaption ||
                  "Veer Surendra Sai University of Technology, Burla, Odisha 768018"}
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
