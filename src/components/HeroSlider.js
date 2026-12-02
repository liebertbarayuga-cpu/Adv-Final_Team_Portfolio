"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { members } from "@/data/team";
import MemberDialog from "./MemberDialog";
import CurtainCanvas from "./CurtainCanvas";

const SLIDE_INTERVAL = 5500;

export default function HeroSlider() {
  const [slide, setSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [profileMember, setProfileMember] = useState(null);
  const timerRef = useRef(null);
  const sliderRef = useRef(null);
  const lastScrollTime = useRef(0);
  const touchStartX = useRef(0);
  const touchStartY = useRef(0);
  const isDragging = useRef(false);
  const dragStartX = useRef(0);

  const total = members.length + 1; // 0 = Team Portfolio brand slide, 1..4 = members

  // Manual navigation helpers
  const nextSlide = useCallback(() => {
    setSlide((s) => (s + 1) % total);
  }, [total]);

  const prevSlide = useCallback(() => {
    setSlide((s) => (s - 1 + total) % total);
  }, [total]);

  const goTo = useCallback((index) => {
    setSlide(index);
  }, []);

  // Automatic scrolling timer
  const startTimer = useCallback(() => {
    clearInterval(timerRef.current);
    if (!isPaused) {
      timerRef.current = setInterval(() => {
        setSlide((current) => (current + 1) % total);
      }, SLIDE_INTERVAL);
    }
  }, [isPaused, total]);

  useEffect(() => {
    startTimer();
    return () => clearInterval(timerRef.current);
  }, [startTimer, slide]);

  // Handle Wheel Scroll (Mouse Wheel & Trackpad vertical/horizontal)
  useEffect(() => {
    const el = sliderRef.current;
    if (!el) return;

    const handleWheel = (e) => {
      // Check if user is at the top of the page (viewing hero slider)
      const rect = el.getBoundingClientRect();
      const isAtHero = Math.abs(rect.top) < 15;
      if (!isAtHero) return;

      const now = Date.now();
      // 550ms cooldown between slide switches to avoid rapid skipping
      if (now - lastScrollTime.current < 550) {
        if (Math.abs(e.deltaY) > 8 || Math.abs(e.deltaX) > 8) {
          if (slide < total - 1 && e.deltaY > 0) e.preventDefault();
          if (slide > 0 && e.deltaY < 0) e.preventDefault();
        }
        return;
      }

      const deltaY = e.deltaY;
      const deltaX = e.deltaX;
      const dominant = Math.abs(deltaY) > Math.abs(deltaX) ? deltaY : deltaX;

      if (dominant > 20) {
        // Scrolling DOWN or RIGHT
        if (slide < total - 1) {
          e.preventDefault();
          lastScrollTime.current = now;
          setSlide((s) => s + 1);
        } else {
          // On last slide: let standard page scroll continue down to #about
        }
      } else if (dominant < -20) {
        // Scrolling UP or LEFT
        if (slide > 0) {
          e.preventDefault();
          lastScrollTime.current = now;
          setSlide((s) => s - 1);
        }
      }
    };

    el.addEventListener("wheel", handleWheel, { passive: false });
    return () => el.removeEventListener("wheel", handleWheel);
  }, [slide, total]);

  // Touch Swipe (Mobile & Tablet)
  const handleTouchStart = (e) => {
    touchStartX.current = e.touches[0].clientX;
    touchStartY.current = e.touches[0].clientY;
  };

  const handleTouchEnd = (e) => {
    const diffX = touchStartX.current - e.changedTouches[0].clientX;
    const diffY = touchStartY.current - e.changedTouches[0].clientY;

    if (Math.abs(diffX) > 40 && Math.abs(diffX) > Math.abs(diffY)) {
      if (diffX > 0) nextSlide();
      else prevSlide();
    } else if (Math.abs(diffY) > 50 && Math.abs(diffY) > Math.abs(diffX)) {
      if (diffY > 0 && slide < total - 1) nextSlide();
      else if (diffY < 0 && slide > 0) prevSlide();
    }
  };

  // Mouse Drag (Desktop)
  const handleMouseDown = (e) => {
    // Only drag on non-button/non-link targets
    if (e.target.closest("button") || e.target.closest("a")) return;
    isDragging.current = true;
    dragStartX.current = e.clientX;
  };

  const handleMouseUp = (e) => {
    if (!isDragging.current) return;
    isDragging.current = false;
    const diffX = dragStartX.current - e.clientX;
    if (Math.abs(diffX) > 50) {
      if (diffX > 0) nextSlide();
      else prevSlide();
    }
  };

  // Keyboard navigation (Arrow keys)
  useEffect(() => {
    const handleKeyDown = (e) => {
      const el = sliderRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const isInView = rect.top >= -80 && rect.bottom > 80;
      if (!isInView) return;

      if (e.key === "ArrowRight" || e.key === "ArrowDown") {
        if (slide < total - 1) {
          e.preventDefault();
          nextSlide();
        }
      } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
        if (slide > 0) {
          e.preventDefault();
          prevSlide();
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [slide, total, nextSlide, prevSlide]);

  return (
    <section
      id="top"
      ref={sliderRef}
      className="hero-slider hs-root"
      aria-label="Portfolio showcase"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      onMouseDown={handleMouseDown}
      onMouseUp={handleMouseUp}
    >
      <CurtainCanvas />
      {slide === 0 && (
        <>
          <div className="hero-year-mark" aria-label="2026">
            <span>2026</span>
          </div>
          <div className="hero-brand-mark" aria-label="Quatro">
            <span>QUATRO</span>
          </div>
        </>
      )}

      {/* ── Slide 0: Brand / Team Portfolio Landing (First Part) ── */}
      <div className={`hero-slide hero-brand-slide ${slide === 0 ? "is-active" : ""}`}>
        <div className="hs-grid-bg" aria-hidden="true" />
        <div className="hero-brand-spotlight" aria-hidden="true" />

        {/* 4 Floating 3D Tools */}
        <span className="hero-tool ai-badge" aria-label="Adobe Illustrator">
          <Image
            src="/images/tools/illustrator.png"
            alt="Adobe Illustrator"
            width={220}
            height={220}
            priority
          />
        </span>
        <span className="hero-tool figma-badge" aria-label="Figma">
          <Image
            src="/images/tools/figma.png"
            alt="Figma"
            width={220}
            height={220}
            priority
          />
        </span>
        <span className="hero-tool canva-badge" aria-label="Canva">
          <Image
            src="/images/tools/canva.png"
            alt="Canva"
            width={220}
            height={220}
            priority
          />
        </span>
        <span className="hero-tool ps-badge" aria-label="Adobe Photoshop">
          <Image
            src="/images/tools/photoshop.png"
            alt="Adobe Photoshop"
            width={220}
            height={220}
            priority
          />
        </span>

        {/* Center Typographic Lockup */}
        <div className="hero-brand-lockup">
          <span className="hero-team-tag">QUATRO</span>
          <h1 className="hero-wordmark" aria-label="Quatro Portfolio">
            <span className="hero-word hero-word-1">PORTFOLIO</span>
            <span className="hero-word hero-word-2">PORTFOLIO</span>
            <span className="hero-word hero-word-3">PORTFOLIO</span>
          </h1>
        </div>
      </div>

      {/* ── Slides 1..4: Individual Team Members ── */}
      {members.map((member, index) => (
        <article
          className={`hero-slide hero-member-slide ${slide === index + 1 ? "is-active" : ""}`}
          key={member.id}
          aria-hidden={slide !== index + 1}
        >
          <div className="hs-grid-bg" aria-hidden="true" />
          <div className="hero-blue-wash" aria-hidden="true" />
          <div className="hero-member-copy">
            <h2>
              <span>{member.firstName}</span>
              <strong>{member.lastName}</strong>
            </h2>
            <p className="hero-member-roles">
              {(member.roleBadges || [member.role]).map((badge, i) => (
                <span key={badge}>
                  {i > 0 && <span className="hero-role-sep" aria-hidden="true">|</span>}
                  {badge}
                </span>
              ))}
            </p>
            <span>{member.shortBio || member.bio}</span>
            <button
              suppressHydrationWarning
              type="button"
              className="hero-member-btn"
              onClick={() => setProfileMember(member)}
            >
              <span>See works</span>
              <span className="hero-btn-arrow" aria-hidden="true">→</span>
            </button>
          </div>
          <div className="hero-member-photo">
            <Image
              src={member.photo}
              alt={`${member.firstName} ${member.lastName}`}
              fill
              className={`hero-portrait hero-portrait-${member.id}`}
              sizes="(max-width: 760px) 87vw, 65vw"
              style={{ objectFit: "contain", objectPosition: "bottom right" }}
              unoptimized
              priority={slide === index + 1}
            />
          </div>
        </article>
      ))}

      {/* ── 5 Pagination Dots (1 = Team Portfolio, 2..5 = Members) ── */}
      <div className="hero-dots" role="tablist" aria-label="Portfolio slides">
        {Array.from({ length: total }).map((_, index) => (
          <button
            key={index}
            suppressHydrationWarning
            type="button"
            className={slide === index ? "is-active" : ""}
            onClick={() => goTo(index)}
            aria-label={index === 0 ? "Team Portfolio" : `${members[index - 1]?.name}`}
            aria-selected={slide === index}
            role="tab"
          />
        ))}
      </div>

      {profileMember !== null && (
        <MemberDialog
          member={profileMember}
          onClose={() => setProfileMember(null)}
          onSelectMember={(next) => setProfileMember(next)}
        />
      )}
    </section>
  );
}
