"use client";

import { useRef, useState } from "react";
import { members } from "@/data/team";
import { workCategories, works, worksIntro } from "@/data/works";
import { useScrollReveal } from "@/hooks/useScrollReveal";
import MemberDialog from "./MemberDialog";
import WorkDialog from "./WorkDialog";

export default function Works() {
  const ref = useRef(null);
  const [activeCategory, setActiveCategory] = useState("All");
  const [selectedWork, setSelectedWork] = useState(null);
  const [selectedMember, setSelectedMember] = useState(null);
  useScrollReveal(ref);

  const filteredWorks =
    activeCategory === "All"
      ? works
      : works.filter((item) => item.category === activeCategory);

  const openLeadProfile = (leadId) => {
    const found = members.find((m) => m.id === leadId);
    if (found) setSelectedMember(found);
  };

  return (
    <section id="works" className="works-section section" aria-labelledby="works-title" ref={ref}>
      <div className="hs-grid-bg" aria-hidden="true" />
      <div className="container">
        <div className="works-top" data-reveal>
          <div className="works-heading-block">
            <span className="section-eyebrow">{worksIntro.eyebrow}</span>
            <h2 className="works-heading" id="works-title">{worksIntro.title}</h2>
          </div>

          <div className="works-filters" role="tablist" aria-label="Filter works by category">
            {workCategories.map((category) => (
              <button
                key={category}
                suppressHydrationWarning
                type="button"
                role="tab"
                aria-selected={activeCategory === category}
                className={`works-filter-btn ${activeCategory === category ? "is-active" : ""}`}
                onClick={() => setActiveCategory(category)}
              >
                {category}
              </button>
            ))}
          </div>
        </div>

        <ul className="works-grid" data-reveal>
          {filteredWorks.map((work, index) => (
            <li
              key={`${activeCategory}-${work.id}`}
              className="work-card"
              style={{ "--card-delay": `${index * 70}ms` }}
            >
              <div className="work-card-banner" style={{ background: work.gradient }}>
                <div className="work-card-badges">
                  <span className="work-pill">{work.category}</span>
                  <span className="work-pill is-subtle">{work.badge}</span>
                </div>
                <div className="work-card-tags">
                  {work.tags.map((tag) => (
                    <span key={tag} className="work-tag">{tag}</span>
                  ))}
                </div>
              </div>

              <div className="work-card-body">
                <h3 className="work-card-title">{work.title}</h3>
                <p className="work-card-desc">{work.description}</p>

                <div className="work-card-footer">
                  <span className="work-lead">
                    Lead:{" "}
                    <button
                      suppressHydrationWarning
                      type="button"
                      className="work-lead-link"
                      onClick={() => openLeadProfile(work.leadId)}
                    >
                      {work.leadName}
                    </button>
                  </span>
                  <button
                    suppressHydrationWarning
                    type="button"
                    className="work-inspect-btn"
                    onClick={() => setSelectedWork(work)}
                  >
                    <span>Inspect</span>
                    <span aria-hidden="true">↗</span>
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>

      {selectedWork !== null && (
        <WorkDialog
          work={selectedWork}
          onClose={() => setSelectedWork(null)}
          onOpenLead={openLeadProfile}
        />
      )}

      {selectedMember !== null && (
        <MemberDialog
          member={selectedMember}
          onClose={() => setSelectedMember(null)}
          onSelectMember={(next) => setSelectedMember(next)}
        />
      )}
    </section>
  );
}
