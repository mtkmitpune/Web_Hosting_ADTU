import { CheckCircle2, Quote } from "lucide-react";

import globalExposureThoughtLeadershipImg from "/assets/GlobalExposureThoughtLeadership-718adf94-84ca-48aa-b808-75a12d50cc5f.png";
import policyNationalContributionImg from "/assets/Policy_National_Contribution-ee7078e8-711b-4985-a3e8-1bc6a036fc37.png";
import visionaryEducationArchitectImg from "/assets/Visionary_Education_Architect-6656e3f5-9b0f-4a73-a41f-b195fc54898b.png";
import aboutMitAdtPanelBg from "/assets/about-mit-adt-a29ad879-d169-4c3a-9de1-cb85a3c89550.png";
import awardsRecognitionImg from "/assets/awards_qs_iga_silver_pranab_mukherjee-d622251d.png";
// Journey chapter hero images (public/assets) — ES module imports so Vite resolves URLs
import earlyCareerImg from "/assets/early_career_lab-600807b8.png";
import earlyLifeImg from "/assets/earlylife_roots-019d801d-4a48-7240-8de1-b622f5f239e5.jpg";
import educationImg from "/assets/education_journey-019d801d-48e4-71ee-a616-8f92df2704af.jpg";
import infrastructureImg from "/assets/infrastructure_expansion-019d801d-47fe-72b9-a632-d032bbbfc6d4.jpg";
import innovationEntrepreneurshipImg from "/assets/innovation_aic_mit_adt_incubator-bb7b1e37.png";
import institutionImg from "/assets/institution_builder-019d801d-4842-715b-8fc0-ebb00399df73.jpg";
import leadershipRolesImg from "/assets/leadership_roles_mit_podium-e7b7843d.png";
import legacyImg from "/assets/legacy_family_influence-019d801d-480c-711a-9593-d022c022fe90.jpg";

/* ─── Types ──────────────────────────────────────────────── */
type AccentColor = "orange" | "green" | "purple";

interface Chapter {
  number: number;
  title: string;
  description: string;
  accent: AccentColor;
  image?: string;
  /** When set, used as the `<img>` alt; otherwise `title` is used. */
  imageAlt?: string;
}

/* ─── Chapter data ───────────────────────────────────────── */
const CHAPTERS: Chapter[] = [
  {
    number: 1,
    title: "Early Life & Roots",
    description:
      "Born on 17 April 1966 in Latur, Maharashtra, raised in a value-driven family with strong foundations in education, discipline, and service.",
    accent: "orange",
    image: earlyLifeImg,
  },
  {
    number: 2,
    title: "Educational Journey",
    description:
      "B.E. Mechanical – MIT Pune (first applicant), M.Tech – COEP, Ph.D. in Management (2009). Focused on sustainability and societal development.",
    accent: "green",
    image: educationImg,
  },
  {
    number: 3,
    title: "Legacy & Family Influence",
    description:
      "Mentored by Dr. Vishwanath D. Karad, carrying forward a legacy that shaped private education in Maharashtra.",
    accent: "purple",
    image: legacyImg,
  },
  {
    number: 4,
    title: "Early Career",
    description:
      "Started as Lecturer (1988), progressing to Professor and academic leader with deep grassroots experience in education.",
    accent: "orange",
    image: earlyCareerImg,
    imageAlt:
      "Dr. Mangesh Karad with colleagues around a lab bench reviewing electronics and teaching aids, technical posters on the wall behind them",
  },
  {
    number: 5,
    title: "Institution Builder",
    description:
      "Established and expanded multiple institutions: Engineering, Medical, Management, MIT Kothrud Campus Pune and MIT ADT University.",
    accent: "green",
    image: institutionImg,
  },
  {
    number: 6,
    title: "Infrastructure & Expansion",
    description:
      "Led major developments including the 125-acre MIT ADT campus (Raj Kapoor land). Large-scale infrastructure, institutional planning and worlds largest Dom",
    accent: "purple",
    image: infrastructureImg,
  },
  {
    number: 7,
    title: "Leadership Roles",
    description:
      "Executive President – MIT ADT University · Vice President & Trustee – MAEER · Senior VP – EPSI · President – PERA.",
    accent: "orange",
    image: leadershipRolesImg,
    imageAlt:
      "Dr. Mangesh Karad speaking at a podium decorated with marigolds, MIT Art Design & Technology University logo on the backdrop",
  },
  {
    number: 8,
    title: "Visionary Education Architect",
    description:
      "Pioneered the Art + Design + Technology model, Holistic education (Pancha Kosha), and a Multidisciplinary learning ecosystem.",
    accent: "green",
    image: visionaryEducationArchitectImg,
    imageAlt:
      "Team reviewing architectural blueprints at a table on a project site, including a leader in a striped shirt pointing at the plans",
  },
  {
    number: 9,
    title: "Innovation & Entrepreneurship",
    description:
      "Established the Atal Innovation Center (₹10 Cr grant). Focus on startups, research & future-ready programs.",
    accent: "purple",
    image: innovationEntrepreneurshipImg,
    imageAlt:
      "Dr. Mangesh Karad with the team at the AIC-MIT ADT Incubator Forum, Atal Incubation Centre, supported by NITI Aayog",
  },
  {
    number: 10,
    title: "Policy & National Contribution",
    description:
      "EPSI leadership. Government advisory roles. Alignment with NEP & higher education reforms.",
    accent: "orange",
    image: policyNationalContributionImg,
    imageAlt:
      "Award presentation on stage: a plaque is exchanged between two leaders wearing ceremonial sashes, with sponsor logos including MIT ADT University on the screen behind them",
  },
  {
    number: 11,
    title: "Global Exposure & Thought Leadership",
    description:
      "Participated in global forums (NAFSA, UNESCO platforms), bringing international perspectives to Indian education.",
    accent: "green",
    image: globalExposureThoughtLeadershipImg,
    imageAlt:
      "Dr. Mangesh Karad in conversation with Dr. A. P. J. Abdul Kalam outdoors, both wearing tricolor stoles at a public gathering",
  },
  {
    number: 12,
    title: "Awards & Recognition",
    description:
      "UNESCO UICEE Diamond Award (2004) · Maharashtra IT Award (2010) · Excellence & Pride Awards. Recognized for innovation in education and leadership impact.",
    accent: "purple",
    image: awardsRecognitionImg,
    imageAlt:
      "Dr. Mangesh Karad receiving a QS I-GAUGE Silver rating award for MIT College of Engineering from the former President of India, Hon'ble Shri Pranab Mukherjee",
  },
];

const STATS = [
  { value: "35+", label: "Years of Academic Leadership" },
  { value: "150+", label: "Legal Challenges Navigated" },
  { value: "₹10 Cr", label: "Atal Innovation Grant" },
];

const PILLARS = [
  { label: "Technology + Creativity" },
  { label: "Science + Spirituality" },
  { label: "Education + Innovation" },
];

const MISSIONS = [
  "Holistic development (Pancha Kosha model)",
  "Innovation-driven entrepreneurship",
  "Global outlook with strong Indian values",
];

/* ─── Accent helpers ─────────────────────────────────────── */
const borderAccent: Record<AccentColor, string> = {
  orange: "border-t-brand-orange",
  green: "border-t-brand-green",
  purple: "border-t-brand-purple",
};

const numColor: Record<AccentColor, string> = {
  orange: "text-brand-orange",
  green: "text-brand-green",
  purple: "text-brand-purple",
};

const glowHover: Record<AccentColor, string> = {
  orange: "hover:shadow-[0_8px_32px_rgba(237,128,64,0.18)]",
  green: "hover:shadow-[0_8px_32px_rgba(112,178,133,0.18)]",
  purple: "hover:shadow-[0_8px_32px_rgba(82,45,126,0.22)]",
};

const accentHex: Record<AccentColor, string> = {
  orange: "#ed8040",
  green: "#70b285",
  purple: "#522d7e",
};

/* ─── ChapterCard ────────────────────────────────────────── */
function ChapterCard({ chapter }: { chapter: Chapter }) {
  return (
    <article
      className={[
        "relative overflow-hidden rounded-xl bg-card border border-border border-t-4",
        borderAccent[chapter.accent],
        glowHover[chapter.accent],
        "transition-all duration-300 hover:-translate-y-1 shadow-card",
        "flex flex-col h-full",
      ].join(" ")}
      data-ocid={`bio-chapter-${chapter.number}`}
    >
      {/* Hero image for chapters with photography */}
      {chapter.image && (
        <div className="relative w-full overflow-hidden fluid-chapter-img flex-shrink-0">
          <img
            src={chapter.image}
            alt={chapter.imageAlt ?? chapter.title}
            className="w-full h-full object-cover object-center transition-transform duration-400 group-hover:scale-105"
            loading="lazy"
            width={400}
            height={220}
          />
          {/* Thin accent bar at bottom of image */}
          <div
            className="absolute bottom-0 left-0 right-0 h-0.5 opacity-60"
            style={{ background: accentHex[chapter.accent] }}
            aria-hidden="true"
          />
          {/* Chapter number badge overlay */}
          <div className="absolute top-2.5 left-2.5">
            <span
              className="text-[11px] font-bold px-2.5 py-1 rounded-full text-white font-display"
              style={{ background: accentHex[chapter.accent], opacity: 0.92 }}
            >
              {String(chapter.number).padStart(2, "0")}
            </span>
          </div>
        </div>
      )}

      {/* Placeholder spacer when a chapter has no hero image */}
      {!chapter.image && (
        <div
          className="relative w-full flex-shrink-0 overflow-hidden fluid-chapter-img flex items-center justify-center"
          style={{ background: `${accentHex[chapter.accent]}08` }}
          aria-hidden="true"
        >
          {/* Ghost number fills the placeholder area */}
          <span
            className={[
              "fluid-ghost-number font-black leading-none select-none pointer-events-none opacity-[0.07]",
              numColor[chapter.accent],
            ].join(" ")}
          >
            {String(chapter.number).padStart(2, "0")}
          </span>
          {/* Chapter number badge overlay (same as image cards) */}
          <div className="absolute top-2.5 left-2.5">
            <span
              className="text-[11px] font-bold px-2.5 py-1 rounded-full text-white font-display"
              style={{ background: accentHex[chapter.accent], opacity: 0.92 }}
            >
              {String(chapter.number).padStart(2, "0")}
            </span>
          </div>
          {/* Thin accent bar at bottom */}
          <div
            className="absolute bottom-0 left-0 right-0 h-0.5 opacity-40"
            style={{ background: accentHex[chapter.accent] }}
          />
        </div>
      )}

      <div className="fluid-card-p-lg flex flex-col gap-3 flex-1">
        <h3 className="heading-display fluid-card-title text-foreground leading-snug font-bold line-clamp-2">
          {chapter.title}
        </h3>
        <p className="text-muted-foreground fluid-card-desc leading-relaxed flex-1 line-clamp-4">
          {chapter.description}
        </p>
      </div>
    </article>
  );
}

/* ─── Main Biography component ───────────────────────────── */
export default function Biography() {
  return (
    <section
      id="biography"
      className="bg-background overflow-hidden"
      aria-label="Biography section"
    >
      {/* ── Section Header ──────────────────────────────── */}
      <div
        className="bg-muted/40 border-b border-border text-center animate-fade-in"
        style={{
          paddingTop: "clamp(1.2rem, 2.5vw, 4rem)",
          paddingBottom: "clamp(1.2rem, 2.5vw, 4rem)",
        }}
      >
        <div className="inline-flex items-center gap-2 mb-3">
          <span className="h-px w-10 bg-brand-orange block" />
          <span className="fluid-section-label text-brand-orange font-semibold uppercase tracking-widest">
            Life &amp; Legacy
          </span>
          <span className="h-px w-10 bg-brand-orange block" />
        </div>
        <h2 className="heading-display fluid-section-heading mb-2 md:whitespace-nowrap">
          <span className="heading-line-dark">A Life of </span>
          <span className="heading-line-orange">Purpose &amp; </span>
          <span className="heading-line-green">Leadership</span>
        </h2>
        <p className="text-muted-foreground fluid-section-intro max-w-2xl mx-auto leading-relaxed">
          A journey of leadership, legacy, and transformative education
        </p>
      </div>

      {/* ── Intro: 2-col image + text ────────────────────── */}
      <div className="max-w-6xl 3xl:max-w-8xl 4xl:max-w-9xl 5xl:max-w-10xl mx-auto px-4 sm:px-6 lg:px-8 3xl:px-16 4xl:px-20 5xl:px-24 fluid-section-py-sm">
        <div className="grid md:grid-cols-2 gap-12 items-center">
          {/* Image */}
          <div className="relative animate-fade-in-up">
            <div className="absolute -inset-3 rounded-2xl bg-gradient-to-br from-brand-orange/20 via-brand-purple/10 to-brand-green/20 blur-xl" />
            <div className="relative rounded-2xl overflow-hidden shadow-hero">
              <img
                src="/assets/biography_the_beginning_first_applicant-dab0c4a3.png"
                alt="Vintage photograph: a young Dr. Mangesh Karad handing his application to an official across a desk at MIT Pune—the first student applicant"
                className="aspect-[3/2] w-full object-cover object-[center_42%] sm:object-center"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-brand-purple/40 to-transparent" />
              <div className="absolute bottom-4 left-4 right-4">
                <p className="fluid-card-desc text-white font-medium bg-brand-purple/70 rounded-lg px-3 py-1.5 backdrop-blur-sm inline-block">
                  Executive President · MIT ADT University
                </p>
              </div>
            </div>
          </div>

          {/* Intro text */}
          <div className="animate-fade-in-up delay-200">
            <div className="flex items-center gap-2 mb-4">
              <span className="w-8 h-1 bg-brand-orange rounded-full block" />
              <span className="fluid-section-label text-brand-orange font-semibold uppercase tracking-wider">
                The Beginning
              </span>
            </div>
            <h3 className="heading-display fluid-bio-intro-heading text-foreground mb-5 leading-tight">
              Dr. Mangesh Karad —<br />
              <span className="heading-line-orange">
                First Applicant to Future Leader
              </span>
            </h3>
            <p className="text-muted-foreground leading-relaxed mb-4 fluid-bio-text-sm">
              Born on 17 April 1966 in Latur, Maharashtra, Dr. Mangesh Karad's
              story is one of extraordinary vision and unwavering dedication to
              education. From being the very first student applicant at MIT Pune
              to guiding it as its Executive President, his life embodies the
              transformative power of learning.
            </p>
            <p className="text-muted-foreground leading-relaxed fluid-bio-text-sm">
              Over three decades, he has shaped one of India's most dynamic
              educational ecosystems, blending technology, creativity, and
              holistic values into a unique model that serves thousands of
              students across Maharashtra and beyond.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              {[
                "Educator",
                "Institution Builder",
                "Visionary Leader",
                "Ph.D. 2009",
              ].map((tag) => (
                <span
                  key={tag}
                  className="fluid-section-label font-medium px-3 py-1 rounded-full bg-brand-purple/10 text-brand-purple border border-brand-purple/20"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* ── 12-Chapter Cards Grid ──────────────────────── */}
      {/* <div className="bg-muted/30 fluid-section-py-sm">
        <div className="max-w-6xl 3xl:max-w-8xl 4xl:max-w-9xl 5xl:max-w-10xl mx-auto px-4 sm:px-6 lg:px-8 3xl:px-16 4xl:px-20 5xl:px-24">
          <div className="text-center mb-12">
            <h3 className="heading-display fluid-subsection-heading text-foreground">
              12 Chapters of a Remarkable Journey
            </h3>
            <p className="text-muted-foreground mt-2 fluid-card-desc">
              Each chapter, a milestone. Each milestone, a legacy.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 fluid-grid-gap items-stretch">
            {CHAPTERS.map((ch) => (
              <ChapterCard key={ch.number} chapter={ch} />
            ))}
          </div>
        </div>
      </div> */}

      {/* ── Stats Strip ────────────────────────────────── */}
      {/* <div className="bg-brand-purple fluid-section-py-sm">
        <div className="max-w-4xl 3xl:max-w-8xl 4xl:max-w-9xl 5xl:max-w-10xl mx-auto px-4 sm:px-6 lg:px-8 3xl:px-16 4xl:px-20 5xl:px-24">
          <div className="grid grid-cols-1 sm:grid-cols-3 fluid-grid-gap text-center">
            {STATS.map((stat) => (
              <div
                key={stat.value}
                className="flex flex-col items-center gap-2"
              >
                <span className="font-display font-black fluid-stats-bar-value text-brand-orange leading-none">
                  {stat.value}
                </span>
                <span className="text-white/80 fluid-stats-bar-label font-medium leading-snug max-w-[12rem]">
                  {stat.label}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div> */}

      {/* ── Story of Perseverance ──────────────────────── */}
      <div
        className="relative overflow-hidden"
        style={{
          background:
            "linear-gradient(135deg, #1a0d2e 0%, #2d1a4a 50%, #0f1a2e 100%)",
        }}
      >
        {/* Decorative orbs */}
        <div
          aria-hidden="true"
          className="absolute top-0 left-0 w-96 h-96 rounded-full bg-brand-purple/20 -translate-x-1/2 -translate-y-1/2 blur-3xl pointer-events-none"
        />
        <div
          aria-hidden="true"
          className="absolute bottom-0 right-0 w-72 h-72 rounded-full bg-brand-orange/10 translate-x-1/3 translate-y-1/3 blur-3xl pointer-events-none"
        />

        <div className="relative max-w-6xl 3xl:max-w-8xl 4xl:max-w-9xl 5xl:max-w-10xl mx-auto px-4 sm:px-6 lg:px-8 3xl:px-16 4xl:px-20 5xl:px-24 fluid-section-py">
          {/* Section label */}
          <div className="flex items-center gap-3 mb-10">
            <span className="h-px flex-1 bg-white/10" />
            <span className="fluid-section-label text-brand-orange font-semibold uppercase tracking-widest whitespace-nowrap">
              The Story of Perseverance
            </span>
            <span className="h-px flex-1 bg-white/10" />
          </div>

          <div className="grid md:grid-cols-2 gap-12 items-start">
            {/* Left: narrative */}
            <div>
              <h3 className="font-display font-semibold fluid-perseverance-heading text-white mb-6 leading-tight">
                From First Applicant to
                <br />
                <span className="heading-line-orange">Executive President</span>
              </h3>

              <div className="space-y-4 text-white/75 fluid-perseverance-body leading-relaxed">
                <p>
                  From becoming the first student applicant of MIT to leading it
                  as Executive President, Dr. Mangesh Karad's journey reflects
                  unwavering commitment to education and nation-building.
                </p>
                <p>
                  For over three decades, he has transformed a small institution
                  into a multi-campus educational ecosystem, driving innovation,
                  infrastructure development, and academic excellence. He played
                  a crucial role in expanding MIT into diverse domains including
                  engineering, medicine, management, and emerging technologies.
                </p>
                <p>
                  His leadership stands out not just in growth, but in
                  resilience — successfully navigating 150+ legal challenges,
                  shaping institutional policies, and ensuring student-first
                  decisions throughout.
                </p>
              </div>

              {/* Quote callout */}
              <blockquote className="mt-8 pl-5 border-l-4 border-brand-orange">
                <div className="flex gap-2 mb-2">
                  <Quote
                    size={18}
                    className="text-brand-orange shrink-0 mt-0.5"
                  />
                </div>
                <p className="text-white font-semibold fluid-perseverance-quote italic leading-snug">
                  "Education must go beyond degrees to build holistic,
                  value-driven individuals."
                </p>
                <footer className="mt-3 text-brand-orange fluid-section-label font-medium uppercase tracking-wider">
                  — Dr. Mangesh Karad
                </footer>
              </blockquote>
            </div>

            {/* Right: pillars + mission */}
            <div className="flex flex-col gap-6">
              {/* Philosophy pillars */}
              <div>
                <p className="text-white/50 fluid-section-label uppercase tracking-widest mb-4 font-medium">
                  Vision materialized in three pillars
                </p>
                <div className="grid grid-cols-1 gap-3">
                  {PILLARS.map((p) => (
                    <div
                      key={p.label}
                      className="flex items-center gap-3 bg-white/5 border border-white/10 rounded-xl px-4 py-3 backdrop-blur-sm hover:bg-white/10 transition-colors duration-200"
                    >
                      <span className="w-2 h-2 rounded-full bg-brand-orange shrink-0" />
                      <span className="text-white font-semibold fluid-card-desc">
                        {p.label}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Mission bullets */}
              <div>
                <p className="text-white/50 fluid-section-label uppercase tracking-widest mb-4 font-medium">
                  Today's mission continues
                </p>
                <ul className="space-y-3">
                  {MISSIONS.map((m) => (
                    <li
                      key={m}
                      className="flex items-start gap-3 text-white/80 fluid-card-desc leading-relaxed"
                    >
                      <CheckCircle2
                        size={16}
                        className="text-brand-green mt-0.5 shrink-0"
                      />
                      <span>{m}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Decorative story panel — gradient + campus photo */}
              <div
                className="rounded-xl overflow-hidden border border-white/10 shadow-hero mt-2"
                style={{ height: "160px" }}
                aria-hidden="true"
              >
                <div
                  className="w-full h-full relative flex items-center justify-center"
                  style={{
                    background:
                      "linear-gradient(135deg, #2d1a4a 0%, #3d2460 40%, #1a2d4a 100%)",
                  }}
                >
                  {/* Campus photo — same role as prior SVG overlay */}
                  <img
                    src={aboutMitAdtPanelBg}
                    alt=""
                    className="absolute inset-0 z-0 w-full h-full object-cover object-center opacity-20 pointer-events-none select-none"
                    aria-hidden="true"
                  />
                  <div className="relative z-10 text-center px-6">
                    <p className="text-brand-orange font-semibold fluid-section-label uppercase tracking-widest mb-1">
                      MIT ADT University
                    </p>
                    <p className="text-white/60 fluid-section-label">
                      125-Acre Campus · Loni Kalbhor, Pune
                    </p>
                  </div>
                  {/* Color accent circles */}
                  <div
                    className="absolute -bottom-8 -right-8 w-32 h-32 rounded-full opacity-15"
                    style={{ background: "#ed8040" }}
                  />
                  <div
                    className="absolute -top-6 -left-6 w-20 h-20 rounded-full opacity-10"
                    style={{ background: "#70b285" }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Closing line */}
          <p className="text-center mt-16 text-white/50 italic fluid-section-intro max-w-2xl mx-auto leading-relaxed">
            A legacy not just built on institutions, but on{" "}
            <span className="text-brand-orange font-semibold not-italic">
              transforming lives.
            </span>
          </p>
        </div>
      </div>
    </section>
  );
}
