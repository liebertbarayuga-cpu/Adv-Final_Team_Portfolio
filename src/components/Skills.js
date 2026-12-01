"use client";

import { useRef } from "react";
import Image from "next/image";
import { members } from "@/data/team";
import { tools } from "@/data/tools";
import { useScrollReveal } from "@/hooks/useScrollReveal";

export default function Skills() {
  const ref = useRef(null);
  useScrollReveal(ref);

  const allSkills = [...new Set(members.flatMap((m) => m.skills))];

  return (
    <section id="skills" className="skills-section section" ref={ref}>
      <div className="hs-grid-bg" aria-hidden="true" />
      <div className="container">
        <div className="skills-header" data-reveal>
          <span className="section-eyebrow">What we know</span>
          <h2 className="skills-title">EDUCATION & SKILLS</h2>
        </div>

        <div className="skills-grid" data-reveal style={{ "--reveal-delay": "100ms" }}>
          {members.map((m, i) => (
            <div key={m.id} className="skill-card" style={{ "--sci": i }}>
              <div className="skill-card-header">
                <span className="skill-member-name">{m.firstName}</span>
                <span className="skill-member-role">{m.role}</span>
              </div>
              <ul className="skill-list">
                {m.skills.map((s) => {
                  const tool = tools.find((item) => item.name === s);
                  return (
                    <li key={s} className="skill-item">
                      {tool ? (
                        <Image
                          src={tool.icon}
                          alt=""
                          width={20}
                          height={20}
                        />
                      ) : (
                        <span className="skill-dot" />
                      )}
                      {s}
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
