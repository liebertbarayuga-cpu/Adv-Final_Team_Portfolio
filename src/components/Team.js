"use client";

import { useState, useRef } from "react";
import { team, teamPairs } from "@/data/team";
import SectionHeading from "./SectionHeading";
import DuoCard from "./DuoCard";
import MemberDialog from "./MemberDialog";
import { useScrollReveal } from "@/hooks/useScrollReveal";

export default function Team() {
  const [activeMember, setActiveMember] = useState(null);
  const sectionRef = useRef(null);
  useScrollReveal(sectionRef);

  const activeIndex = activeMember ? team.findIndex((m) => m.id === activeMember.id) : -1;
  const step = (dir) => {
    const next = (activeIndex + dir + team.length) % team.length;
    setActiveMember(team[next]);
  };

  return (
    <section id="team" className="section" aria-labelledby="team-title" ref={sectionRef}>
      <div className="container">
        <div data-reveal>
          <SectionHeading
            id="team-title"
            title="Meet the team"
            intro="Eight members — four duos. Each card cycles between its pair."
          />
        </div>

        <ul className="team-grid">
          {teamPairs.map((pair, i) => (
            <DuoCard
              key={pair.a.id}
              pair={pair}
              index={i}
              onSelect={(member) => setActiveMember(member)}
            />
          ))}
        </ul>
      </div>

      {activeMember !== null && (
        <MemberDialog
          member={activeMember}
          onClose={() => setActiveMember(null)}
          onPrev={() => step(-1)}
          onNext={() => step(1)}
        />
      )}
    </section>
  );
}
