"use client";

import { useEffect, useRef } from "react";

export default function WorkDialog({ work, onClose, onOpenLead }) {
  const ref = useRef(null);

  useEffect(() => {
    const dialog = ref.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  const closeOnBackdrop = (e) => {
    if (e.target === ref.current) ref.current.close();
  };

  const handleLeadClick = () => {
    ref.current?.close();
    onOpenLead?.(work.leadId);
  };

  return (
    <dialog
      ref={ref}
      className="work-dialog"
      aria-labelledby="work-dialog-title"
      onClose={onClose}
      onClick={closeOnBackdrop}
    >
      <div className="work-dialog-inner">
        <div className="work-dialog-top">
          <span className="work-dialog-category">{work.category}</span>
          <button
            type="button"
            className="work-dialog-close"
            aria-label="Close case study"
            onClick={() => ref.current?.close()}
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.9"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        <h3 id="work-dialog-title" className="work-dialog-title">
          {work.title}
        </h3>
        <p className="work-dialog-desc">{work.description}</p>

        <div className="work-dialog-grid">
          <div className="work-dialog-box">
            <span className="work-dialog-box-label">THE CHALLENGE</span>
            <p>{work.challenge}</p>
          </div>
          <div className="work-dialog-box">
            <span className="work-dialog-box-label">THE OUTCOME</span>
            <p>{work.outcome}</p>
          </div>
        </div>

        <div className="work-dialog-footer">
          <ul className="work-dialog-tags" aria-label="Technologies used">
            {work.tags.map((tag) => (
              <li key={tag}>{tag}</li>
            ))}
          </ul>

          <button
            type="button"
            className="work-dialog-lead-btn"
            onClick={handleLeadClick}
          >
            Lead: {work.leadName}
          </button>
        </div>
      </div>
    </dialog>
  );
}
