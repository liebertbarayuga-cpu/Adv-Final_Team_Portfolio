"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { aboutStats, members } from "@/data/team";
import { useScrollReveal } from "@/hooks/useScrollReveal";
import MemberDialog from "./MemberDialog";

const groupPortraits = [
  { member: members[0], x: "19%", y: "0%", layer: 2 },
  { member: members[1], x: "39%", y: "-7%", layer: 4 },
  { member: members[3], x: "59.5%", y: "-3.5%", layer: 3 },
  { member: members[2], x: "79.5%", y: "0%", layer: 1 },
];

export default function About() {
  const ref = useRef(null);
  const [activeMember, setActiveMember] = useState(null);
  useScrollReveal(ref);

  useEffect(() => {
    const section = ref.current;
    if (!section) return;
    let rafId = 0;

    const updateParallax = () => {
      rafId = 0;
      const rect = section.getBoundingClientRect();
      const vh = window.innerHeight || 1;
      const progress = Math.min(1, Math.max(-1, (vh * 0.5 - (rect.top + rect.height * 0.35)) / vh));
      section.style.setProperty("--about-scroll", progress.toFixed(3));
    };

    const onScroll = () => {
      if (!rafId) rafId = window.requestAnimationFrame(updateParallax);
    };

    updateParallax();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <section id="about" className="about-section" aria-labelledby="about-title" ref={ref}>
      <div className="hs-grid-bg" aria-hidden="true" />

      <div className="about-visual-frame">
        <div className="about-visual">
          <div className="about-group" data-reveal>
            {groupPortraits.map(({ member: m, x, y, layer }, index) => (
              <button
                key={m.id}
                suppressHydrationWarning
                type="button"
                className="about-photo"
                onClick={() => setActiveMember(m)}
                aria-label={`View ${m.name} profile`}
                style={{
                  "--about-x": x,
                  "--about-y": y,
                  "--about-layer": layer,
                  "--about-delay": `${index * 90}ms`,
                }}
              >
                <Image
                  src={m.photo2 || m.photo}
                  alt={m.name}
                  fill
                  sizes="(max-width: 600px) 40vw, 280px"
                  style={{ objectFit: "contain", objectPosition: "bottom center" }}
                />
                <span className="about-photo-tag" aria-hidden="true">
                  <strong>{m.firstName}</strong>
                  <span>{m.role}</span>
                </span>
              </button>
            ))}
          </div>
          <div className="about-visual-overlay" aria-hidden="true" />
          <div className="about-heading-wrap" data-reveal>
            <h2 className="about-title" id="about-title">ABOUT US</h2>
          </div>
        </div>
      </div>

      <div className="about-content">
        <p className="about-summary" data-reveal>
          <strong>QUATRO</strong> is a multidisciplinary quartet uniting UI/UX architecture, brand identity, graphic
          storytelling, and full-stack Next.js engineering. We collaborate seamlessly from initial wireframe to
          production launch.
        </p>

        <ul className="about-stats" data-reveal style={{ "--reveal-delay": "90ms" }}>
          {aboutStats.map((stat) => (
            <li key={stat.label} className="about-stat-item">
              <strong className={`about-stat-value ${stat.accent === "blue" ? "is-accent" : ""}`}>
                {stat.value}
              </strong>
              <span className="about-stat-label">{stat.label}</span>
            </li>
          ))}
        </ul>

        <ul className="about-member-grid">
          {members.map((member, index) => (
            <li
              className="about-member-card"
              key={member.id}
              data-reveal
              style={{ "--member-index": index, "--reveal-delay": `${index * 85}ms` }}
            >
              <article className="about-member-inner">
                <div>
                  <p className="about-member-role">{member.role}</p>
                  <h3 className="about-member-name">{member.name}</h3>
                </div>
                <button
                  suppressHydrationWarning
                  type="button"
                  className="about-profile-btn"
                  onClick={() => setActiveMember(member)}
                >
                  <span>View Profile</span>
                  <span aria-hidden="true">→</span>
                </button>
              </article>
            </li>
          ))}
        </ul>
      </div>

      {activeMember !== null && (
        <MemberDialog
          member={activeMember}
          onClose={() => setActiveMember(null)}
          onSelectMember={(next) => setActiveMember(next)}
        />
      )}
    </section>
  );
}
