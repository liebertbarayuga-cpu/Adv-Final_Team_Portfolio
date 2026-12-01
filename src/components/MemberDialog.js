"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { members } from "@/data/team";
import { works } from "@/data/works";
import WorkDialog from "./WorkDialog";

export default function MemberDialog({ member, onClose, onSelectMember }) {
  const ref = useRef(null);
  const [openWork, setOpenWork] = useState(null);

  useEffect(() => {
    const dialog = ref.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  const closeOnBackdrop = (e) => {
    if (e.target === ref.current) ref.current.close();
  };

  const featuredWork = works.find((w) => w.id === member.featuredWorkId) || works[0];

  return (
    <>
      <dialog
        ref={ref}
        className="member-dialog"
        aria-labelledby="member-name"
        onClose={onClose}
        onClick={closeOnBackdrop}
      >
        <div className="profile-shell">
          <div className="profile-grid-bg" aria-hidden="true" />
          <div className="profile-glow" aria-hidden="true" />

          <div className="profile-container">
            <div className="profile-topbar">
              <button
                type="button"
                className="profile-back-btn"
                onClick={() => ref.current?.close()}
              >
                <span aria-hidden="true">←</span>
                <span>BACK TO PORTFOLIO</span>
              </button>

              <nav className="profile-switcher" aria-label="Switch team member">
                {members.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    className={`profile-switch-pill ${m.id === member.id ? "is-active" : ""}`}
                    onClick={() => onSelectMember?.(m)}
                  >
                    {m.firstName.toUpperCase()}
                  </button>
                ))}
              </nav>
            </div>

            <div className="profile-main">
              <div className="profile-portrait-card">
                <Image
                  src={member.photo}
                  alt={member.name}
                  fill
                  sizes="(max-width: 860px) 80vw, 340px"
                  style={{ objectFit: "contain", objectPosition: "bottom center" }}
                  unoptimized
                />
              </div>

              <div className="profile-details">
                <div className="profile-role-badges">
                  {(member.roleBadges || [member.role]).map((badge) => (
                    <span key={badge} className="profile-role-badge">
                      {badge}
                    </span>
                  ))}
                </div>

                <h2 id="member-name" className="profile-name">
                  {member.name}
                </h2>

                <p className="profile-bio">{member.bio}</p>

                <section className="profile-contributions" aria-label="Key contributions">
                  <span className="profile-section-label">KEY CONTRIBUTIONS</span>
                  <ul>
                    {member.contributions?.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </section>

                <section className="profile-stack" aria-label="Primary stack and tools">
                  <span className="profile-section-label">PRIMARY STACK &amp; TOOLS</span>
                  <ul className="profile-stack-list">
                    {member.skills?.map((skill) => (
                      <li key={skill}>{skill}</li>
                    ))}
                  </ul>
                </section>

                {featuredWork && (
                  <section className="profile-featured" aria-label="Featured work">
                    <span className="profile-section-label">FEATURED WORK</span>
                    <div className="profile-work-card">
                      <span className="profile-work-cat">{featuredWork.category}</span>
                      <h3 className="profile-work-title">{featuredWork.title}</h3>
                      <p className="profile-work-desc">{featuredWork.description}</p>
                      <button
                        type="button"
                        className="profile-work-btn"
                        onClick={() => setOpenWork(featuredWork)}
                      >
                        <span>Open Case Study</span>
                        <span aria-hidden="true">→</span>
                      </button>
                    </div>
                  </section>
                )}
              </div>
            </div>
          </div>
        </div>
      </dialog>

      {openWork !== null && (
        <WorkDialog
          work={openWork}
          onClose={() => setOpenWork(null)}
          onOpenLead={(leadId) => {
            const found = members.find((m) => m.id === leadId);
            if (found) onSelectMember?.(found);
            setOpenWork(null);
          }}
        />
      )}
    </>
  );
}
