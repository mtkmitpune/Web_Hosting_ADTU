import * as Dialog from "@radix-ui/react-dialog";
import { useEffect, useMemo, useRef, useState } from "react";

// ── Types ────────────────────────────────────────────────────────
type Issue = {
  id: string;
  seriesTitle: string;
  monthYear: string;
  headline: string;
  subhead?: string;
  keyPoints?: string[];
  body: string;
  color: string;
  gradient: string;
};

// ── Accent palette ───────────────────────────────────────────────
const ACCENT_COLORS = [
  {
    color: "#ed8040",
    gradient: "linear-gradient(145deg, #fff0e6 0%, #fddec6 40%, #f9c9a0 100%)",
  },
  {
    color: "#70b285",
    gradient: "linear-gradient(145deg, #eaf5ee 0%, #d4ecda 40%, #b8e0c5 100%)",
  },
  {
    color: "#522d7e",
    gradient: "linear-gradient(145deg, #f0e8ff 0%, #ddd0f5 40%, #c8b8ee 100%)",
  },
] as const;

function excerptFromIssue(issue: Issue) {
  const firstPara = issue.body.split(/\n{2,}/).filter(Boolean)[0] ?? "";
  const base = issue.subhead ?? firstPara;
  return base.length > 160 ? `${base.slice(0, 157)}…` : base;
}

function normalizeSpaces(s: string) {
  return s.replace(/\s+/g, " ").trim();
}

function uniqExact<T>(items: T[], key: (t: T) => string) {
  const seen = new Set<string>();
  const out: T[] = [];
  for (const it of items) {
    const k = key(it);
    if (seen.has(k)) continue;
    seen.add(k);
    out.push(it);
  }
  return out;
}

// ── Content (from provided copy) ─────────────────────────────────
const RAW_ISSUES: Omit<Issue, "color" | "gradient">[] = [
  {
    id: "mitadt-jan-2026-powerhouse",
    seriesTitle: "INNOVATION & EXCELLENCE",
    monthYear: "JANUARY 2026",
    headline: "MIT-ADT University: A Powerhouse of Innovation and Research",
    subhead:
      "MIT Art, Design and Technology University continues to solidify its reputation as a leading multidisciplinary institution, recently achieving a prestigious 5-star rating from QS-Gauge.",
    keyPoints: [
      "Global Recognition: Institute of Design ranked among top 150–200 globally.",
      "Research & Intellectual Property: 1200+ publications, 150+ patents, 400+ copyrights; 22 research centres.",
      "Technological Leadership: Intel Intelligent Systems Laboratory for AI; Blockchain R&D labs.",
      "Entrepreneurial Ecosystem: Atal Incubation Centre (AIC) supported by NITI Aayog; 90+ incubation projects.",
      "Placement Excellence: 500+ industry partnerships; top offers INR 61 LPA; 75% campus placement rate.",
      "Holistic Development: Panch-Kosha approach via School of Holistic Development.",
    ],
    body: [
      "MIT Art, Design and Technology University continues to solidify its reputation as a leading multidisciplinary institution, recently achieving a prestigious 5-star rating from QS-Gauge. Spanning a lush 125-acre campus at Loni Kalbhor, Pune, the university provides a transformative ecosystem where academic quality meets 21st-century technology.",
      "Led by Executive President & Vice-Chancellor Prof. Dr. Mangesh Karad, MIT-ADT University remains a catalyst for change, dedicated to building a brighter Bharat by shaping the innovators and leaders of tomorrow.",
    ].join("\n\n"),
  },
  {
    id: "mitadt-nov-2025-confluence",
    seriesTitle: "INNOVATION & EXCELLENCE",
    monthYear: "NOVEMBER 2025",
    headline: "MIT-ADT University: A Confluence of Art, Design, and Technology",
    keyPoints: [
      "Global Recognition: NAAC 'A+' (CGPA 3.91) and top 150–200 globally for Art & Design (QS).",
      "Research and Innovation: 400+ copyrights, 125+ patents, 1200+ publications; Intel Intelligent Systems Lab.",
      "Entrepreneurial Ecosystem: AIC + CRIYA supporting 90+ incubation projects.",
      "Placement Guarantee: Students placed at global companies; packages up to INR 58 LPA.",
      "Holistic Infrastructure: Vishwashanti Dome and 360° personality development approach.",
    ],
    body: [
      'MIT Art, Design and Technology University has established itself as a premier institution recognized both nationally and internationally for its academic rigor, research, and commitment to holistic development. Located in the 125-acre "Education Township" of Vishwarajbag, the university serves as a cultural and intellectual hub dedicated to nation-building.',
      "Under the leadership of Executive President Prof. Dr. Mangesh Karad, the university emphasizes a 360-degree personality development approach, ensuring students are technically proficient, emotionally resilient, and socially responsible.",
    ].join("\n\n"),
  },
  {
    id: "mitadt-jul-2024-industry-5",
    seriesTitle: "INNOVATION & CORPORATE SUCCESS",
    monthYear: "JULY 2024",
    headline:
      "MIT-ADT University: Integrating Cutting-Edge Technology for Industry 5.0",
    keyPoints: [
      "Excellence in Engineering & Design: Blend of engineering, management, and design education.",
      "Digital Transformation: Skills aligned to fast-growing tech sectors.",
      "Diverse Specializations: Marine, Bioengineering, Food Processing, and more.",
      "Career Readiness: Curriculum designed for modern digital roles.",
    ],
    body: [
      'MIT Art, Design and Technology University (MIT-ADT), established by visionary Dr. Vishwanath Karad, continues to lead the charge in developing talent aligned with the demands of Industry 5.0. Under the leadership of President Dr. Mangesh T. Karad, the university has garnered prestigious accolades, including the "Best Campus Award" and a QS-I-Gauge Gold Rating.',
      "Lifestyle & Culture",
      "The current edition also highlights the growing popularity of Korean Street Food:",
      "Culinary Innovation: Chefs are reinventing classics like Corn Dogs using toppings like crushed ramen, hot chips, and rice crispies.",
      "Nutritional Hacks: Adding grated carrots or zucchini to dips and using Kimchi or Korean slaws can boost the nutritional value of these trendy snacks without sacrificing flavor.",
    ].join("\n\n"),
  },
  {
    id: "sbup-jan-2025",
    seriesTitle: "INNOVATION & EXPERIENTIAL LEARNING",
    monthYear: "JANUARY 2025",
    headline:
      "Discover the Future of Education at Sri Balaji University, Pune (SBUP)",
    keyPoints: [
      "Diverse Academic Portfolio across Management, Science, and the Arts.",
      "Industry-Centric Approach with corporate interfaces and guest leaders.",
      "Experiential Learning via case studies, events, and panels.",
      "Advanced Learning Tools: Bloomberg, Harvard & CESIM simulations, AI/Python/SAP.",
      "Global Readiness through value-added certifications.",
    ],
    body: [
      "Sri Balaji University, Pune (SBUP), remains a beacon of eminence in management education, blending traditional Indian values with a forward-thinking global outlook. Founded by the visionary Late Prof. (Col) A. Balasubramanian, the university is dedicated to shaping compassionate, socially conscious leaders through its four prestigious constituent institutes.",
      "Under the guidance of Chancellor Prof. Paramanandhan Balasubramanian, SBUP continues to provide an education that is deeply rooted in culture while being extremely globalized, ensuring students are fully equipped for any corporate challenge.",
    ].join("\n\n"),
  },
  {
    id: "mitadt-oct-2024-holistic",
    seriesTitle: "INNOVATION & EXCELLENCE",
    monthYear: "OCTOBER 2024",
    headline: "MIT-ADT University: A World-Class Hub for Holistic Education",
    keyPoints: [
      "5-star QS-Gauge rating for academic quality.",
      "Design and Art School ranked top 150–200 globally.",
      "1200+ publications, 150+ patents, 400+ copyrights; 22 research centres.",
      "Intel Intelligent Systems Lab + Blockchain R&D + AR/VR lab.",
      "AIC by NITI Aayog with 90+ incubation projects.",
      "Vishwashanti Dome and Panch-Kosha approach.",
    ],
    body: [
      "MIT Art, Design and Technology University continues to redefine higher education by creating a transformative ecosystem where academic rigor, innovation, and spirituality converge. Established in 2015, the university has rapidly earned international acclaim, including a prestigious 5-star QS-Gauge rating for academic quality.",
      "Under the visionary leadership of Executive President & Vice-Chancellor Prof. Dr. Mangesh Karad, MIT-ADT University remains dedicated to its mission of nation-building by nurturing the next generation of creative leaders and technical experts.",
    ].join("\n\n"),
  },
  {
    id: "mitadt-apr-2026-forging-futures",
    seriesTitle: "INNOVATION & EXCELLENCE",
    monthYear: "APRIL 2026",
    headline:
      "Forging Futures: MIT-ADT University's Transformatory Approach to Education",
    keyPoints: [
      "5-star QS-Gauge rating; Art & Design ranked top 150–200 globally.",
      "Generative AI, robotics, and drone technology in curriculum.",
      "Persona Fest and PIFF for talent and industry engagement.",
      "100% internship placement record; 500+ industry partnerships.",
      "CRIYA supports student-led ventures.",
      "Balanced 40:60 gender ratio; global exposure via tours/exchanges.",
    ],
    body: [
      "MIT Art, Design and Technology University stands as a dynamic force in higher education, constantly setting new standards through its innovative and research-driven ecosystem. Nestled in Pune, the university focuses on preparing students for a rapidly evolving global landscape by blending academic rigor with a vibrant community culture.",
      "Strategic Leadership: Under the guidance of Executive President & Vice-Chancellor Prof. Dr. Mangesh Karad, the university emphasizes holistic growth—emotional, social, and spiritual—ensuring students are well-prepared for their future careers.",
    ].join("\n\n"),
  },
  {
    id: "mitadt-apr-2026-confluence",
    seriesTitle: "INNOVATION & EXCELLENCE",
    monthYear: "APRIL 2026",
    headline: "MIT-ADT University: A Confluence of Art, Design, and Technology",
    keyPoints: [
      "NAAC A+ (CGPA 3.91).",
      "Art & Design ranked top 150–200 globally.",
      "Research: 400+ copyrights, 125+ patents, 1200+ publications.",
      "AIC by NITI Aayog supporting 90+ incubation projects.",
      "Job-guarantee environment; packages INR 58–61 LPA.",
      "Intel Intelligent Systems Lab; exchange programs; Green Campus Award.",
    ],
    body: [
      'MIT Art, Design and Technology University has established itself as a premier institution recognized both nationally and internationally for its academic rigor, research, and commitment to holistic development. Located in the 125-acre "Education Township" of Vishwarajbag, the university serves as a cultural and intellectual hub dedicated to nation-building.',
      "Under the leadership of Executive President Prof. Dr. Mangesh Karad, the university emphasizes a 360-degree personality development approach, ensuring students are technically proficient and socially responsible.",
    ].join("\n\n"),
  },
  {
    id: "shd-sep-2025",
    seriesTitle: "THE ART OF BEING HUMAN",
    monthYear: "SEPTEMBER 2025",
    headline: "Beyond the Grades: The School of Holistic Development (SHD)",
    keyPoints: [
      "Annamaya Kosha: yoga, meditation, swimming, nutrition.",
      "Pranamaya Kosha: mindfulness and mental centering.",
      "Manomaya Kosha: EQ, arts, drama, photography.",
      "Vijnanamaya Kosha: Design Thinking and problem-solving.",
      "Anandamaya Kosha: SEVA programme and community service.",
    ],
    body: [
      "At MIT Art, Design and Technology University, education transcends traditional academic brilliance. Under the visionary leadership of Executive President Prof. Dr. Mangesh Karad, the School of Holistic Development (SHD) was established to bridge the gap between classroom learning and the unpredictable real world.",
      "As Dr. Atul Patil (Director, SHD) notes, in an AI-driven world, the ability to think, feel, connect, and adapt is the ultimate competitive advantage.",
    ].join("\n\n"),
  },
  {
    id: "mitadt-mar-2025-ai-centre",
    seriesTitle: "INNOVATION",
    monthYear: "MARCH 2025",
    headline: "MIT ADT University Launches AI Research Centre",
    body: [
      "A dedicated centre for Artificial Intelligence and Data Science research has been inaugurated to empower next-gen innovators. Building on a legacy of research excellence that includes over 1200+ publications and 150+ patents, the University has established this facility to bridge the gap between academic theory and 21st-century technology.",
      "The centre utilizes state-of-the-art infrastructure, such as the Intel Intelligent Systems Laboratory for Artificial Intelligence and Edge Computing, aiming to foster a dynamic ecosystem for multidisciplinary research and successful startup development.",
    ].join("\n\n"),
  },
  {
    id: "medical-caution-h2o2",
    seriesTitle: "Medical Caution",
    monthYear: "—",
    headline: "Hydrogen Peroxide Nebulization",
    keyPoints: [
      "No scientific data supports effectiveness for respiratory infections.",
      "Inhaling can be toxic; may cause coughing, throat irritation, lung tissue damage, and shortness of breath.",
    ],
    body: [
      "Doctors and US health agencies caution that there is no scientific data to support the effectiveness of hydrogen peroxide nebulization for treating respiratory infections.",
      "Inhaling water-diluted hydrogen peroxide can be toxic and may cause coughing, throat irritation, damage to lung tissue, and shortness of breath.",
    ].join("\n\n"),
  },
];

const issues: Issue[] = uniqExact(
  RAW_ISSUES.map((it, i) => ({
    ...it,
    ...ACCENT_COLORS[i % ACCENT_COLORS.length],
  })),
  (it) =>
    normalizeSpaces(
      [it.seriesTitle, it.monthYear, it.headline, it.body].join("|"),
    ),
);

// ── IssueModal ───────────────────────────────────────────────────
function IssueModal({ issue }: { issue: Issue }) {
  return (
    <Dialog.Portal>
      <Dialog.Overlay
        className="fixed inset-0 z-50"
        style={{
          background: "rgba(26,26,46,0.7)",
          backdropFilter: "blur(4px)",
        }}
        data-ocid="publication-modal-overlay"
      />
      <Dialog.Content
        className="fixed left-1/2 top-1/2 z-50 -translate-x-1/2 -translate-y-1/2 w-[80vw] max-w-[80vw] rounded-2xl overflow-hidden outline-none"
        style={{
          background: "#ffffff",
          boxShadow: `0 32px 80px rgba(0,0,0,0.22), 0 8px 24px ${issue.color}25`,
          maxHeight: "90vh",
          overflowY: "auto",
        }}
        data-ocid="publication-modal-content"
      >
        {/* Accent top bar */}
        <div
          className="h-1.5 w-full"
          style={{
            background: `linear-gradient(90deg, ${issue.color}, ${issue.color}80)`,
          }}
        />

        <div className="p-6 sm:p-8">
          {/* Category badge */}
          <span
            className="inline-block self-start px-3 py-1 rounded-full font-semibold tracking-widest uppercase mb-4"
            style={{
              background: `${issue.color}15`,
              color: issue.color,
              fontSize: "clamp(0.6rem, 0.85vw, 1.8rem)",
              border: `1px solid ${issue.color}30`,
              fontFamily: "var(--font-body)",
            }}
          >
            {issue.seriesTitle} · {issue.monthYear}
          </span>

          <Dialog.Title
            className="heading-display mb-4 leading-snug"
            style={{
              color: "#1a1a2e",
              fontSize: "clamp(1rem, 1.5vw, 2.8rem)",
              fontWeight: 600,
            }}
          >
            {issue.headline}
          </Dialog.Title>

          {/* Divider */}
          <div
            className="w-10 h-0.5 rounded-full mb-4"
            style={{ background: issue.color }}
          />

          <Dialog.Description
            className="leading-relaxed flex-1"
            style={{
              color: "#4a4060",
              fontFamily: "var(--font-body)",
              fontSize: "clamp(0.9rem, 1.2vw, 2.6rem)",
            }}
          >
            <div className="space-y-3">
              {issue.subhead && <p>{issue.subhead}</p>}
              {issue.keyPoints && issue.keyPoints.length > 0 && (
                <div>
                  <p
                    className="font-semibold tracking-wide uppercase text-xs mb-2"
                    style={{ color: issue.color }}
                  >
                    Key pillars of success
                  </p>
                  <ul className="list-disc pl-5 space-y-1">
                    {issue.keyPoints.map((p) => (
                      <li key={p}>{p}</li>
                    ))}
                  </ul>
                </div>
              )}
              {issue.body
                .split(/\\n{2,}/)
                .filter(Boolean)
                .map((para) => (
                  <p key={para.slice(0, 50)}>{para}</p>
                ))}
            </div>
          </Dialog.Description>

          {/* Close button */}
          <Dialog.Close
            className="mt-5 w-full py-3 rounded-xl font-semibold tracking-wide transition-all duration-200 cursor-pointer border-0"
            style={{
              background: issue.color,
              color: "#ffffff",
              fontFamily: "var(--font-body)",
              fontSize: "clamp(0.85rem, 1.1vw, 2rem)",
            }}
            data-ocid="publication-modal-close"
            onMouseEnter={(e) => {
              (e.currentTarget as HTMLButtonElement).style.opacity = "0.88";
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLButtonElement).style.opacity = "1";
            }}
          >
            Close
          </Dialog.Close>
        </div>
      </Dialog.Content>
    </Dialog.Portal>
  );
}

// ── IssueCard ────────────────────────────────────────────────────
function IssueCard({
  issue,
  visible,
  index,
}: { issue: Issue; visible: boolean; index: number }) {
  const [open, setOpen] = useState(false);
  const [hovered, setHovered] = useState(false);

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger asChild>
        <button
          type="button"
          data-ocid={`publication-card-${issue.id}`}
          className="group relative text-left rounded-xl overflow-hidden cursor-pointer w-full border border-border bg-card p-0 flex flex-col h-full"
          style={{
            borderTop: `4px solid ${issue.color}`,
            boxShadow: hovered
              ? `0 20px 48px rgba(0,0,0,0.12), 0 6px 16px ${issue.color}30`
              : "0 3px 16px rgba(0,0,0,0.07)",
            transform: hovered ? "translateY(-5px)" : "translateY(0)",
            transition:
              "transform 0.35s cubic-bezier(0.25,0.46,0.45,0.94), box-shadow 0.35s ease, opacity 0.6s cubic-bezier(0.16,1,0.3,1)",
            opacity: visible ? 1 : 0,
            transitionDelay: visible ? `${index * 0.06}s` : "0s",
          }}
          onMouseEnter={() => setHovered(true)}
          onMouseLeave={() => setHovered(false)}
          aria-label={`Open: ${issue.headline}`}
        >
          {/* Content — flex-col fill remaining height, CTA pinned at bottom */}
          <div className="fluid-card-p-lg flex flex-col gap-2 flex-1">
            {/* Label badge */}
            <span
              className="inline-flex w-fit items-center gap-2 px-2.5 py-1 rounded-full text-xs font-semibold tracking-widest uppercase"
              style={{
                background: `${issue.color}15`,
                color: issue.color,
                fontFamily: "var(--font-body)",
              }}
            >
              {issue.seriesTitle} · {issue.monthYear}
            </span>

            <h3
              className="heading-display fluid-card-title leading-snug font-bold line-clamp-2"
              style={{ color: "#1a1a2e", fontFamily: "var(--font-display)" }}
            >
              {issue.headline}
            </h3>

            <div
              className="w-10 h-0.5 rounded-full flex-shrink-0"
              style={{ background: `${issue.color}60` }}
            />

            <p
              className="fluid-card-desc leading-relaxed line-clamp-4 flex-1"
              style={{ color: "#5a4a72", fontFamily: "var(--font-body)" }}
            >
              {excerptFromIssue(issue)}
            </p>

            {/* Click to open hint — pinned at bottom */}
            <div
              className="mt-3 flex items-center gap-1"
              style={{
                color: issue.color,
                fontFamily: "var(--font-body)",
                fontSize: "clamp(0.65rem, 0.88vw, 2rem)",
                fontWeight: 600,
              }}
            >
              <span className="tracking-wide uppercase">Read</span>
              <span
                className="transition-transform duration-200"
                style={{
                  display: "inline-block",
                  transform: hovered ? "translateX(4px)" : "translateX(0)",
                }}
              >
                →
              </span>
            </div>
          </div>
        </button>
      </Dialog.Trigger>

      <IssueModal issue={issue} />
    </Dialog.Root>
  );
}

// ── Main Component ────────────────────────────────────────────────
export default function ResearchPublications() {
  const sectionRef = useRef<HTMLElement>(null);
  const [cardsVisible, setCardsVisible] = useState(false);
  const [titleVisible, setTitleVisible] = useState(false);
  const [activeSeries, setActiveSeries] = useState<string>("All");

  // IntersectionObserver for entrance animations
  useEffect(() => {
    const titleObs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setTitleVisible(true);
          titleObs.disconnect();
        }
      },
      { threshold: 0.15 },
    );
    const cardsObs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setCardsVisible(true);
          cardsObs.disconnect();
        }
      },
      { threshold: 0.04 },
    );
    if (sectionRef.current) {
      titleObs.observe(sectionRef.current);
      cardsObs.observe(sectionRef.current);
    }
    return () => {
      titleObs.disconnect();
      cardsObs.disconnect();
    };
  }, []);

  const seriesOptions = useMemo(() => {
    const s = Array.from(new Set(issues.map((i) => i.seriesTitle)));
    return ["All", ...s];
  }, []);

  const filteredIssues = useMemo(() => {
    if (activeSeries === "All") return issues;
    return issues.filter((i) => i.seriesTitle === activeSeries);
  }, [activeSeries]);

  return (
    <section
      id="research"
      ref={sectionRef}
      className="relative fluid-section-py overflow-hidden"
      style={{
        background:
          "linear-gradient(160deg, #fdf9f5 0%, #f8f5ff 50%, #f5fbf7 100%)",
      }}
    >
      {/* Decorative top border */}
      <div
        className="absolute top-0 left-0 right-0 h-1"
        style={{
          background:
            "linear-gradient(90deg, #70b285, #ed8040, #522d7e, #ed8040, #70b285)",
        }}
        aria-hidden="true"
      />

      {/* Subtle background orbs */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          backgroundImage:
            "radial-gradient(circle at 15% 25%, rgba(112,178,133,0.05) 0%, transparent 50%), radial-gradient(circle at 85% 75%, rgba(237,128,64,0.05) 0%, transparent 50%), radial-gradient(circle at 50% 50%, rgba(82,45,126,0.03) 0%, transparent 60%)",
        }}
        aria-hidden="true"
      />

      <div className="relative z-10 max-w-7xl 3xl:max-w-8xl 4xl:max-w-9xl 5xl:max-w-10xl mx-auto px-4 sm:px-6 lg:px-8 3xl:px-16 4xl:px-20 5xl:px-24">
        {/* Section Header */}
        <div
          className="text-center mb-14"
          style={{
            opacity: titleVisible ? 1 : 0,
            transform: titleVisible ? "translateY(0)" : "translateY(24px)",
            transition:
              "opacity 0.7s ease, transform 0.7s cubic-bezier(0.16,1,0.3,1)",
          }}
        >
          <span
            className="inline-block fluid-section-label font-semibold tracking-[0.25em] uppercase mb-3 px-4 py-1.5 rounded-full"
            style={{
              background: "rgba(112,178,133,0.12)",
              border: "1px solid rgba(112,178,133,0.35)",
              color: "#70b285",
              fontFamily: "var(--font-body)",
            }}
          >
            Knowledge &amp; Insights
          </span>

          <h2 className="heading-display fluid-section-heading mb-4 whitespace-nowrap lg:whitespace-normal">
            <span style={{ color: "#1a1a2e" }}>Research &amp; </span>
            <span style={{ color: "#ed8040" }}>Publications</span>
          </h2>

          <p
            className="fluid-section-intro max-w-xl mx-auto"
            style={{ color: "#5a4a72", fontFamily: "var(--font-body)" }}
          >
            Pioneering ideas in education, technology, and institutional
            leadership
          </p>

          {/* Underline accent */}
          <div className="flex justify-center mt-5 gap-1.5">
            <div
              className="h-1 w-4 rounded-full"
              style={{ background: "#70b285" }}
            />
            <div
              className="h-1 w-8 rounded-full"
              style={{ background: "#ed8040" }}
            />
            <div
              className="h-1 w-16 rounded-full"
              style={{ background: "#522d7e" }}
            />
          </div>
        </div>

        {/* Series filter */}
        <div className="flex flex-wrap justify-center gap-2 mb-8">
          {seriesOptions.map((s) => {
            const active = s === activeSeries;
            return (
              <button
                key={s}
                type="button"
                onClick={() => setActiveSeries(s)}
                className="px-3 py-1.5 rounded-full text-xs font-semibold tracking-widest uppercase transition-all"
                style={{
                  background: active ? "rgba(82,45,126,0.14)" : "#ffffff",
                  border: active
                    ? "1px solid rgba(82,45,126,0.35)"
                    : "1px solid rgba(90,74,114,0.15)",
                  color: active ? "#522d7e" : "#5a4a72",
                  fontFamily: "var(--font-body)",
                }}
                data-ocid={`research-filter-${s}`}
              >
                {s}
              </button>
            );
          })}
        </div>

        {/* Photo-free grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 fluid-grid-gap items-stretch">
          {filteredIssues.map((issue, index) => (
            <IssueCard
              key={issue.id}
              issue={issue}
              index={index}
              visible={cardsVisible}
            />
          ))}
        </div>
      </div>

      {/* Decorative bottom border */}
      <div
        className="absolute bottom-0 left-0 right-0 h-px"
        style={{
          background:
            "linear-gradient(90deg, transparent, #70b28540, transparent)",
        }}
        aria-hidden="true"
      />
    </section>
  );
}

// (Carousel removed for a photo-free, cleaner reading grid.)
