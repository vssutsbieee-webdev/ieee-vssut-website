import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRightIcon, PinIcon } from "./Icons.jsx";

export default function Hero() {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <section id="home" className="hero" aria-labelledby="hero-heading">
      {!imgFailed && (
        <img
          src="/images/hero-campus.jpg"
          alt="VSSUT Siddhi Vihar entrance gate in Burla"
          className="hero__bg-img"
          onError={() => setImgFailed(true)}
        />
      )}
      <div className="hero__fallback-art" aria-hidden="true" />
      <div className="hero__overlay" aria-hidden="true" />

      <div className="container hero__inner">
        <div className="hero__content">
          <span className="eyebrow eyebrow--light">
            IEEE STUDENT BRANCH / VSSUT BURLA
          </span>
          <h1 id="hero-heading" className="hero__title">
            Advancing Technology
            <br />
            for Humanity
          </h1>
          <p className="hero__body">
            A student-led community at Veer Surendra Sai University of
            Technology, where curiosity becomes practical engineering and
            lasting connections.
          </p>
          <div className="hero__actions">
            <Link to="/about" className="btn btn--white">
              Explore the branch
              <ArrowRightIcon size={15} />
            </Link>
            <a href="#membership" className="btn btn--outline-light">
              Join IEEE
              <ArrowRightIcon size={15} />
            </a>
          </div>
        </div>
      </div>

      <div className="hero__caption-wrap container">
        <span className="hero__caption">
          <PinIcon size={12} />
          VSSUT CAMPUS, BURLA
        </span>
      </div>
    </section>
  );
}
