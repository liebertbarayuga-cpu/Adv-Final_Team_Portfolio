"use client";

import { useRef } from "react";
import { services, servicesIntro } from "@/data/services";
import { useScrollReveal } from "@/hooks/useScrollReveal";

function ServiceIcon({ type }) {
  switch (type) {
    case "layout":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect x="3" y="3" width="18" height="18" rx="3" />
          <path d="M3 9h18" />
          <path d="M9 21V9" />
        </svg>
      );
    case "code":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <polyline points="8 7 3 12 8 17" />
          <polyline points="16 7 21 12 16 17" />
          <line x1="14" y1="5" x2="10" y2="19" />
        </svg>
      );
    case "pen":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M12 19l7-7 3 3-7 7-3-3z" />
          <path d="M18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5z" />
          <path d="M2 2l7.586 7.586" />
          <circle cx="11" cy="11" r="2" />
        </svg>
      );
    case "image":
    default:
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect x="3" y="3" width="18" height="18" rx="3" />
          <circle cx="8.5" cy="8.5" r="1.5" />
          <path d="M21 15l-5-5L5 21" />
        </svg>
      );
  }
}

export default function Services() {
  const ref = useRef(null);
  useScrollReveal(ref);

  return (
    <section id="services" className="services-section section" aria-labelledby="services-title" ref={ref}>
      <div className="hs-grid-bg" aria-hidden="true" />
      <div className="container">
        <div className="services-top" data-reveal>
          <div className="services-heading-block">
            <span className="section-eyebrow">{servicesIntro.eyebrow}</span>
            <h2 className="services-heading" id="services-title">{servicesIntro.title}</h2>
          </div>
          <p className="services-lead">{servicesIntro.subtitle}</p>
        </div>

        <ul className="services-grid">
          {services.map((svc, index) => (
            <li
              key={svc.id}
              className="service-card"
              data-reveal
              style={{ "--reveal-delay": `${index * 90}ms` }}
            >
              <div className="service-icon-box">
                <ServiceIcon type={svc.icon} />
              </div>
              <h3 className="service-card-title">{svc.title}</h3>
              <p className="service-card-desc">{svc.description}</p>
              <ul className="service-tags" aria-label={`${svc.title} technologies`}>
                {svc.tags.map((tag) => (
                  <li key={tag}>{tag}</li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
