const STATS = [
  { value: "80+", label: "Institutions & Universities" },
  { value: "125 Acres", label: "Landmark Campus" },
  { value: "150+", label: "Legal Cases Won" },
  { value: "₹10 Cr", label: "Innovation Grant (NITI Aayog)" },
];

const ROLES = ["Executive President, MIT Group", "Founder, MIT ADT University"];

export default function HeroBanner() {
  return (
    <section
      id="home"
      data-ocid="hero-section"
      aria-label="Hero Banner"
      className="hero-section"
    >
      {/* ─────────────────────────────────────────────────────────
          MODE A — Large desktop (>1120px)
          Full-bleed background image with overlaid text content
      ───────────────────────────────────────────────────────── */}
      <div className="hero-desktop-layout">
        {/* Background image */}
        <img
          src="/assets/images/dr-karad-combined-banner.png"
          alt="Dr. Mangesh Karad with MIT ADT University campus"
          aria-hidden="true"
          className="absolute inset-0 w-full h-full object-cover hero-bg-position"
          loading="eager"
        />

        {/* Overlay — dark on left, transparent on right so portrait stays bright */}
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(to right, rgba(0,0,0,0.65) 0%, rgba(0,0,0,0.40) 45%, rgba(0,0,0,0.10) 65%, rgba(0,0,0,0) 100%)",
          }}
          aria-hidden="true"
        />

        {/* Text content */}
        <div className="relative z-10 flex-1 flex items-center w-full max-w-7xl 3xl:max-w-8xl 4xl:max-w-9xl 5xl:max-w-10xl mx-auto px-4 sm:px-6 lg:px-8 3xl:px-16 4xl:px-20 5xl:px-24 fluid-hero-pt pb-8">
          <HeroTextContent />
        </div>

        {/* Stats bar */}
        <HeroStatsBar />
      </div>

      {/* ─────────────────────────────────────────────────────────
          MODE B — Smaller screens (≤1120px)
          Stacked: text top → image below → stats strip
      ───────────────────────────────────────────────────────── */}
      <div className="hero-mobile-layout">
        {/* TOP — text block on a solid dark background */}
        <div className="hero-mobile-text-block">
          <div className="hero-mobile-text-inner">
            <HeroTextContent />
          </div>
        </div>

        {/* MIDDLE — portrait image as an <img> so face is never covered */}
        <div className="hero-mobile-image-block">
          <img
            src="/assets/images/dr-karad-combined-banner.png"
            alt="Dr. Mangesh Karad with MIT ADT University campus"
            className="hero-mobile-image"
            loading="eager"
          />
        </div>

        {/* BOTTOM — stats strip */}
        <HeroStatsBar />
      </div>
    </section>
  );
}

/* ── Shared text block ──────────────────────────────────── */
function HeroTextContent() {
  return (
    <div className="max-w-[clamp(700px,65vw,1800px)]">
      {/* Badge */}
      <div
        data-ocid="hero-badge"
        className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full mb-6"
        style={{
          background: "rgba(255,255,255,0.14)",
          border: "1px solid rgba(255,255,255,0.30)",
          backdropFilter: "blur(8px)",
        }}
      >
        <span
          className="w-2 h-2 rounded-full flex-shrink-0"
          style={{ background: "#ed8040" }}
          aria-hidden="true"
        />
        <span
          className="fluid-hero-badge-text font-semibold tracking-widest uppercase text-white"
          style={{ fontFamily: "var(--font-body)" }}
        >
          Hon. Dr. Mangesh Karad
        </span>
      </div>

      {/* Heading */}
      <h1
        data-ocid="hero-heading"
        className="leading-[1.1] mb-5 fluid-hero-heading"
        style={{
          fontFamily: '"Nunito Sans", sans-serif',
          fontWeight: 300,
          letterSpacing: "0.03em",
          textShadow: "0 2px 10px rgba(0,0,0,0.65)",
        }}
      >
        <span className="block text-white">Leadership Through</span>
        <span className="block font-light" style={{ color: "#ed8040" }}>
          Vision &amp; Action
        </span>
      </h1>

      {/* Subheading */}
      <p
        data-ocid="hero-subheading"
        className="fluid-hero-subheading leading-relaxed max-w-[clamp(600px,55vw,1500px)]"
        style={{
          color: "rgba(255,255,255,0.92)",
          fontFamily: "var(--font-body)",
          textShadow: "0 1px 6px rgba(0,0,0,0.55)",
        }}
      >
        Dedicated to serving the nation with integrity, innovation, and
        inclusive growth.
      </p>

      {/* Role tags */}
      <div className="flex flex-wrap gap-3 mt-6">
        {ROLES.map((role) => (
          <span
            key={role}
            className="fluid-hero-role-tag tracking-wide px-3 py-1 rounded-full font-medium text-white"
            style={{
              background: "rgba(255,255,255,0.12)",
              border: "1px solid rgba(255,255,255,0.22)",
              fontFamily: "var(--font-body)",
            }}
          >
            {role}
          </span>
        ))}
      </div>
    </div>
  );
}

/* ── Shared stats bar ───────────────────────────────────── */
function HeroStatsBar() {
  return (
    <div
      className="relative z-10 w-full"
      style={{
        background: "rgba(0,0,0,0.52)",
        backdropFilter: "blur(14px)",
        borderTop: "1px solid rgba(255,255,255,0.10)",
      }}
      aria-label="Key achievements statistics"
    >
      <div className="max-w-7xl 3xl:max-w-8xl 4xl:max-w-9xl 5xl:max-w-10xl mx-auto px-4 sm:px-6 lg:px-8 3xl:px-16 4xl:px-20 5xl:px-24">
        <div className="grid grid-cols-2 lg:grid-cols-4 divide-x divide-white/10">
          {STATS.map((stat, index) => (
            <div
              key={stat.label}
              data-ocid={`hero-stat-${index}`}
              className="flex flex-col items-center justify-center text-center px-4 fluid-hero-stats-py"
            >
              <span
                className="block fluid-hero-stat-value font-bold leading-none mb-1.5"
                style={{
                  color: "#ed8040",
                  fontFamily: "var(--font-display)",
                  textShadow: "0 1px 4px rgba(0,0,0,0.40)",
                }}
              >
                {stat.value}
              </span>
              <span
                className="block fluid-hero-stat-label leading-snug"
                style={{
                  color: "rgba(255,255,255,0.82)",
                  fontFamily: "var(--font-body)",
                }}
              >
                {stat.label}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
