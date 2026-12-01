"use client";

import Image from "next/image";
import { useRef, useState, useEffect } from "react";
import { site } from "@/data/site";
import { teamPairs } from "@/data/team";
import { useScrollReveal } from "@/hooks/useScrollReveal";

// Flatten pairs into an alternating sequence: a0 b0 a1 b1 …
// then triplicate for seamless infinite marquee
const BASE = teamPairs.flatMap((p) => [p.a, p.b]);
const MEMBERS = [...BASE, ...BASE, ...BASE]; // 3× for smooth loop

export default function Hero() {
  const [paused, setPaused] = useState(false);
  const heroRef = useRef(null);
  useScrollReveal(heroRef);

  return (
    <section id="top" className="hero" aria-labelledby="hero-title" ref={heroRef}>
      <div className="container hero-copy" data-reveal>
        <p className="hero-school">{site.school}</p>
        <h1 id="hero-title">We design and build for the web.</h1>
        <p className="hero-lead">{site.tagline}</p>
        <div className="hero-actions">
          <a className="btn btn-primary" href="#team">Meet the team</a>
          <a className="btn btn-ghost"  href="#toolkit">See our toolkit</a>
        </div>
      </div>

      {/* Horizontal infinite-scroll lineup — hover to pause */}
      <div
        className="lineup-scroll-wrap"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        aria-hidden="true"
      >
        <ul className={`lineup-track ${paused ? "is-paused" : ""}`}>
          {MEMBERS.map((member, i) => (
            <li
              key={`${member.id}-${i}`}
              className="lineup-item"
              style={{ "--i": i % BASE.length }}
            >
              <div className="lineup-photo">
                <Image
                  src={member.photo}
                  alt={member.name}
                  fill
                  priority={i < BASE.length}
                  sizes="14vw"
                />
              </div>
              <span className="lineup-name">{member.name}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
