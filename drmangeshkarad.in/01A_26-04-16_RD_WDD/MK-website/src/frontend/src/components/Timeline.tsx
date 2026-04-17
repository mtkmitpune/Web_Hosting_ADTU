import {
  Award,
  BookOpen,
  Building2,
  Cpu,
  FlaskConical,
  Globe,
  GraduationCap,
  Heart,
  Landmark,
  Lightbulb,
  Rocket,
  Star,
  Users,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";

import executiveLeadershipImg from "/assets/executive_leadership-1IFkRSyS-lm_bjSAlVuOODZs9ZnZT0cyh.jpg";
import futureFocusedEducationImg from "/assets/future_focused_education-1Q70B8FKoAJgWD3QuQ6TZLENe8-sPKiLS.jpg";
import nationalGlobalInfluenceImg from "/assets/national_global_influence-1CxyF5DCzhwW71K64aRAYL0EfY6o-CGyw.jpg";
import academicCareerBeginsImg from "/assets/timeline_academic_career_begins_students_lab-1NaZR66C.jpg";
import academicDiversificationImg from "/assets/timeline_academic_diversification-17w7IJ3B.jpg";
import beginningMitJourneyImg from "/assets/timeline_beginning_mit_journey-1uuxmPGd.jpg";
import doctoralAchievementImg from "/assets/timeline_doctoral_achievement-1hjADueh.jpg";
import earlyLifePortraitImg from "/assets/timeline_early_life_rui_rameshwar-1yOgQELL.jpg";
import engineeringGraduationImg from "/assets/timeline_engineering_graduation-1Tl7iI84.jpg";
import expansionEngineeringEducationImg from "/assets/timeline_expansion_engineering_education-1pe85ZJO.jpg";
import globalRecognitionImg from "/assets/timeline_global_recognition_foundation_day_2007-14pa83xX.jpg";
import innovationEcosystemExpansionImg from "/assets/timeline_innovation_ecosystem_expansion-1iEskcKS.jpg";
import institutionalVisionBuildingImg from "/assets/timeline_institutional_vision_building_talegaon_planning-1mUxuh_q.jpg";
import landmarkCampusDevelopmentImg from "/assets/timeline_landmark_campus_development-1UOHHC5j.jpg";
import leadershipChallengingTimesImg from "/assets/timeline_leadership_challenging_times_bhoomipoojan-1u071bB3.jpg";
import mitAdtUniversityEstablishedImg from "/assets/timeline_mit_adt_university_established-1kCuFgS.jpg";
import nationalRecognitionImg from "/assets/timeline_national_recognition-1noOVcv7.jpg";
import specializedEducationGrowthImg from "/assets/timeline_specialized_education_manet_bsc_nautical-1PSN1KMS.jpg";
import womensEmpowermentInitiativeImg from "/assets/timeline_womens_empowerment_initiative-1FtHTGjD.jpg";
import viceChancellorLeadershipImg from "/assets/vice_chancellor_leadership-1bR_q5x-S1mYUMNwxpFQw9Uub3NIgB1FT.jpg";

type Category = "early" | "building" | "leadership";

interface TimelineEvent {
  year: string;
  title: string;
  description: string;
  category: Category;
  icon: React.ReactNode;
  isPresent?: boolean;
  bgGradient: string;
  /** Optional hero photo (e.g. first milestones in Early Career era). */
  image?: string;
  imageAlt?: string;
  /** Tailwind object-position helper for `object-cover` (e.g. `object-top`). */
  imageObjectClass?: string;
}

// Soft, professional gradients for each era — no external dependencies
const ERA_GRADIENTS: Record<Category, string[]> = {
  early: [
    "linear-gradient(135deg, #e8f5ee 0%, #d4eddf 50%, #c5e8d2 100%)",
    "linear-gradient(135deg, #edf5ea 0%, #d6ecd9 50%, #c3e4c8 100%)",
    "linear-gradient(135deg, #e4f2ea 0%, #cce9d5 50%, #b8e2c5 100%)",
  ],
  building: [
    "linear-gradient(135deg, #fff0e6 0%, #ffdec7 50%, #ffd0b0 100%)",
    "linear-gradient(135deg, #fef0e4 0%, #fddec4 50%, #fccfaa 100%)",
    "linear-gradient(135deg, #feeee0 0%, #fcdcc2 50%, #fbcca8 100%)",
    "linear-gradient(135deg, #fff3ea 0%, #fde0c9 50%, #fcd0b0 100%)",
  ],
  leadership: [
    "linear-gradient(135deg, #f0e8ff 0%, #ddd0f5 50%, #cdbcee 100%)",
    "linear-gradient(135deg, #ece4fc 0%, #d9cff5 50%, #c8baee 100%)",
    "linear-gradient(135deg, #eee6ff 0%, #dbd2f7 50%, #c9bef0 100%)",
  ],
};

const eraGradientIndex: Record<Category, number> = {
  early: 0,
  building: 0,
  leadership: 0,
};
function getNextEraGradient(cat: Category) {
  const grads = ERA_GRADIENTS[cat];
  const idx = eraGradientIndex[cat] % grads.length;
  eraGradientIndex[cat]++;
  return grads[idx];
}
eraGradientIndex.early = 0;
eraGradientIndex.building = 0;
eraGradientIndex.leadership = 0;

const EVENTS: TimelineEvent[] = [
  {
    year: "1966",
    title: "Early Life",
    description:
      "Born in Rui Rameshwar, Latur (Maharashtra), into a family deeply rooted in education and values.",
    category: "early",
    icon: <Heart className="w-4 h-4" />,
    bgGradient: getNextEraGradient("early"),
    image: earlyLifePortraitImg,
    imageAlt:
      "Historic photograph from Rui Rameshwar, Latur (Maharashtra) — birthplace and family roots in an education- and values-driven home",
    /* Tall scan: vertical anchor for crop (object-cover) */
    imageObjectClass: "object-[center_10%]",
  },
  {
    year: "1983",
    title: "Beginning of MIT Journey",
    description:
      "Became the first applicant of MIT Pune, marking the start of a lifelong association with the institution.",
    category: "early",
    icon: <BookOpen className="w-4 h-4" />,
    bgGradient: getNextEraGradient("early"),
    image: beginningMitJourneyImg,
    imageAlt:
      "Early MIT Pune milestone photograph marking the beginning of Dr. Mangesh Karad’s journey with the institution",
    imageObjectClass: "object-[center_10%]",
  },
  {
    year: "1987",
    title: "Engineering Graduation",
    description:
      "Completed Bachelor's in Mechanical Engineering from MIT Pune.",
    category: "early",
    icon: <GraduationCap className="w-4 h-4" />,
    bgGradient: getNextEraGradient("early"),
    image: engineeringGraduationImg,
    imageAlt:
      "Engineering graduation milestone photograph from MIT Pune, commemorating degree completion",
    imageObjectClass: "object-[center_15%]",
  },
  {
    year: "1988",
    title: "Academic Career Begins",
    description:
      "Started professional journey as a Lecturer at MIT Pune, laying the foundation for a 35+ year academic career.",
    category: "early",
    icon: <BookOpen className="w-4 h-4" />,
    bgGradient: getNextEraGradient("early"),
    image: academicCareerBeginsImg,
    imageAlt:
      "Dr. Mangesh Karad with students during an E&TC lab opening and project exhibition at MIT",
    imageObjectClass: "object-[center_15%]",
  },
  {
    year: "1991",
    title: "Leadership in Challenging Times",
    description:
      "Took responsibility during a critical phase and led development of institutional infrastructure, including Polytechnic expansion.",
    category: "early",
    icon: <Landmark className="w-4 h-4" />,
    bgGradient: getNextEraGradient("early"),
    image: leadershipChallengingTimesImg,
    imageAlt:
      "SSPP bhoomipoojan ceremony — leaders gathered for a foundation ritual during an important institutional milestone",
    imageObjectClass: "object-[center_15%]",
  },
  {
    year: "1993–1995",
    title: "Institutional Vision Building",
    description:
      "Gained core experience in institutional development. Completed M.Tech (COEP). Initiated MIMER Medical College (Talegaon).",
    category: "building",
    icon: <Building2 className="w-4 h-4" />,
    bgGradient: getNextEraGradient("building"),
    image: institutionalVisionBuildingImg,
    imageAlt:
      "Talegaon campus planning session — institutional vision and development groundwork in the late 1990s",
    imageObjectClass: "object-[center_5%]",
  },
  {
    year: "1997",
    title: "Expansion of Engineering Education",
    description:
      "Established Maharashtra Academy of Engineering (MAE), Alandi, strengthening MIT's academic footprint.",
    category: "building",
    icon: <Building2 className="w-4 h-4" />,
    bgGradient: getNextEraGradient("building"),
    image: expansionEngineeringEducationImg,
    imageAlt:
      "Expansion of engineering education milestone — MAE Alandi campus planning and development phase",
    imageObjectClass: "object-[center_25%]",
  },
  {
    year: "1999",
    title: "Women's Empowerment Initiative",
    description:
      "Founded MIT Women's Engineering College, promoting inclusive education.",
    category: "building",
    icon: <Users className="w-4 h-4" />,
    bgGradient: getNextEraGradient("building"),
    image: womensEmpowermentInitiativeImg,
    imageAlt:
      "MIT Women's Engineering College milestone photograph celebrating women's empowerment and inclusive higher education",
  },
  {
    year: "2000–2001",
    title: "Specialized Education Growth",
    description:
      "Established MANET (Naval Education & Training), introducing niche technical programs.",
    category: "building",
    icon: <FlaskConical className="w-4 h-4" />,
    bgGradient: getNextEraGradient("building"),
    image: specializedEducationGrowthImg,
    imageAlt:
      "MANET inauguration of B.Sc. Nautical Science — specialized maritime and technical education milestone",
    imageObjectClass: "object-[center_10%]",
  },
  {
    year: "2002",
    title: "Landmark Campus Development",
    description:
      "Played a key role in acquiring 125-acre Raj Kapoor land, which became MIT ADT University campus.",
    category: "building",
    icon: <Landmark className="w-4 h-4" />,
    bgGradient: getNextEraGradient("building"),
    image: landmarkCampusDevelopmentImg,
    imageAlt:
      "Landmark campus development photograph — MIT ADT University grounds and signature architecture",
  },
  {
    year: "2004",
    title: "Global Recognition",
    description:
      "Received prestigious UNESCO UICEE Diamond Award for research in engineering education.",
    category: "building",
    icon: <Award className="w-4 h-4" />,
    bgGradient: getNextEraGradient("building"),
    image: globalRecognitionImg,
    imageAlt:
      "MIT Foundation Day celebration marking 25 years — stage ceremony honoring institutional recognition and milestones",
  },
  {
    year: "2006–2007",
    title: "Academic Diversification",
    description:
      "Established MIT College of Food Technology & MIT College of Management. Expanded into multidisciplinary education.",
    category: "building",
    icon: <GraduationCap className="w-4 h-4" />,
    bgGradient: getNextEraGradient("building"),
    image: academicDiversificationImg,
    imageAlt:
      "Academic diversification milestone — expansion into multidisciplinary institutes such as management and food technology",
  },
  {
    year: "2009",
    title: "Doctoral Achievement",
    description:
      "Completed Ph.D. in Management with focus on sustainability and societal impact.",
    category: "building",
    icon: <GraduationCap className="w-4 h-4" />,
    bgGradient: getNextEraGradient("building"),
    image: doctoralAchievementImg,
    imageAlt:
      "Doctoral completion — academic regalia and ceremony marking Ph.D. achievement in management",
  },
  {
    year: "2010",
    title: "National Recognition",
    description:
      "Awarded Maharashtra IT Award for contribution to IT Human Resource Development.",
    category: "leadership",
    icon: <Award className="w-4 h-4" />,
    bgGradient: getNextEraGradient("leadership"),
    image: nationalRecognitionImg,
    imageAlt:
      "National recognition — formal photograph honoring leadership and contribution to education and technology",
    imageObjectClass: "object-top",
  },
  {
    year: "2015–2016",
    title: "MIT ADT University Established",
    description:
      "Played a pivotal role in establishing MIT Art, Design & Technology University, realizing a long-term vision.",
    category: "leadership",
    icon: <Building2 className="w-4 h-4" />,
    bgGradient: getNextEraGradient("leadership"),
    image: mitAdtUniversityEstablishedImg,
    imageAlt:
      "MIT ADT University — campus photograph marking establishment of the art, design, and technology institution",
    imageObjectClass: "object-[center_10%]",
  },
  {
    year: "2017",
    title: "Executive Leadership",
    description:
      "Appointed Executive President of MIT ADT University, leading strategic growth and innovation.",
    category: "leadership",
    icon: <Landmark className="w-4 h-4" />,
    bgGradient: getNextEraGradient("leadership"),
    image: executiveLeadershipImg,
    imageAlt:
      "Executive leadership at MIT ADT University — formal address and institutional representation",
  },
  {
    year: "2019–2025",
    title: "Vice-Chancellor Leadership",
    description:
      "Served in key Vice-Chancellor roles, strengthening governance, academics, and global positioning.",
    category: "leadership",
    icon: <Star className="w-4 h-4" />,
    bgGradient: getNextEraGradient("leadership"),
    image: viceChancellorLeadershipImg,
    imageAlt:
      "Vice-chancellor leadership — academic procession or formal university gathering representing governance and global engagement",
  },
  {
    year: "2021",
    title: "Innovation Ecosystem Expansion",
    description:
      "Established Center for Research & Innovation (CRIYA) and strengthened startup ecosystem.",
    category: "leadership",
    icon: <Lightbulb className="w-4 h-4" />,
    bgGradient: getNextEraGradient("leadership"),
    image: innovationEcosystemExpansionImg,
    imageAlt:
      "Innovation ecosystem — research, entrepreneurship, and collaboration supporting CRIYA and startup growth",
  },
  {
    year: "2023–2026",
    title: "Future-Focused Education",
    description:
      "Launched advanced schools: School of Computing (2023) and School of Quantum AI & Supercomputing (2026).",
    category: "leadership",
    icon: <Cpu className="w-4 h-4" />,
    bgGradient: getNextEraGradient("leadership"),
    image: futureFocusedEducationImg,
    imageAlt:
      "Future-focused education — advanced computing and technology leadership on campus",
  },
  {
    year: "Present",
    title: "National & Global Influence",
    description:
      "Sr. VP – EPSI. President – PERA. Policy contributor & education reform leader. Driving holistic, multidisciplinary, and innovation-led education in India.",
    category: "leadership",
    icon: <Globe className="w-4 h-4" />,
    isPresent: true,
    bgGradient: getNextEraGradient("leadership"),
    image: nationalGlobalInfluenceImg,
    imageAlt:
      "MIT foundation day celebration — community and institutional gathering reflecting national and global influence in education",
  },
];

const ERA_META = {
  early: {
    color: "#70b285",
    label: "Early Career",
    range: "1966 – 1991",
  },
  building: {
    color: "#ed8040",
    label: "Institution Building",
    range: "1993 – 2009",
  },
  leadership: {
    color: "#522d7e",
    label: "Leadership & Recognition",
    range: "2010 – Present",
  },
};

// Era icon patterns rendered as SVG — purely decorative, no external deps
const ERA_ICON_PATTERN: Record<Category, React.ReactNode> = {
  early: (
    <svg
      viewBox="0 0 120 80"
      className="w-full h-full opacity-20"
      aria-hidden="true"
    >
      <circle
        cx="60"
        cy="40"
        r="28"
        fill="none"
        stroke="#70b285"
        strokeWidth="2"
      />
      <path
        d="M60 20 L70 35 L85 38 L74 50 L77 66 L60 57 L43 66 L46 50 L35 38 L50 35 Z"
        fill="#70b285"
        opacity="0.5"
      />
      <circle cx="60" cy="40" r="8" fill="#70b285" opacity="0.6" />
    </svg>
  ),
  building: (
    <svg
      viewBox="0 0 120 80"
      className="w-full h-full opacity-20"
      aria-hidden="true"
    >
      <rect
        x="30"
        y="20"
        width="60"
        height="45"
        fill="none"
        stroke="#ed8040"
        strokeWidth="2"
      />
      <rect x="40" y="35" width="12" height="12" fill="#ed8040" opacity="0.5" />
      <rect x="68" y="35" width="12" height="12" fill="#ed8040" opacity="0.5" />
      <rect x="50" y="47" width="20" height="18" fill="#ed8040" opacity="0.4" />
      <path
        d="M25 20 L60 6 L95 20"
        fill="none"
        stroke="#ed8040"
        strokeWidth="2"
      />
    </svg>
  ),
  leadership: (
    <svg
      viewBox="0 0 120 80"
      className="w-full h-full opacity-20"
      aria-hidden="true"
    >
      <path
        d="M60 10 L70 35 L98 35 L75 52 L84 76 L60 60 L36 76 L45 52 L22 35 L50 35 Z"
        fill="none"
        stroke="#522d7e"
        strokeWidth="2"
      />
      <path
        d="M60 20 L67 40 L84 40 L70 52 L76 68 L60 57 L44 68 L50 52 L36 40 L53 40 Z"
        fill="#522d7e"
        opacity="0.4"
      />
    </svg>
  ),
};

// ── Era Section Label ─────────────────────────────────────────
function EraSectionLabel({ category }: { category: Category }) {
  const meta = ERA_META[category];
  return (
    <div
      className="flex items-center justify-center my-10"
      data-ocid={`era-label-${category}`}
    >
      <div className="flex items-center gap-3">
        <div
          className="h-px w-16 opacity-30"
          style={{ background: meta.color }}
        />
        <div
          className="flex items-center gap-2 px-5 py-2 rounded-full border fluid-era-label font-semibold font-display"
          style={{
            borderColor: meta.color,
            color: meta.color,
            background: `${meta.color}10`,
            boxShadow: `0 2px 12px ${meta.color}22`,
          }}
        >
          <span
            className="w-2 h-2 rounded-full"
            style={{ background: meta.color }}
          />
          {meta.label}
          <span className="fluid-era-range font-normal opacity-60 ml-1">
            {meta.range}
          </span>
        </div>
        <div
          className="h-px w-16 opacity-30"
          style={{ background: meta.color }}
        />
      </div>
    </div>
  );
}

// ── Vertical Timeline Card ────────────────────────────────────
function TimelineCard({
  event,
  index,
  isLeft,
}: {
  event: TimelineEvent;
  index: number;
  isLeft: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const meta = ERA_META[event.category];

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
      { threshold: 0.15 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      data-ocid={`timeline-event-${event.year}`}
      className={`timeline-v-card ${isLeft ? "timeline-v-card-left" : "timeline-v-card-right"} ${visible ? "timeline-v-card-visible" : ""}`}
      style={{ transitionDelay: `${Math.min(index * 30, 150)}ms` }}
    >
      {/* Card */}
      <div
        className="timeline-card-v group"
        style={{ borderTop: `4px solid ${meta.color}` }}
      >
        {/* Hero: optional photo (no era tint), else gradient + pattern */}
        <div className="overflow-hidden relative fluid-timeline-img">
          {event.image ? (
            <img
              src={event.image}
              alt={event.imageAlt ?? ""}
              className={`absolute inset-0 z-0 h-full w-full object-cover ${event.imageObjectClass ?? "object-center"}`}
              loading="lazy"
            />
          ) : (
            <>
              <div
                className="absolute inset-0 z-0"
                style={{ background: event.bgGradient }}
              />
              <div className="absolute inset-0 z-[1] flex items-center justify-center">
                {ERA_ICON_PATTERN[event.category]}
              </div>
            </>
          )}
          {/* Era color accent bar at bottom */}
          <div
            className="absolute bottom-0 left-0 right-0 z-[2] h-1 opacity-40"
            style={{ background: meta.color }}
            aria-hidden="true"
          />
          {/* Year label overlay */}
          <div className="absolute top-3 left-3 z-[2]">
            <span
              className="fluid-timeline-year font-bold px-2.5 py-1 rounded-full text-white"
              style={{ background: meta.color, opacity: 0.85 }}
            >
              {event.year}
            </span>
          </div>
        </div>

        {/* Content */}
        <div className="fluid-card-p flex flex-col flex-1">
          {/* Era badge + present dot */}
          <div className="flex items-center gap-2 mb-3 flex-wrap">
            <span
              className="fluid-era-label font-semibold px-2.5 py-1 rounded-full font-display tracking-wide"
              style={{
                background: `${meta.color}15`,
                color: meta.color,
                border: `1px solid ${meta.color}35`,
              }}
            >
              {meta.label}
            </span>
            {event.isPresent && (
              <span className="relative flex h-2 w-2">
                <span
                  className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-70"
                  style={{ background: meta.color }}
                />
                <span
                  className="relative inline-flex rounded-full h-2 w-2"
                  style={{ background: meta.color }}
                />
              </span>
            )}
          </div>

          {/* Title */}
          <h3
            className="heading-display fluid-timeline-title leading-snug mb-2 min-w-0 line-clamp-2"
            style={{ color: "#1a1a2e", fontWeight: 700 }}
          >
            {event.title}
          </h3>

          {/* Description */}
          <p
            className="fluid-timeline-desc leading-relaxed flex-1 line-clamp-4"
            style={{ color: "#5a4a72" }}
          >
            {event.description}
          </p>
        </div>
      </div>

      {/* Connector line (hidden on mobile) */}
      <div
        className="timeline-v-connector hidden md:block"
        style={{ background: meta.color }}
        aria-hidden="true"
      />
    </div>
  );
}

// ── Spine Dot + Year Badge ────────────────────────────────────
function SpineDot({ event, index }: { event: TimelineEvent; index: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const meta = ERA_META[event.category];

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
      data-ocid={`timeline-dot-${event.year}`}
      className={`relative flex flex-col items-center z-10 transition-all duration-500 ${visible ? "opacity-100 scale-100" : "opacity-0 scale-75"}`}
      style={{ transitionDelay: `${Math.min(index * 30 + 80, 200)}ms` }}
    >
      {/* Year badge */}
      <div
        className="absolute -top-7 left-1/2 -translate-x-1/2 whitespace-nowrap px-3 py-1 rounded-full fluid-timeline-year font-bold text-white font-display tracking-wide"
        style={{ background: meta.color }}
      >
        {event.year}
      </div>

      {/* Dot outer ring */}
      <div
        className="w-5 h-5 rounded-full flex items-center justify-center ring-4 ring-white"
        style={{
          background: meta.color,
          boxShadow: `0 0 0 2px ${meta.color}40`,
        }}
      >
        <div className="w-2 h-2 rounded-full bg-white" />
      </div>
    </div>
  );
}

// ── Main Timeline Component ────────────────────────────────────
export default function Timeline() {
  const headerRef = useRef<HTMLDivElement>(null);
  const [headerVisible, setHeaderVisible] = useState(false);

  useEffect(() => {
    const el = headerRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setHeaderVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.3 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Build items with era section labels
  const items: React.ReactNode[] = [];
  let currentEra: Category | null = null;

  const orderedEvents = [...EVENTS].reverse();

  orderedEvents.forEach((event, idx) => {
    // Insert era label when era changes
    if (event.category !== currentEra) {
      currentEra = event.category;
      items.push(
        <EraSectionLabel
          key={`era-${event.category}`}
          category={event.category}
        />,
      );
    }

    const isLeft = idx % 2 === 0;

    items.push(
      <div key={event.year} className="timeline-v-row">
        {/* LEFT slot */}
        <div className="timeline-v-slot timeline-v-slot-left">
          {isLeft && <TimelineCard event={event} index={idx} isLeft={true} />}
        </div>

        {/* SPINE CENTER */}
        <div className="timeline-v-spine-col">
          <SpineDot event={event} index={idx} />
        </div>

        {/* RIGHT slot */}
        <div className="timeline-v-slot timeline-v-slot-right">
          {!isLeft && <TimelineCard event={event} index={idx} isLeft={false} />}
        </div>
      </div>,
    );
  });

  return (
    <section
      id="timeline"
      className="relative fluid-section-py overflow-hidden"
      style={{
        background:
          "linear-gradient(180deg, #f5f8f5 0%, #fdf8f5 50%, #f8f5ff 100%)",
      }}
      aria-labelledby="timeline-heading"
    >
      {/* Top gradient bar */}
      <div
        className="absolute top-0 left-0 right-0 h-1"
        style={{
          background: "linear-gradient(90deg, #70b285, #ed8040, #522d7e)",
        }}
        aria-hidden="true"
      />

      {/* Ambient orbs */}
      <div
        className="absolute top-20 left-1/4 w-96 h-96 rounded-full pointer-events-none"
        style={{
          background:
            "radial-gradient(circle, rgba(112,178,133,0.06) 0%, transparent 70%)",
        }}
        aria-hidden="true"
      />
      <div
        className="absolute bottom-40 right-1/4 w-96 h-96 rounded-full pointer-events-none"
        style={{
          background:
            "radial-gradient(circle, rgba(82,45,126,0.05) 0%, transparent 70%)",
        }}
        aria-hidden="true"
      />

      {/* ── Section Header ────────────────────────────────────── */}
      <div className="max-w-6xl 3xl:max-w-8xl 4xl:max-w-9xl 5xl:max-w-10xl mx-auto px-4 sm:px-6 lg:px-8 3xl:px-16 4xl:px-20 5xl:px-24">
        <div
          ref={headerRef}
          data-ocid="timeline-header"
          className={`text-center mb-16 transition-all duration-700 ease-out ${headerVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}`}
        >
          <div className="flex items-center justify-center gap-3 mb-5">
            <span className="h-px w-16 bg-gradient-to-r from-transparent to-[#70b285] rounded-full" />
            <span
              className="fluid-section-label font-semibold uppercase tracking-[0.25em] font-display"
              style={{ color: "#70b285" }}
            >
              Milestones
            </span>
            <span className="h-px w-16 bg-gradient-to-l from-transparent to-[#70b285] rounded-full" />
          </div>

          <h2
            id="timeline-heading"
            className="heading-display fluid-section-heading mb-4 md:whitespace-nowrap"
          >
            <span className="block md:inline heading-line-dark">
              A Journey of{" "}
            </span>
            <span className="block md:inline heading-line-orange">
              Visionary{" "}
            </span>
            <span className="block md:inline heading-line-green">
              Leadership
            </span>
          </h2>

          <p
            className="fluid-section-intro max-w-2xl mx-auto leading-relaxed"
            style={{ color: "#5a4a72" }}
          >
            Key milestones and achievements that shaped the path of leadership
          </p>
        </div>
      </div>

      {/* ── Vertical Timeline Body ──────────────────────────── */}
      <div className="max-w-6xl 3xl:max-w-8xl 4xl:max-w-9xl 5xl:max-w-10xl mx-auto px-4 sm:px-6 lg:px-8 3xl:px-16 4xl:px-20 5xl:px-24">
        <div className="timeline-v-container">
          {/* Vertical spine line */}
          <div className="timeline-v-spine-line" aria-hidden="true" />

          {/* Event rows */}
          {items}
        </div>
      </div>
    </section>
  );
}
