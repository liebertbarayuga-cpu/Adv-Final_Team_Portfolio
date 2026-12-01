"use client";

import { useState, useEffect } from "react";
import Image from "next/image";

/**
 * DuoCard – shows two members sharing one photo.
 * Morphs horizontally between member A and B every 3 s.
 * Clicking opens the MemberDialog for whichever face is currently active.
 */
export default function DuoCard({ pair, index, onSelect }) {
  const [active, setActive] = useState(0); // 0 = A, 1 = B
  const [sweepDir, setSweepDir] = useState("sweep-right");
  const member = active === 0 ? pair.a : pair.b;

  // Auto-flip every 3 s, staggered by card index
  useEffect(() => {
    const delay = setTimeout(() => {
      const interval = setInterval(() => {
        setSweepDir((d) => (d === "sweep-right" ? "sweep-left" : "sweep-right"));
        setActive((v) => (v === 0 ? 1 : 0));
      }, 3000);
      return () => clearInterval(interval);
    }, index * 750);
    return () => clearTimeout(delay);
  }, [index]);

  return (
    <li className="duo-card-wrapper" style={{ "--card-i": index }}>
      <button
        type="button"
        className="team-card duo-card"
        onClick={() => onSelect(member)}
        aria-label={`${pair.a.name} & ${pair.b.name} — open profile`}
      >
        {/* Photo layer: A and B, one clipping over the other */}
        <span className="team-photo duo-photo">
          <span className={`duo-layer duo-layer-a ${active === 0 ? "is-front" : "is-back"}`}>
            <Image
              src={pair.a.photo}
              alt={pair.a.name}
              fill
              sizes="(max-width:600px) 45vw, (max-width:1000px) 30vw, 260px"
            />
          </span>
          <span className={`duo-layer duo-layer-b ${active === 1 ? "is-front" : "is-back"}`}>
            <Image
              src={pair.b.photo}
              alt={pair.b.name}
              fill
              sizes="(max-width:600px) 45vw, (max-width:1000px) 30vw, 260px"
            />
          </span>

          {/* Morph glint sweep */}
          <span className={`duo-morph-sweep ${sweepDir}`} aria-hidden="true" />

          {/* Two-dot indicator */}
          <span className="duo-indicator" aria-hidden="true">
            <span className={active === 0 ? "is-active" : ""} />
            <span className={active === 1 ? "is-active" : ""} />
          </span>
        </span>

        {/* Animated name pop on change */}
        <span className="team-name duo-name" key={member.id}>
          {member.name}
        </span>
        <span className="team-role">{member.role}</span>
        <span className="duo-pair-hint" aria-hidden="true">
          {pair.a.name} · {pair.b.name}
        </span>
        <span className="sr-only">Open profile</span>
      </button>
    </li>
  );
}
