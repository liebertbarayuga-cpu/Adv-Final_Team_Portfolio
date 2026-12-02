"use client";

import { useRef, useState } from "react";
import { services } from "@/data/services";
import { site } from "@/data/site";
import { useScrollReveal } from "@/hooks/useScrollReveal";

export default function Contact() {
  const ref = useRef(null);
  useScrollReveal(ref);

  const [form, setForm] = useState({
    name: "",
    email: "",
    service: services[0]?.title ?? "UI/UX & Web Design",
    customService: "",
    details: "",
  });
  const [submitted, setSubmitted] = useState(false);

  const isOtherService = form.service === "Others";
  const resolvedService = isOtherService
    ? form.customService.trim() || "Custom Service"
    : form.service;

  const updateField = (field) => (e) => {
    const value = e.target.value;
    setSubmitted(false);
    setForm((prev) => ({
      ...prev,
      [field]: value,
      ...(field === "service" && value !== "Others" ? { customService: "" } : {}),
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <section id="contact" className="contact-section section" aria-labelledby="contact-title" ref={ref}>
      <div className="hs-grid-bg" aria-hidden="true" />
      <div className="container">
        <div className="contact-card" data-reveal>
          <header className="contact-header">
            <span className="section-eyebrow">START A CONVERSATION</span>
            <h2 className="contact-heading" id="contact-title">CONTACT</h2>
            <p className="contact-lead">
              Have a website, brand identity, or UI/UX project in mind? Send our team a brief and
              we&apos;ll respond within 24 hours.
            </p>
          </header>

          <form className="contact-form" onSubmit={handleSubmit}>
            <div className="contact-row">
              <div className="contact-field">
                <label htmlFor="contact-name">YOUR NAME</label>
                <input
                  suppressHydrationWarning
                  id="contact-name"
                  name="name"
                  type="text"
                  required
                  placeholder="e.g. Alex Reyes"
                  value={form.name}
                  onChange={updateField("name")}
                />
              </div>

              <div className="contact-field">
                <label htmlFor="contact-email">EMAIL ADDRESS</label>
                <input
                  suppressHydrationWarning
                  id="contact-email"
                  name="email"
                  type="email"
                  required
                  placeholder="alex@company.com"
                  value={form.email}
                  onChange={updateField("email")}
                />
              </div>
            </div>

            <div className="contact-field">
              <label htmlFor="contact-service">SERVICE NEEDED</label>
              <div className="contact-select-wrap">
                <select
                  suppressHydrationWarning
                  id="contact-service"
                  name="service"
                  value={form.service}
                  onChange={updateField("service")}
                >
                  {services.map((svc) => (
                    <option key={svc.id} value={svc.title}>
                      {svc.title}
                    </option>
                  ))}
                  <option value="Others">Others (Specify)</option>
                </select>
                <svg
                  className="contact-select-chevron"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <polyline points="6 9 12 15 18 9" />
                </svg>
              </div>
            </div>

            {isOtherService && (
              <div className="contact-field contact-custom-field">
                <label htmlFor="contact-custom-service">SPECIFY SERVICE NEEDED</label>
                <input
                  suppressHydrationWarning
                  id="contact-custom-service"
                  name="customService"
                  type="text"
                  required
                  placeholder="e.g. Motion Graphics, Video Editing, Consulting..."
                  value={form.customService}
                  onChange={updateField("customService")}
                />
              </div>
            )}

            <div className="contact-field">
              <label htmlFor="contact-details">PROJECT DETAILS</label>
              <textarea
                suppressHydrationWarning
                id="contact-details"
                name="details"
                rows={4}
                required
                placeholder="Tell us about your timeline, goals, and deliverables..."
                value={form.details}
                onChange={updateField("details")}
              />
            </div>

            <div className="contact-actions">
              <button suppressHydrationWarning type="submit" className="contact-submit-btn">
                Send Inquiry
              </button>
            </div>

            {submitted && (
              <p className="contact-status" role="status">
                Thanks{form.name ? `, ${form.name}` : ""}! Your inquiry for{" "}
                <strong>{resolvedService}</strong> has been prepared — we&apos;ll get back to you
                within 24 hours, or email us directly at{" "}
                <a href={`mailto:${site.email}`}>{site.email}</a>.
              </p>
            )}
          </form>
        </div>
      </div>
    </section>
  );
}
