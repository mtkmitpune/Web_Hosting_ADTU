import { useEffect, useRef, useState } from "react";

import earlyCareerImg from "/assets/early_carrer-019d801d-471d-77eb-9043-349c129b7217.jpg";
// Import images as ES modules so Vite hashes and bundles them correctly
import earlyLifeImg from "/assets/earlylife_roots-019d801d-4a48-7240-8de1-b622f5f239e5.jpg";
import educationImg from "/assets/education_journey-019d801d-48e4-71ee-a616-8f92df2704af.jpg";
import infrastructureImg from "/assets/infrastructure_expansion-019d801d-47fe-72b9-a632-d032bbbfc6d4.jpg";
import institutionImg from "/assets/institution_builder-019d801d-4842-715b-8fc0-ebb00399df73.jpg";
import legacyImg from "/assets/legacy_family_influence-019d801d-480c-711a-9593-d022c022fe90.jpg";

const ACCENT_COLORS = ["#ed8040", "#70b285", "#522d7e"] as const;

const JOURNEY_CARDS = [
  {
    title: "Early Life & Roots",
    description:
      "Born into a family steeped in academic tradition, Dr. Karad's early years in Maharashtra shaped his lifelong commitment to education and service.",
    image: earlyLifeImg,
  },
  {
    title: "Education Journey",
    description:
      "A distinguished academic path through engineering and management laid the foundation for Dr. Karad's visionary approach to institution-building.",
    image: educationImg,
  },
  {
    title: "Early Career",
    description:
      "Dr. Karad's early professional years were marked by community engagement, tree-planting drives, and grassroots initiatives that instilled a spirit of service.",
    image: earlyCareerImg,
  },
  {
    title: "Institution Builder",
    description:
      "From a single institute to a sprawling ecosystem of 80+ institutions, Dr. Karad's relentless vision transformed the face of higher education in India.",
    image: institutionImg,
  },
  {
    title: "Infrastructure Expansion",
    description:
      "Leading the ambitious development of the 125-acre MIT ADT University campus, Dr. Karad turned visionary blueprints into world-class learning spaces.",
    image: infrastructureImg,
  },
  {
    title: "Legacy & Family Influence",
    description:
      "Guided by mentors and loved ones, Dr. Karad's personal bonds have been a source of strength, humility, and enduring inspiration throughout his journey.",
    image: legacyImg,
  },
];

// ── Journey Card (left or right) ──────────────────────────────
function JourneyCard({
  card,
  index,
  isLeft,
}: {
  card: (typeof JOURNEY_CARDS)[number];
  index: number;
  isLeft: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const accentColor = ACCENT_COLORS[index % ACCENT_COLORS.length];

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (prefersReduced) {
      setVisible(true);
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.15 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      data-ocid={`journey-card-${index}`}
      className={`journey-v-card ${isLeft ? "journey-v-card-left" : "journey-v-card-right"} ${visible ? "journey-v-card-visible" : ""}`}
      style={{ transitionDelay: `${Math.min(index * 30, 150)}ms` }}
    >
      {/* Card visual */}
      <div
        className="journey-card-v group"
        style={{ borderTop: `4px solid ${accentColor}` }}
      >
        {/* Image — explicit height, real photo */}
        <div className="journey-v-image-wrap">
          <img
            src={card.image}
            alt={card.title}
            className="journey-v-image"
            width={480}
            height={270}
          />
          {/* Number badge overlay */}
          <div className="absolute top-3 left-3">
            <span
              className="text-xs font-bold px-2.5 py-1 rounded-full text-white font-display"
              style={{ background: accentColor, opacity: 0.9 }}
            >
              {String(index + 1).padStart(2, "0")}
            </span>
          </div>
          {/* Thin accent bar at bottom of image */}
          <div
            className="absolute bottom-0 left-0 right-0 h-1 opacity-50"
            style={{ background: accentColor }}
            aria-hidden="true"
          />
        </div>

        {/* Content */}
        <div className="p-5">
          <div className="mb-2">
            <span
              className="text-[11px] font-semibold px-2.5 py-1 rounded-full font-display tracking-wide"
              style={{
                background: `${accentColor}15`,
                color: accentColor,
                border: `1px solid ${accentColor}35`,
              }}
            >
              Chapter {index + 1}
            </span>
          </div>
          <h3
            className="heading-display text-base leading-snug mb-2"
            style={{ color: "#1a1a2e", fontWeight: 600, fontSize: "17px" }}
          >
            {card.title}
          </h3>
          <p className="text-sm leading-relaxed" style={{ color: "#5a4a72" }}>
            {card.description}
          </p>
        </div>
      </div>

      {/* Connector line to spine (hidden on mobile) */}
      <div
        className="journey-v-connector hidden md:block"
        style={{ background: accentColor }}
        aria-hidden="true"
      />
    </div>
  );
}

// ── Spine Badge ───────────────────────────────────────────────
function SpineBadge({ index }: { index: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const accentColor = ACCENT_COLORS[index % ACCENT_COLORS.length];

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.5 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      data-ocid={`journey-spine-${index}`}
      className={`relative flex flex-col items-center z-10 transition-all duration-500 ${visible ? "opacity-100 scale-100" : "opacity-0 scale-75"}`}
      style={{ transitionDelay: `${Math.min(index * 30 + 80, 200)}ms` }}
    >
      {/* Number badge above dot */}
      <div
        className="absolute -top-7 left-1/2 -translate-x-1/2 whitespace-nowrap px-3 py-1 rounded-full text-xs font-bold text-white font-display tracking-wide"
        style={{ background: accentColor, fontSize: "12px" }}
      >
        {String(index + 1).padStart(2, "0")}
      </div>

      {/* Dot */}
      <div
        className="w-5 h-5 rounded-full flex items-center justify-center ring-4 ring-white"
        style={{
          background: accentColor,
          boxShadow: `0 0 0 2px ${accentColor}40`,
        }}
      >
        <div className="w-2 h-2 rounded-full bg-white" />
      </div>
    </div>
  );
}

// ── Main Component ─────────────────────────────────────────────
export default function RemarkableJourney() {
  const headingRef = useRef<HTMLDivElement>(null);
  const [headingVisible, setHeadingVisible] = useState(false);

  useEffect(() => {
    const el = headingRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setHeadingVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.3 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      id="journey"
      className="relative py-24 overflow-hidden"
      style={{ background: "#f8f8fb" }}
    >
      {/* Top accent bar */}
      <div
        className="absolute top-0 left-0 right-0 h-1"
        style={{
          background: "linear-gradient(90deg, #70b285, #ed8040, #522d7e)",
        }}
        aria-hidden="true"
      />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section heading */}
        <div
          ref={headingRef}
          data-ocid="journey-heading"
          className={`text-center mb-16 transition-all duration-700 ease-out ${headingVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}`}
        >
          <div className="flex items-center justify-center gap-3 mb-5">
            <span className="h-px w-16 bg-gradient-to-r from-transparent to-[#70b285] rounded-full" />
            <span
              className="font-semibold text-xs uppercase tracking-[0.25em] font-display"
              style={{ color: "#70b285" }}
            >
              Six Chapters
            </span>
            <span className="h-px w-16 bg-gradient-to-l from-transparent to-[#70b285] rounded-full" />
          </div>

          <h2
            className="heading-display mb-4"
            aria-label="A Legacy Forged in Remarkable Journey"
            style={{ fontSize: "clamp(2.5rem, 5vw, 3.5rem)" }}
          >
            <span className="heading-line-dark block">A Legacy</span>
            <span className="heading-line-orange block">Forged in</span>
            <span className="heading-line-green block">Remarkable Journey</span>
          </h2>

          <div
            className="w-16 h-0.5 mx-auto mb-5 rounded-full"
            style={{
              background: "linear-gradient(90deg, #ed8040, #70b285)",
            }}
            aria-hidden="true"
          />

          <p
            className="text-base sm:text-lg max-w-2xl mx-auto leading-relaxed"
            style={{ color: "#5a4a72" }}
          >
            Six defining chapters that shaped a visionary educator, builder, and
            leader dedicated to transforming lives through the power of
            knowledge.
          </p>
        </div>

        {/* Vertical alternating layout */}
        <div className="journey-v-container" data-ocid="journey-cards-grid">
          {/* Spine line */}
          <div className="journey-v-spine-line" aria-hidden="true" />

          {/* Card rows */}
          {JOURNEY_CARDS.map((card, idx) => {
            const isLeft = idx % 2 === 0;
            return (
              <div key={card.title} className="journey-v-row">
                {/* LEFT slot */}
                <div className="journey-v-slot journey-v-slot-left">
                  {isLeft && (
                    <JourneyCard card={card} index={idx} isLeft={true} />
                  )}
                </div>

                {/* SPINE CENTER */}
                <div className="journey-v-spine-col">
                  <SpineBadge index={idx} />
                </div>

                {/* RIGHT slot */}
                <div className="journey-v-slot journey-v-slot-right">
                  {!isLeft && (
                    <JourneyCard card={card} index={idx} isLeft={false} />
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
