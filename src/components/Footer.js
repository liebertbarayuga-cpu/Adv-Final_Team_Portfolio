"use client";

import { useRef } from "react";
import { navLinks, site } from "@/data/site";
import { services } from "@/data/services";
import { members } from "@/data/team";
import { useScrollReveal } from "@/hooks/useScrollReveal";

export default function Footer() {
  const ref = useRef(null);
  useScrollReveal(ref);

  return (
    <footer className="footer" ref={ref}>
      <div className="container">
        <div className="footer-grid" data-reveal>
          <div className="footer-brand-col">
            <a href="#top" className="footer-brand">
              <span className="brand-q">Q</span>UATRO
            </a>
            <p className="footer-tagline">{site.tagline}</p>
            <p className="footer-desc">{site.description}</p>
            <div className="footer-status-pill">
              <span className="footer-status-dot" aria-hidden="true" />
              <span>{site.availability}</span>
            </div>
            <ul className="footer-tools" aria-label="Core design and development tools">
              {site.tools.map((tool) => (
                <li key={tool}>{tool}</li>
              ))}
            </ul>
          </div>

          <div className="footer-col">
            <h3 className="footer-heading">Navigation</h3>
            <ul className="footer-links">
              {navLinks.map((link) => (
                <li key={link.href}>
                  <a href={link.href}>{link.label}</a>
                </li>
              ))}
            </ul>
          </div>

          <div className="footer-col">
            <h3 className="footer-heading">Services</h3>
            <ul className="footer-links">
              {services.map((service) => (
                <li key={service.id}>
                  <a href="#services">{service.title}</a>
                </li>
              ))}
            </ul>
          </div>

          <div className="footer-col">
            <h3 className="footer-heading">Team &amp; Contact</h3>
            <ul className="footer-team-list">
              {members.map((member) => (
                <li key={member.id}>
                  <a href="#about">
                    <span className="footer-member-name">{member.name}</span>
                    <span className="footer-member-role">{member.role}</span>
                  </a>
                </li>
              ))}
            </ul>
            <div className="footer-contact-info">
              <a href={`mailto:${site.email}`} className="footer-email">
                {site.email}
              </a>
              <span>{site.school}</span>
              <span>{site.location}</span>
              <span>{site.responseTime}</span>
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          <span>
            © {new Date().getFullYear()} <strong>QUATRO</strong>. {site.school}. All rights reserved.
          </span>
          <div className="footer-bottom-right">
            <span className="footer-built">Crafted with Next.js &amp; React</span>
            <a href="#top" className="footer-top-link">
              ↑ Back to top
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
