import { useEffect, useRef, useState } from "react";

import { ConvocationPdfDialogBody } from "@/components/ConvocationPdfDialogBody";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { ExternalLink } from "lucide-react";

interface ConvocationEntry {
  number: string;
  heading: string;
  content: string;
  highlights: string[];
  /** Public URL to PDF for full view in dialog. */
  pdfSrc?: string;
  /** Raster preview of the first PDF page (generated asset). */
  thumbSrc?: string;
}

const entries: ConvocationEntry[] = [
  {
    number: "01",
    pdfSrc: "/assets/convocation/convocation-1.pdf",
    thumbSrc: "/assets/convocation/convocation-1-cover.png",
    heading: "The Beginning of a Legacy",
    content:
      "The inaugural convocation marked a historic milestone as MIT-ADT University celebrated its first graduating batch, setting the foundation for a tradition of excellence.",
    highlights: [
      "First-ever convocation",
      "Establishment of academic legacy",
      "Vision of world-class education initiated",
    ],
  },
  {
    number: "02",
    pdfSrc: "/assets/convocation/convocation-2.pdf",
    thumbSrc: "/assets/convocation/convocation-2-cover.png",
    heading: "Scaling New Academic Milestones",
    content:
      "The second convocation celebrated rapid institutional growth, awarding degrees to 727 graduates and reinforcing MIT-ADT's commitment to innovation and multidisciplinary learning.",
    highlights: [
      "727 graduates awarded",
      "Presence of ISRO scientist G. Madhavan Nair",
      "Strong focus on innovation & holistic education",
    ],
  },
  {
    number: "03",
    pdfSrc: "/assets/convocation/convocation-3.pdf",
    thumbSrc: "/assets/convocation/convocation-3-cover.png",
    heading: "Resilience in the Face of Change",
    content:
      "Amid the COVID-19 pandemic, the university ensured uninterrupted learning and successfully conducted convocation, showcasing resilience and digital transformation in education.",
    highlights: [
      "Conducted during COVID-19",
      "Seamless online learning & evaluation",
      "Strengthened global academic approach",
    ],
  },
  {
    number: "04",
    pdfSrc: "/assets/convocation/convocation-4.pdf",
    thumbSrc: "/assets/convocation/convocation-4-cover.png",
    heading: "Innovation-Driven Academic Excellence",
    content:
      "The 4th convocation highlighted innovation, research achievements, and student success, with strong emphasis on national development and technological advancement.",
    highlights: [
      "Chief Guest: DRDO Chairman Dr. G. Satheesh Reddy",
      "Focus on defence innovation & research",
      "Recognition for innovation ecosystem",
    ],
  },
  {
    number: "05",
    pdfSrc: "/assets/convocation/convocation-5.pdf",
    thumbSrc: "/assets/convocation/convocation-5-cover.png",
    heading: "Celebrating Academic Excellence at Scale",
    content:
      "With over 2315 graduates, the 5th convocation showcased academic excellence and global scientific leadership through distinguished guests from ISRO and academia.",
    highlights: [
      "2315 graduates",
      "Chief Guest: ISRO Chairman Dr. S. Somanath",
      "Strong research & global academic recognition",
    ],
  },
  {
    number: "06",
    pdfSrc: "/assets/convocation/convocation-6.pdf",
    thumbSrc: "/assets/convocation/convocation-6-cover.png",
    heading: "Honouring Achievement & National Impact",
    content:
      "The 6th convocation celebrated 2,805 graduates while emphasizing nation-building, innovation, and excellence through leadership and scientific achievements.",
    highlights: [
      "2,805 graduates",
      "Chief Guest: Nitin Gadkari",
      "Bharat Ratna Dr. APJ Abdul Kalam Excellence Award",
    ],
  },
  {
    number: "07",
    pdfSrc: "/assets/convocation/convocation-7.pdf",
    thumbSrc: "/assets/convocation/convocation-7-cover.png",
    heading: "Empowering the Next Generation Leaders",
    content:
      "The 7th convocation honored nearly 2,972 graduates, reinforcing MIT-ADT's vision of leadership, innovation, and global readiness.",
    highlights: [
      "2,972 graduates",
      "Chief Guest: Governor of Maharashtra",
      "Focus on leadership & global impact",
    ],
  },
  {
    number: "08",
    pdfSrc: "/assets/convocation/convocation-8.pdf",
    thumbSrc: "/assets/convocation/convocation-8-cover.png",
    heading: "Shaping Future Leaders for Viksit Bharat",
    content:
      "The 8th convocation celebrated 3,334 graduates, emphasizing innovation, leadership, and the vision of a developed India by 2047.",
    highlights: [
      "3,334 graduates",
      "Chief Guest: Governor of Rajasthan",
      "Vision: Viksit Bharat 2047",
    ],
  },
];

// Cycling accent colors per entry (orange, green, purple)
const accentColors = [
  {
    bg: "rgba(237,128,64,0.06)",
    pill: "rgba(237,128,64,0.12)",
    text: "#ed8040",
    border: "rgba(237,128,64,0.25)",
  },
  {
    bg: "rgba(112,178,133,0.06)",
    pill: "rgba(112,178,133,0.12)",
    text: "#70b285",
    border: "rgba(112,178,133,0.25)",
  },
  {
    bg: "rgba(82,45,126,0.06)",
    pill: "rgba(82,45,126,0.10)",
    text: "#522d7e",
    border: "rgba(82,45,126,0.22)",
  },
  {
    bg: "rgba(237,128,64,0.06)",
    pill: "rgba(237,128,64,0.12)",
    text: "#ed8040",
    border: "rgba(237,128,64,0.25)",
  },
  {
    bg: "rgba(112,178,133,0.06)",
    pill: "rgba(112,178,133,0.12)",
    text: "#70b285",
    border: "rgba(112,178,133,0.25)",
  },
  {
    bg: "rgba(82,45,126,0.06)",
    pill: "rgba(82,45,126,0.10)",
    text: "#522d7e",
    border: "rgba(82,45,126,0.22)",
  },
  {
    bg: "rgba(237,128,64,0.06)",
    pill: "rgba(237,128,64,0.12)",
    text: "#ed8040",
    border: "rgba(237,128,64,0.25)",
  },
  {
    bg: "rgba(112,178,133,0.06)",
    pill: "rgba(112,178,133,0.12)",
    text: "#70b285",
    border: "rgba(112,178,133,0.25)",
  },
];

type ViewerState = { kind: "pdf"; url: string; title: string } | null;

export default function SpeeachesAndAddresses() {
  const rowRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [viewer, setViewer] = useState<ViewerState>(null);

  useEffect(() => {
    const observers: IntersectionObserver[] = [];

    for (let i = 0; i < rowRefs.current.length; i++) {
      const el = rowRefs.current[i];
      if (!el) continue;
      const obs = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) {
            setTimeout(() => {
              el.classList.add("speeches-row-visible");
            }, i * 80);
            obs.disconnect();
          }
        },
        { threshold: 0.1 },
      );
      obs.observe(el);
      observers.push(obs);
    }

    return () => {
      for (const o of observers) o.disconnect();
    };
  }, []);

  function openEntry(entry: ConvocationEntry) {
    const n = Number.parseInt(entry.number, 10);
    const title = `Convocation ${n} — address`;
    if (entry.pdfSrc) {
      setViewer({ kind: "pdf", url: entry.pdfSrc, title });
    }
  }

  return (
    <section
      id="speeches"
      className="speeches-section fluid-section-py"
      style={{ background: "#f9f8f6" }}
    >
      <div className="container-fluid">
        {/* ── Section heading ── */}
        <div className="speeches-header">
          <span
            className="fluid-section-label"
            style={{
              display: "inline-block",
              textTransform: "uppercase",
              letterSpacing: "0.18em",
              fontFamily: "Nunito Sans, sans-serif",
              fontWeight: 700,
              color: "#ed8040",
              background: "rgba(237,128,64,0.10)",
              border: "1px solid rgba(237,128,64,0.22)",
              borderRadius: "999px",
              padding: "0.35em 1.1em",
              marginBottom: "clamp(1.2rem, 2vw, 2.5rem)",
            }}
          >
            Speeches &amp; Addresses
          </span>

          <h2
            className="heading-display fluid-section-heading mb-4 text-center"
            style={{ lineHeight: 1.15 }}
          >
            <span className="heading-line-dark block md:inline">
              Voices of{" "}
            </span>
            <span className="heading-line-orange block md:inline">
              Leadership &amp;{" "}
            </span>
            <span className="heading-line-green block md:inline">Vision</span>
          </h2>

          <p
            className="fluid-section-intro mx-auto max-w-2xl px-2 text-center sm:px-0"
            style={{
              color: "#5a4a72",
              fontFamily: "var(--font-body)",
            }}
          >
            {
              "Convocation addresses on vision, milestones, and leadership at MIT\u00a0ADT University."
            }
          </p>

          <div className="mt-5 mb-[clamp(2rem,4vw,5rem)] flex justify-center gap-1.5">
            <div
              className="h-1 w-4 rounded-full"
              style={{ background: "#ed8040" }}
              aria-hidden="true"
            />
            <div
              className="h-1 w-8 rounded-full"
              style={{ background: "#522d7e" }}
              aria-hidden="true"
            />
            <div
              className="h-1 w-16 rounded-full"
              style={{ background: "#70b285" }}
              aria-hidden="true"
            />
          </div>
        </div>

        {/* ── Entry rows ── */}
        <div className="speeches-list">
          {entries.map((entry, i) => {
            const accent = accentColors[i];
            return (
              <div
                key={entry.number}
                ref={(el) => {
                  rowRefs.current[i] = el;
                }}
                className="speeches-row"
                data-ocid={`speeches-entry-${entry.number}`}
                style={{ background: accent.bg, borderColor: accent.border }}
              >
                {/* PDF preview (opens full document in dialog) */}
                <div className="speeches-number-col">
                  {entry.pdfSrc && entry.thumbSrc ? (
                    <div
                      className="speeches-pdf-thumb"
                      style={{ borderColor: accent.border }}
                    >
                      <img
                        src={entry.thumbSrc}
                        alt=""
                        aria-hidden="true"
                        className="speeches-pdf-thumb-img"
                        width={623}
                        height={880}
                        loading="lazy"
                        decoding="async"
                      />
                      <button
                        type="button"
                        className="speeches-pdf-thumb-hit"
                        onClick={() => openEntry(entry)}
                        aria-label={`Open convocation ${Number.parseInt(entry.number, 10)} address as full PDF`}
                      />
                      <span className="speeches-pdf-thumb-cta speeches-pdf-thumb-hint--bar pointer-events-none">
                        <ExternalLink
                          className="speeches-pdf-thumb-cta-icon"
                          style={{ color: accent.text }}
                          aria-hidden="true"
                          strokeWidth={2}
                        />
                        <span className="speeches-pdf-thumb-cta-text">
                          <span className="speeches-pdf-thumb-cta-label">
                            Open
                          </span>
                          <span className="speeches-pdf-thumb-cta-muted">
                            full document
                          </span>
                        </span>
                      </span>
                    </div>
                  ) : null}
                </div>

                {/* Content */}
                <div className="speeches-content-col">
                  <div
                    className="speeches-convocation-tag"
                    style={{ color: accent.text, borderColor: accent.border }}
                  >
                    Convocation {Number.parseInt(entry.number, 10)}
                  </div>

                  <h3 className="speeches-entry-heading">{entry.heading}</h3>

                  <p className="speeches-entry-para">{entry.content}</p>

                  <div className="speeches-highlights">
                    {entry.highlights.map((hl) => (
                      <span
                        key={hl}
                        className="speeches-pill"
                        style={{
                          background: accent.pill,
                          borderColor: accent.border,
                          color: accent.text,
                        }}
                      >
                        {hl}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <Dialog
        open={viewer !== null}
        onOpenChange={(o) => !o && setViewer(null)}
      >
        <DialogContent
          showCloseButton
          className="speeches-pdf-dialog-content flex h-[90vh] max-h-[90vh] w-[80vw] max-w-[80vw] flex-col gap-0 overflow-hidden p-3 sm:max-w-[80vw]"
        >
          {viewer?.kind === "pdf" ? (
            <ConvocationPdfDialogBody
              key={viewer.url}
              url={viewer.url}
              title={viewer.title}
            />
          ) : null}
        </DialogContent>
      </Dialog>

      {/* Component-scoped styles */}
      <style>{`
        /* ── Header ── */
        .speeches-header {
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
        }

        /* ── List wrapper ── */
        .speeches-list {
          display: flex;
          flex-direction: column;
        }

        /* ── Single row ── */
        .speeches-row {
          display: grid;
          grid-template-columns: clamp(140px, 16vw, 260px) 1fr;
          align-items: center;
          border: 1px solid transparent;
          border-bottom: 1px solid;
          border-image: linear-gradient(90deg, #ed8040 0%, #70b285 100%) 1;
          padding: clamp(0.85rem, 1.5vw, 1.75rem) 0;
          gap: clamp(0.75rem, 2vw, 2.25rem);

          /* entrance animation */
          opacity: 0;
          transform: translateY(32px);
          transition: opacity 0.6s cubic-bezier(0.4,0,0.2,1),
                      transform 0.6s cubic-bezier(0.4,0,0.2,1);
        }

        .speeches-row.speeches-row-visible {
          opacity: 1;
          transform: translateY(0);
        }

        .speeches-row:first-child {
          border-top: 1px solid;
          border-top-image: linear-gradient(90deg, #ed8040 0%, #70b285 100%) 1;
          border-top-color: rgba(237,128,64,0.2);
        }

        /* ── PDF preview column (replaces large outline numbers) ── */
        .speeches-number-col {
          display: flex;
          align-items: center;
          justify-content: center;
          padding: clamp(0.25rem, 0.8vw, 1rem) clamp(0.5rem, 2vw, 2.5rem);
        }

        .speeches-pdf-thumb {
          position: relative;
          width: 100%;
          max-width: min(100%, 220px);
          border-radius: 12px;
          border-width: 2px;
          border-style: solid;
          overflow: hidden;
          background: rgba(255, 255, 255, 0.55);
          box-shadow: 0 4px 22px rgba(0, 0, 0, 0.07);
          transition: transform 0.2s ease, box-shadow 0.2s ease;
        }

        .speeches-pdf-thumb:hover {
          transform: translateY(-2px);
          box-shadow: 0 10px 32px rgba(0, 0, 0, 0.11);
        }

        .speeches-pdf-thumb-hit {
          position: absolute;
          inset: 0;
          z-index: 1;
          margin: 0;
          padding: 0;
          border: 0;
          border-radius: inherit;
          background: transparent;
          cursor: pointer;
        }

        .speeches-pdf-thumb-hit:focus-visible {
          outline: 2px solid #ed8040;
          outline-offset: 2px;
        }

        .speeches-pdf-thumb-hint--bar {
          position: relative;
          z-index: 2;
        }

        .speeches-pdf-thumb-cta {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.45rem;
          padding: 0.45rem 0.6rem 0.5rem;
          background: linear-gradient(
            180deg,
            rgba(255, 255, 255, 0.72) 0%,
            rgba(252, 252, 253, 0.96) 55%,
            #fafafb 100%
          );
          border-top: 1px solid rgba(26, 26, 46, 0.09);
          box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.65);
          font-family: "Nunito Sans", sans-serif;
          line-height: 1.2;
        }

        .speeches-pdf-thumb:hover .speeches-pdf-thumb-cta {
          background: linear-gradient(
            180deg,
            rgba(255, 255, 255, 0.88) 0%,
            rgba(255, 255, 255, 0.98) 100%
          );
          border-top-color: rgba(26, 26, 46, 0.12);
        }

        .speeches-pdf-thumb-cta-icon {
          width: 0.8125rem;
          height: 0.8125rem;
          flex-shrink: 0;
          opacity: 0.92;
        }

        .speeches-pdf-thumb-cta-text {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 0.06rem;
          text-align: center;
        }

        .speeches-pdf-thumb-cta-label {
          font-size: 0.6875rem;
          font-weight: 700;
          letter-spacing: 0.04em;
          text-transform: uppercase;
          color: #2a2a36;
        }

        .speeches-pdf-thumb-cta-muted {
          font-family: "Poppins", sans-serif;
          font-size: 0.625rem;
          font-weight: 400;
          letter-spacing: 0.02em;
          color: rgba(42, 42, 54, 0.58);
        }

        .speeches-pdf-thumb-img {
          display: block;
          width: 100%;
          height: clamp(11rem, 26vw, 15.5rem);
          object-fit: cover;
          object-position: top center;
          pointer-events: none;
          background: #ececee;
        }

        /* ── Content column ── */
        .speeches-content-col {
          display: flex;
          flex-direction: column;
          gap: clamp(0.45rem, 0.9vw, 1rem);
          padding: clamp(0.25rem, 0.55vw, 0.65rem) 0;
        }

        .speeches-convocation-tag {
          font-family: "Nunito Sans", sans-serif;
          font-weight: 700;
          font-size: clamp(0.625rem, 0.7vw, 0.8125rem);
          text-transform: uppercase;
          letter-spacing: 0.12em;
          border: 1px solid;
          border-radius: 999px;
          display: inline-block;
          padding: 0.18em 0.75em;
          width: fit-content;
        }

        .speeches-entry-heading {
          font-family: "Nunito Sans", sans-serif;
          font-weight: 800;
          font-size: calc(clamp(1.05rem, 1.25vw, 1.5rem) + 6px);
          color: #1a1a2e;
          line-height: 1.28;
          margin: 0;
        }

        .speeches-entry-para {
          font-family: "Poppins", sans-serif;
          font-size: calc(clamp(0.8125rem, 0.95vw, 1rem) + 2px);
          color: #444;
          line-height: 1.65;
          margin: 0;
          max-width: 72ch;
        }

        /* ── Highlight pills ── */
        .speeches-highlights {
          display: flex;
          flex-wrap: wrap;
          gap: clamp(0.4rem, 0.8vw, 0.75rem);
        }

        .speeches-pill {
          font-family: "Poppins", sans-serif;
          font-size: clamp(0.625rem, 0.72vw, 0.8125rem);
          font-weight: 500;
          border: 1px solid;
          border-radius: 999px;
          padding: 0.22em 0.72em;
          white-space: nowrap;
        }

        /* ── Tablet (768–1023px) ── */
        @media (max-width: 1023px) {
          .speeches-row {
            grid-template-columns: clamp(120px, 22vw, 200px) 1fr;
          }
          .speeches-pdf-thumb {
            max-width: min(100%, 200px);
          }
        }

        /* ── Mobile (< 768px) ── */
        @media (max-width: 767px) {
          .speeches-row {
            grid-template-columns: 1fr;
            gap: 0.65rem;
            padding: clamp(0.85rem, 4vw, 1.35rem) clamp(1rem, 5vw, 1.75rem);
          }
          .speeches-number-col {
            justify-content: stretch;
            align-items: stretch;
            width: 100%;
            padding: 0;
          }
          .speeches-pdf-thumb {
            max-width: none;
            width: 100%;
          }
          .speeches-content-col {
            padding: 0 0 clamp(0.35rem, 2vw, 0.65rem) 0;
            gap: clamp(0.45rem, 2vw, 0.85rem);
          }
          .speeches-entry-heading {
            font-size: calc(clamp(1rem, 4.2vw, 1.35rem) + 6px);
          }
          .speeches-entry-para {
            font-size: calc(clamp(0.78rem, 3.2vw, 0.9375rem) + 2px);
          }
          .speeches-highlights {
            gap: clamp(0.4rem, 2vw, 0.65rem);
            flex-wrap: wrap;
          }
          .speeches-pill {
            font-size: clamp(0.6rem, 2.5vw, 0.75rem);
            padding: 0.3em 0.7em;
            white-space: normal;
            word-break: break-word;
          }
        }

        /* ── Large screens (1800px+) — modest scale-up only ── */
        @media (min-width: 1800px) {
          .speeches-entry-heading {
            font-size: calc(clamp(1.35rem, 1.1vw, 1.65rem) + 6px);
          }
          .speeches-entry-para {
            font-size: calc(clamp(0.9375rem, 0.85vw, 1.0625rem) + 2px);
          }
          .speeches-pill {
            font-size: clamp(0.75rem, 0.65vw, 0.875rem);
          }
        }

        /* ── Reduced motion ── */
        @media (prefers-reduced-motion: reduce) {
          .speeches-row {
            opacity: 1;
            transform: none;
            transition: none;
          }
        }
      `}</style>
    </section>
  );
}
