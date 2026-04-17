import useEmblaCarousel from "embla-carousel-react";
import { useCallback, useEffect, useRef, useState } from "react";

import { cn } from "@/lib/utils";

// ── Types ────────────────────────────────────────────────────────
interface Achievement {
  id: number;
  icon: string;
  category: string;
  stat: string;
  title: string;
  description: string;
  color: string;
  bgGradient: string;
  /** Hero image on the card panel (from `public/assets`). */
  imageSrc: string;
  imageAlt: string;
}

interface StatItem {
  value: string;
  label: string;
  color: string;
  numericEnd: number;
  prefix: string;
  suffix: string;
}

// ── Gradient panels — soft tones matching each card's accent color ─
const achievements: Achievement[] = [
  {
    id: 1,
    icon: "🏛️",
    category: "INSTITUTIONAL LEADERSHIP",
    stat: "80+ Institutions",
    title: "Institutional Expansion Leader",
    description:
      "Led the growth of MIT Group from a single institute into a multi-disciplinary ecosystem of 80+ institutions and universities across India.",
    color: "#522d7e",
    bgGradient:
      "linear-gradient(135deg, #f0e8ff 0%, #ddd0f5 50%, #cdbcee 100%)",
    imageSrc:
      "/assets/expansion_engineering_education-1bj50SkYXCbmUw3SIiNndz-W6JqRos9eM.jpg",
    imageAlt: "Engineering and institutional expansion",
  },
  {
    id: 2,
    icon: "🎓",
    category: "UNIVERSITY FOUNDING",
    stat: "2015–16",
    title: "Founder of MIT ADT University",
    description:
      "Played a pivotal role in establishing MIT Art, Design & Technology University (2015–16), introducing a unique model integrating art, design, and technology.",
    color: "#ed8040",
    bgGradient:
      "linear-gradient(135deg, #fff0e6 0%, #ffdec7 50%, #ffd0b0 100%)",
    imageSrc:
      "/assets/mit_adt_university_established-1RLEJm1KuR1WAjIe8rhlu-n465sqIHGN_.jpg",
    imageAlt: "MIT ADT University campus and founding milestone",
  },
  {
    id: 3,
    icon: "🌿",
    category: "CAMPUS DEVELOPMENT",
    stat: "125 Acres",
    title: "125-Acre Landmark Campus Development",
    description:
      "Instrumental in acquiring and developing the Raj Kapoor land, now the flagship MIT ADT University campus.",
    color: "#70b285",
    bgGradient:
      "linear-gradient(135deg, #e8f5ee 0%, #d4eddf 50%, #c5e8d2 100%)",
    imageSrc: "/assets/MIT-Front-f2317413-dfc9-49ec-9445-9ca5d887d306.png",
    imageAlt: "MIT ADT University front campus view",
  },
  {
    id: 4,
    icon: "📚",
    category: "HOLISTIC EDUCATION",
    stat: "Pancha Kosha",
    title: "Pioneer in Holistic Education",
    description:
      "Conceptualized and implemented the Pancha Kosha-based holistic education model, integrating physical, emotional, intellectual, and spiritual development.",
    color: "#522d7e",
    bgGradient:
      "linear-gradient(135deg, #ece4fc 0%, #d9cff5 50%, #c8baee 100%)",
    imageSrc:
      "/assets/Visionary_Education_Architect-6656e3f5-9b0f-4a73-a41f-b195fc54898b.png",
    imageAlt: "Visionary education and holistic learning",
  },
  {
    id: 5,
    icon: "🔬",
    category: "MULTIDISCIPLINARY",
    stat: "5+ Domains",
    title: "Architect of Multidisciplinary Learning",
    description:
      "Introduced future-ready domains including Marine Engineering, Food Technology, AI & Data Science, and Quantum Computing.",
    color: "#ed8040",
    bgGradient:
      "linear-gradient(135deg, #fef0e4 0%, #fddec4 50%, #fccfaa 100%)",
    imageSrc:
      "/assets/academic_diversification-1cWrfBNCjoMtxpURP8yY9eztqZzL3cE99.jpg",
    imageAlt: "Academic diversification and multidisciplinary programs",
  },
  {
    id: 6,
    icon: "💡",
    category: "INNOVATION",
    stat: "₹10 Cr Grant",
    title: "Innovation Ecosystem Builder",
    description:
      "Established Atal Innovation Center (₹10 Cr NITI Aayog grant), fostering startups, research, and entrepreneurship culture.",
    color: "#70b285",
    bgGradient:
      "linear-gradient(135deg, #edf5ea 0%, #d6ecd9 50%, #c3e4c8 100%)",
    imageSrc:
      "/assets/Innovation_Entrepreneurship-517c8606-28fc-4edb-876e-d8b9524c9000.png",
    imageAlt: "Innovation and entrepreneurship ecosystem",
  },
  {
    id: 7,
    icon: "🏛️",
    category: "NATIONAL POLICY",
    stat: "NEP Aligned",
    title: "Policy & National Education Leader",
    description:
      "As Sr. VP of EPSI, contributed to national education policy dialogue and alignment with NEP, influencing higher education reforms in India.",
    color: "#522d7e",
    bgGradient:
      "linear-gradient(135deg, #eee6ff 0%, #dbd2f7 50%, #c9bef0 100%)",
    imageSrc:
      "/assets/Policy_National_Contribution-ee7078e8-711b-4985-a3e8-1bc6a036fc37.png",
    imageAlt: "National policy and education contribution",
  },
  {
    id: 8,
    icon: "🏆",
    category: "GLOBAL RECOGNITION",
    stat: "UNESCO Award",
    title: "Global Recognition in Engineering Education",
    description:
      "Recipient of UNESCO UICEE Diamond Award (2004) for pioneering research integrating Vedic mathematics with modern engineering.",
    color: "#ed8040",
    bgGradient:
      "linear-gradient(135deg, #fff3ea 0%, #fde0c9 50%, #fcd0b0 100%)",
    imageSrc:
      "/assets/global_recognition-1D90PcInbTbmQxCGsE8uUiX4aepqEom5h.jpg",
    imageAlt: "Global recognition in engineering education",
  },
  {
    id: 9,
    icon: "⚖️",
    category: "LEGAL LEADERSHIP",
    stat: "150+ Cases",
    title: "Legal & Strategic Leadership",
    description:
      "Successfully handled 150+ legal cases, safeguarding institutional interests and ensuring student-centric decisions.",
    color: "#70b285",
    bgGradient:
      "linear-gradient(135deg, #e4f2ea 0%, #cce9d5 50%, #b8e2c5 100%)",
    imageSrc:
      "/assets/leadership_challenging_times-1olWf1Qwj1-2QignX1DaNI3nf_nsD3P01.jpg",
    imageAlt: "Leadership during challenging times",
  },
  {
    id: 10,
    icon: "🏫",
    category: "GOVERNANCE",
    stat: "15 Years",
    title: "Academic & Governance Excellence",
    description:
      "Served 15 years in Senate & Management Council of Savitribai Phule Pune University, contributing to academic planning and governance.",
    color: "#522d7e",
    bgGradient:
      "linear-gradient(135deg, #f3e8ff 0%, #e0d0f8 50%, #cebef0 100%)",
    imageSrc:
      "/assets/vice_chancellor_leadership-1bR_q5x-S1mYUMNwxpFQw9Uub3NIgB1FT.jpg",
    imageAlt: "University leadership and governance",
  },
  {
    id: 11,
    icon: "🏗️",
    category: "INSTITUTION BUILDER",
    stat: "4+ Institutes",
    title: "Builder of Specialized Institutions",
    description:
      "Established key institutes including MIMER Medical College, MIT Women's Engineering College, MANET, and MIT College of Food Technology & Management.",
    color: "#ed8040",
    bgGradient:
      "linear-gradient(135deg, #feeee0 0%, #fcdcc2 50%, #fbcca8 100%)",
    imageSrc:
      "/assets/specialized_education_growth-1J1Facjwntn6oH5UeTkC2nZzikO38CCyc.jpg",
    imageAlt: "Specialized institutions and education growth",
  },
  {
    id: 12,
    icon: "🌟",
    category: "EDUCATION VISION",
    stat: "Ed for Life",
    title: "Visionary of Education + Innovation Integration",
    description:
      'Championed the philosophy of "Education for Life", blending technology, innovation, values, and societal impact into a unified ecosystem.',
    color: "#70b285",
    bgGradient:
      "linear-gradient(135deg, #e8f5ee 0%, #d0eada 50%, #bce0c9 100%)",
    imageSrc:
      "/assets/GlobalExposureThoughtLeadership-718adf94-84ca-48aa-b808-75a12d50cc5f.png",
    imageAlt: "Global exposure and thought leadership in education",
  },
];

const stats: StatItem[] = [
  {
    value: "80+",
    label: "Institutions Built",
    color: "#ed8040",
    numericEnd: 80,
    prefix: "",
    suffix: "+",
  },
  {
    value: "125",
    label: "Acres Campus",
    color: "#70b285",
    numericEnd: 125,
    prefix: "",
    suffix: "",
  },
  {
    value: "150+",
    label: "Legal Cases Won",
    color: "#522d7e",
    numericEnd: 150,
    prefix: "",
    suffix: "+",
  },
  {
    value: "₹10 Cr",
    label: "NITI Aayog Grant",
    color: "#ed8040",
    numericEnd: 10,
    prefix: "₹",
    suffix: " Cr",
  },
];

// ── Carousel slide widths: 1 → 2 → 3 → 4 visible cards (max 4) ─────
const ACHIEVEMENT_SLIDE_STYLE = `
  .achievement-slide { flex: 0 0 100%; min-width: 0; box-sizing: border-box; }
  @media (min-width: 640px) {
    .achievement-slide {
      flex: 0 0 calc((100% - 1 * clamp(0.75rem, 1.5vw, 1.25rem)) / 2);
    }
  }
  @media (min-width: 768px) {
    .achievement-slide {
      flex: 0 0 calc((100% - 2 * clamp(0.75rem, 1.5vw, 1.25rem)) / 3);
    }
  }
  @media (min-width: 1024px) {
    .achievement-slide {
      flex: 0 0 calc((100% - 3 * clamp(0.75rem, 1.5vw, 1.25rem)) / 4);
    }
  }
`;

type AccentColor = "orange" | "green" | "purple";

const borderAccent: Record<AccentColor, string> = {
  orange: "border-t-brand-orange",
  green: "border-t-brand-green",
  purple: "border-t-brand-purple",
};

const glowHover: Record<AccentColor, string> = {
  orange: "hover:shadow-[0_8px_32px_rgba(237,128,64,0.18)]",
  green: "hover:shadow-[0_8px_32px_rgba(112,178,133,0.18)]",
  purple: "hover:shadow-[0_8px_32px_rgba(82,45,126,0.22)]",
};

function accentFromAchievementColor(hex: string): AccentColor {
  const h = hex.toLowerCase().trim();
  if (h === "#70b285" || h.includes("70b285")) return "green";
  if (h === "#ed8040" || h.includes("ed8040")) return "orange";
  return "purple";
}

// ── Carousel controls ─────────────────────────────────────────────
function CarouselArrow({
  direction,
  onClick,
  disabled,
  label,
}: {
  direction: "prev" | "next";
  onClick: () => void;
  disabled: boolean;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      data-ocid={`achievements-carousel-${direction}`}
      style={{
        background: disabled ? "rgba(237,128,64,0.12)" : "#ed8040",
        color: disabled ? "#ed804066" : "#ffffff",
        border: `2px solid ${disabled ? "#ed804030" : "#ed8040"}`,
        borderRadius: "50%",
        width: "clamp(40px, 3.2vw, 56px)",
        height: "clamp(40px, 3.2vw, 56px)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        cursor: disabled ? "not-allowed" : "pointer",
        transition: "background 0.25s ease, transform 0.2s ease",
        flexShrink: 0,
        boxShadow: disabled ? "none" : "0 4px 16px rgba(237,128,64,0.3)",
      }}
      onMouseEnter={(e) => {
        if (!disabled)
          (e.currentTarget as HTMLButtonElement).style.transform =
            "scale(1.08)";
      }}
      onMouseLeave={(e) => {
        (e.currentTarget as HTMLButtonElement).style.transform = "scale(1)";
      }}
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        style={{
          width: "clamp(16px, 1.4vw, 22px)",
          height: "clamp(16px, 1.4vw, 22px)",
        }}
        aria-hidden="true"
      >
        {direction === "prev" ? (
          <polyline points="15 18 9 12 15 6" />
        ) : (
          <polyline points="9 6 15 12 9 18" />
        )}
      </svg>
    </button>
  );
}

function AchievementCarouselDots({
  emblaApi,
}: {
  emblaApi: ReturnType<typeof useEmblaCarousel>[1];
}) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [scrollSnaps, setScrollSnaps] = useState<number[]>([]);

  useEffect(() => {
    if (!emblaApi) return;
    setScrollSnaps(emblaApi.scrollSnapList());
    setSelectedIndex(emblaApi.selectedScrollSnap());

    const onSelect = () => setSelectedIndex(emblaApi.selectedScrollSnap());
    const onReInit = () => {
      setScrollSnaps(emblaApi.scrollSnapList());
      setSelectedIndex(emblaApi.selectedScrollSnap());
    };
    emblaApi.on("select", onSelect);
    emblaApi.on("reInit", onReInit);
    return () => {
      emblaApi.off("select", onSelect);
      emblaApi.off("reInit", onReInit);
    };
  }, [emblaApi]);

  if (scrollSnaps.length <= 1) return null;

  return (
    <div
      className="flex justify-center items-center mt-6"
      style={{ gap: "clamp(5px, 0.6vw, 8px)" }}
      role="tablist"
      aria-label="Key achievements carousel position"
    >
      {scrollSnaps.map((snap, index) => (
        <button
          key={snap}
          type="button"
          role="tab"
          aria-selected={index === selectedIndex}
          aria-label={`Go to achievement slide ${index + 1}`}
          onClick={() => emblaApi?.scrollTo(index)}
          style={{
            width:
              index === selectedIndex
                ? "clamp(20px, 1.8vw, 28px)"
                : "clamp(7px, 0.6vw, 9px)",
            height: "clamp(7px, 0.6vw, 9px)",
            borderRadius: "9999px",
            border: "none",
            cursor: "pointer",
            padding: 0,
            transition: "all 0.3s cubic-bezier(0.25,0.46,0.45,0.94)",
            background:
              index === selectedIndex ? "#522d7e" : "rgba(82,45,126,0.28)",
          }}
        />
      ))}
    </div>
  );
}

// ── AnimatedCounter ───────────────────────────────────────────────
function AnimatedCounter({
  stat,
  trigger,
}: {
  stat: StatItem;
  trigger: boolean;
}) {
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    if (!trigger) return;
    let start = 0;
    const duration = 1800;
    const step = 16;
    const increment = stat.numericEnd / (duration / step);
    const timer = setInterval(() => {
      start += increment;
      if (start >= stat.numericEnd) {
        setDisplay(stat.numericEnd);
        clearInterval(timer);
      } else {
        setDisplay(Math.floor(start));
      }
    }, step);
    return () => clearInterval(timer);
  }, [trigger, stat.numericEnd]);

  return (
    <span>
      {stat.prefix}
      {display}
      {stat.suffix}
    </span>
  );
}

// ── Achievement card (Biography chapter-style, vertical) ─────────
function AchievementChapterCard({
  item,
  index,
  visible,
}: {
  item: Achievement;
  index: number;
  visible: boolean;
}) {
  const accent = accentFromAchievementColor(item.color);

  return (
    <article
      data-ocid={`achievement-card-${item.id}`}
      className={cn(
        "achievement-card group relative flex h-full min-h-0 w-full flex-col overflow-hidden rounded-xl border border-border bg-card",
        "border-t-4 shadow-card transition-all duration-300 hover:-translate-y-1",
        borderAccent[accent],
        glowHover[accent],
      )}
      style={{
        opacity: visible ? 1 : 0,
        transform: visible ? "translateY(0)" : "translateY(12px)",
        transitionDelay: visible ? `${Math.min(index * 45, 400)}ms` : "0ms",
        transitionProperty: "opacity, transform, box-shadow",
        transitionDuration: "0.55s",
        transitionTimingFunction: "cubic-bezier(0.16, 1, 0.3, 1)",
      }}
    >
      <div className="relative w-full flex-shrink-0 overflow-hidden fluid-chapter-img">
        <img
          src={item.imageSrc}
          alt={item.imageAlt}
          width={400}
          height={220}
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover object-center transition-transform duration-400 group-hover:scale-105"
        />
        <div
          className="absolute bottom-0 left-0 right-0 h-0.5 opacity-60"
          style={{ background: item.color }}
          aria-hidden="true"
        />
        <div className="absolute left-2.5 top-2.5 flex max-w-[calc(100%-1rem)] flex-col gap-1.5">
          <span
            className="inline-flex max-w-full items-center gap-1 rounded-full px-2.5 py-1 font-display text-[11px] font-bold text-white shadow-sm"
            style={{ background: item.color, opacity: 0.92 }}
          >
            <span className="shrink-0" aria-hidden="true">
              {item.icon}
            </span>
            <span className="truncate">{item.stat}</span>
          </span>
        </div>
      </div>

      <div className="fluid-card-p-lg flex min-h-0 flex-1 flex-col gap-2">
        <span
          className="fluid-achievement-category font-bold uppercase tracking-[0.14em]"
          style={{ color: item.color }}
        >
          {item.category}
        </span>
        <h3 className="heading-display fluid-card-title line-clamp-2 font-bold leading-snug text-foreground">
          {item.title}
        </h3>
        <p className="fluid-card-desc line-clamp-4 flex-1 leading-relaxed text-muted-foreground">
          {item.description}
        </p>
      </div>
    </article>
  );
}

// ── Main Component ────────────────────────────────────────────────
export default function KeyAchievements() {
  const sectionRef = useRef<HTMLElement>(null);
  const statsRef = useRef<HTMLDivElement>(null);
  const [cardsVisible, setCardsVisible] = useState(false);
  const [statsVisible, setStatsVisible] = useState(false);
  const [titleVisible, setTitleVisible] = useState(false);
  const [prevDisabled, setPrevDisabled] = useState(true);
  const [nextDisabled, setNextDisabled] = useState(false);

  const [emblaRef, emblaApi] = useEmblaCarousel({
    align: "start",
    slidesToScroll: 1,
    loop: false,
  });

  const updateCarouselButtons = useCallback(() => {
    if (!emblaApi) return;
    setPrevDisabled(!emblaApi.canScrollPrev());
    setNextDisabled(!emblaApi.canScrollNext());
  }, [emblaApi]);

  useEffect(() => {
    if (!emblaApi) return;
    updateCarouselButtons();
    emblaApi.on("select", updateCarouselButtons);
    emblaApi.on("reInit", updateCarouselButtons);
    return () => {
      emblaApi.off("select", updateCarouselButtons);
      emblaApi.off("reInit", updateCarouselButtons);
    };
  }, [emblaApi, updateCarouselButtons]);

  const scrollPrev = useCallback(() => emblaApi?.scrollPrev(), [emblaApi]);
  const scrollNext = useCallback(() => emblaApi?.scrollNext(), [emblaApi]);

  useEffect(() => {
    const observers: IntersectionObserver[] = [];

    // Fallback: ensure everything becomes visible after a short delay
    // in case IntersectionObserver never fires (e.g. element already in view
    // before observer attaches, or reduced-motion / off-screen quirks).
    const fallback = setTimeout(() => {
      setTitleVisible(true);
      setCardsVisible(true);
      setStatsVisible(true);
    }, 600);

    const titleObs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setTitleVisible(true);
          titleObs.disconnect();
        }
      },
      { threshold: 0, rootMargin: "0px 0px 0px 0px" },
    );
    if (sectionRef.current) titleObs.observe(sectionRef.current);
    observers.push(titleObs);

    const cardsObs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setCardsVisible(true);
          cardsObs.disconnect();
        }
      },
      { threshold: 0, rootMargin: "0px 0px 0px 0px" },
    );
    if (sectionRef.current) cardsObs.observe(sectionRef.current);
    observers.push(cardsObs);

    const statsObs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setStatsVisible(true);
          statsObs.disconnect();
        }
      },
      { threshold: 0, rootMargin: "0px 0px 0px 0px" },
    );
    if (statsRef.current) statsObs.observe(statsRef.current);
    observers.push(statsObs);

    return () => {
      clearTimeout(fallback);
      for (const o of observers) o.disconnect();
    };
  }, []);

  useEffect(() => {
    if (cardsVisible) emblaApi?.reInit();
  }, [cardsVisible, emblaApi]);

  return (
    <section
      id="achievements"
      ref={sectionRef}
      className="relative fluid-section-py overflow-hidden"
      style={{
        background:
          "linear-gradient(160deg, #f8f5ff 0%, #fdf9f5 50%, #f5fbf7 100%)",
      }}
    >
      {/* Decorative top border */}
      <div
        className="absolute top-0 left-0 right-0 h-1"
        style={{
          background:
            "linear-gradient(90deg, #522d7e, #ed8040, #70b285, #ed8040, #522d7e)",
        }}
        aria-hidden="true"
      />

      {/* Subtle background orbs */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          backgroundImage:
            "radial-gradient(circle at 20% 30%, rgba(82,45,126,0.04) 0%, transparent 50%), radial-gradient(circle at 80% 70%, rgba(237,128,64,0.04) 0%, transparent 50%), radial-gradient(circle at 50% 50%, rgba(112,178,133,0.03) 0%, transparent 60%)",
        }}
        aria-hidden="true"
      />

      <style>{ACHIEVEMENT_SLIDE_STYLE}</style>

      <div className="relative z-10 max-w-7xl 3xl:max-w-8xl 4xl:max-w-9xl 5xl:max-w-10xl mx-auto px-4 sm:px-6 lg:px-8 3xl:px-16 4xl:px-20 5xl:px-24">
        {/* Section Header */}
        <div
          className="text-center mb-14 achievements-header-wrapper"
          style={{
            opacity: titleVisible ? 1 : 0,
            transform: titleVisible ? "translateY(0)" : "translateY(24px)",
            transition:
              "opacity 0.7s ease, transform 0.7s cubic-bezier(0.16,1,0.3,1)",
          }}
        >
          <span
            className="inline-block fluid-section-label font-semibold tracking-[0.15em] uppercase mb-3 px-3 py-1 rounded-full"
            style={{
              background: "rgba(237,128,64,0.1)",
              border: "1px solid rgba(237,128,64,0.3)",
              color: "#ed8040",
              fontFamily: "var(--font-body)",
              maxWidth: "100%",
              wordBreak: "break-word",
            }}
          >
            Legacy &amp; Impact
          </span>
          <h2 className="heading-display fluid-section-heading mb-4 achievements-heading-inline">
            <span className="heading-line-dark" style={{ color: "#1a1a2e" }}>
              Key{" "}
            </span>
            <span className="heading-line-orange" style={{ color: "#ed8040" }}>
              Achievements
            </span>
          </h2>
          <p
            className="fluid-section-intro max-w-full sm:max-w-xl mx-auto px-2 sm:px-0"
            style={{
              color: "#5a4a72",
              fontFamily: "var(--font-body)",
            }}
          >
            Milestones that define impact, leadership, and legacy
          </p>
          {/* Underline accent */}
          <div className="flex justify-center mt-5 gap-1.5">
            <div
              className="h-1 w-16 rounded-full"
              style={{ background: "#522d7e" }}
            />
            <div
              className="h-1 w-8 rounded-full"
              style={{ background: "#ed8040" }}
            />
            <div
              className="h-1 w-4 rounded-full"
              style={{ background: "#70b285" }}
            />
          </div>
        </div>

        {/* Stat Counters */}
        <div
          ref={statsRef}
          className="grid grid-cols-2 md:grid-cols-4 fluid-grid-gap mb-14"
        >
          {stats.map((stat, i) => (
            <div
              key={stat.label}
              data-ocid={`stat-${i}`}
              className="relative rounded-2xl fluid-card-p text-center overflow-hidden"
              style={{
                background: "#ffffff",
                border: `2px solid ${stat.color}30`,
                boxShadow: "0 2px 12px rgba(0,0,0,0.06)",
                opacity: statsVisible ? 1 : 0,
                transform: statsVisible ? "translateY(0)" : "translateY(20px)",
                transition: `opacity 0.6s ease ${i * 0.1}s, transform 0.6s cubic-bezier(0.16,1,0.3,1) ${i * 0.1}s`,
              }}
            >
              <div
                className="absolute inset-0 rounded-2xl"
                style={{
                  background: `radial-gradient(circle at center, ${stat.color}06, transparent 70%)`,
                }}
                aria-hidden="true"
              />
              <div
                className="fluid-achievement-counter font-black mb-1 relative z-10"
                style={{ color: stat.color, fontFamily: "var(--font-display)" }}
              >
                <AnimatedCounter stat={stat} trigger={statsVisible} />
              </div>
              <p
                className="fluid-achievement-counter-label font-medium tracking-wide uppercase relative z-10"
                style={{
                  color: "#5a4a72",
                  fontFamily: "var(--font-body)",
                }}
              >
                {stat.label}
              </p>
            </div>
          ))}
        </div>

        {/* Achievement cards — Biography-style vertical cards in Embla slider */}
        <div
          className="flex items-center"
          style={{ gap: "clamp(10px, 1.2vw, 20px)" }}
          data-ocid="achievements-carousel-wrapper"
        >
          <CarouselArrow
            direction="prev"
            onClick={scrollPrev}
            disabled={prevDisabled}
            label="Previous achievements"
          />

          <div
            ref={emblaRef}
            className="min-w-0 flex-1 overflow-hidden"
            data-ocid="achievements-carousel"
          >
            <div
              className="flex h-full items-stretch"
              style={{
                gap: "clamp(0.75rem, 1.5vw, 1.25rem)",
              }}
            >
              {achievements.map((item, index) => (
                <div key={item.id} className="achievement-slide flex h-auto">
                  <AchievementChapterCard
                    item={item}
                    index={index}
                    visible={cardsVisible}
                  />
                </div>
              ))}
            </div>
          </div>

          <CarouselArrow
            direction="next"
            onClick={scrollNext}
            disabled={nextDisabled}
            label="Next achievements"
          />
        </div>

        <AchievementCarouselDots emblaApi={emblaApi} />
      </div>

      {/* Decorative bottom border */}
      <div
        className="absolute bottom-0 left-0 right-0 h-px"
        style={{
          background:
            "linear-gradient(90deg, transparent, #522d7e40, transparent)",
        }}
        aria-hidden="true"
      />
    </section>
  );
}
