const ROW_ONE = [
  "Computing & AI",
  "Robotics & Automation",
  "Power & Energy",
  "Circuits & Systems",
  "Signal Processing",
  "Communications",
];

export default function DomainMarquee() {
  return (
    <section className="domain-marquee" aria-label="IEEE technical domains">
      <div className="domain-marquee__track">
        <ul className="domain-marquee__list">
          {ROW_ONE.map((item) => (
            <li key={`r1-a-${item}`} className="domain-marquee__item">
              {item}
            </li>
          ))}
        </ul>
        <ul className="domain-marquee__list" aria-hidden="true">
          {ROW_ONE.map((item) => (
            <li key={`r1-b-${item}`} className="domain-marquee__item">
              {item}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
