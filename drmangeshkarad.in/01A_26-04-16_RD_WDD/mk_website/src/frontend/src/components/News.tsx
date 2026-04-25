import { useEffect, useMemo, useRef, useState } from "react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import { NEWS_BY_YEAR, type NewsMediaItem } from "@/data/newsByYear";

const THUMB_STYLE = `
  .news-thumb { aspect-ratio: 4/3; }
  @media (min-width: 768px) { .news-thumb { aspect-ratio: 16/10; } }
`;

function formatYearTabs(years: number[]) {
  return [...years].sort((a, b) => b - a);
}

function NewsImageDialog({ item }: { item: NewsMediaItem }) {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <button
          type="button"
          className="group w-full text-left"
          data-ocid={`news-thumb-${item.id}`}
          aria-label={`Open news: ${item.title}`}
        >
          <div className="relative overflow-hidden rounded-xl border border-border bg-card shadow-card transition-all duration-300 group-hover:-translate-y-0.5 group-hover:shadow-[0_10px_34px_rgba(0,0,0,0.10)]">
            <div className="news-thumb w-full">
              <img
                src={item.thumbSrc}
                alt={item.title}
                className="h-full w-full object-cover object-center"
                loading="lazy"
                decoding="async"
              />
            </div>
            <div className="p-3">
              <p className="text-sm font-semibold text-foreground line-clamp-2">
                {item.title}
              </p>
              {item.dateLabel && (
                <p className="mt-1 text-xs text-muted-foreground">
                  {item.dateLabel}
                </p>
              )}
            </div>
          </div>
        </button>
      </DialogTrigger>

      <DialogContent className="w-[90vw] max-w-5xl overflow-hidden p-0">
        <div className="bg-background">
          <DialogHeader className="px-5 pt-5 pb-3">
            <DialogTitle className="text-base sm:text-lg">
              {item.title}
            </DialogTitle>
            {item.dateLabel && (
              <DialogDescription className="text-sm">
                {item.dateLabel}
              </DialogDescription>
            )}
          </DialogHeader>
          <div className="px-5 pb-5">
            <div className="relative overflow-hidden rounded-xl border border-border bg-muted/20">
              <img
                src={item.imageSrc}
                alt={item.title}
                className="max-h-[80vh] w-full bg-black/5 object-contain"
                loading="lazy"
                decoding="async"
              />
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export default function News() {
  const sectionRef = useRef<HTMLElement>(null);
  const [cardsVisible, setCardsVisible] = useState(false);
  const [titleVisible, setTitleVisible] = useState(false);

  const years = useMemo(() => {
    const ys = Object.keys(NEWS_BY_YEAR).map((y) => Number(y));
    return formatYearTabs(ys);
  }, []);

  const [activeYear, setActiveYear] = useState<number>(() => years[0] ?? 0);

  const items = NEWS_BY_YEAR[activeYear] ?? [];

  useEffect(() => {
    if (activeYear === 0 && years.length) setActiveYear(years[0]);
  }, [activeYear, years]);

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

  return (
    <section
      id="news"
      ref={sectionRef}
      className="relative fluid-section-py overflow-hidden"
      style={{
        background:
          "linear-gradient(160deg, #f8f5ff 0%, #fdf9f5 50%, #f5fbf7 100%)",
      }}
    >
      <style>{THUMB_STYLE}</style>

      <div className="max-w-7xl 3xl:max-w-8xl 4xl:max-w-9xl 5xl:max-w-10xl mx-auto px-4 sm:px-6 lg:px-8 3xl:px-16 4xl:px-20 5xl:px-24">
        <div
          className="text-center mb-10"
          style={{
            opacity: titleVisible ? 1 : 0,
            transform: titleVisible ? "translateY(0)" : "translateY(20px)",
            transition:
              "opacity 0.8s ease, transform 0.8s cubic-bezier(0.16,1,0.3,1)",
          }}
          data-ocid="news-heading"
        >
          <h2 className="heading-display fluid-section-heading mb-4">
            <span style={{ color: "#1a1a2e" }}>Media &amp; </span>
            <span style={{ color: "#ed8040" }}>Mentions</span>
          </h2>
          <p
            className="mx-auto max-w-[820px] fluid-body"
            style={{ color: "#5a4a72" }}
          >
            Browse news coverage by year. Click any thumbnail to view the full
            clipping.
          </p>
        </div>

        <div className="mx-auto mb-8 max-w-2xl">
          <Separator className="bg-[#ed8040]/20" />
        </div>

        <div
          className="flex flex-wrap justify-center gap-2 mb-8"
          role="tablist"
          aria-label="News years"
        >
          {years.map((y) => {
            const active = y === activeYear;
            return (
              <button
                key={y}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveYear(y)}
                className="min-w-[88px] px-4 py-2 rounded-full text-sm font-semibold tracking-[0.18em] uppercase transition-all"
                style={{
                  background: active ? "rgba(237,128,64,0.12)" : "#ffffff",
                  border: active
                    ? "1px solid rgba(237,128,64,0.35)"
                    : "1px solid rgba(90,74,114,0.15)",
                  color: active ? "#ed8040" : "#5a4a72",
                  fontFamily: "var(--font-body)",
                  boxShadow: active
                    ? "0 10px 24px rgba(237,128,64,0.10)"
                    : "none",
                }}
                data-ocid={`news-year-${y}`}
              >
                {y}
              </button>
            );
          })}
        </div>

        <div
          className="grid grid-cols-1 items-stretch fluid-grid-gap sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
          style={{
            opacity: cardsVisible ? 1 : 0,
            transform: cardsVisible ? "translateY(0)" : "translateY(18px)",
            transition:
              "opacity 0.7s ease, transform 0.7s cubic-bezier(0.16,1,0.3,1)",
          }}
          data-ocid="news-grid"
        >
          {items.map((it) => (
            <NewsImageDialog key={it.id} item={it} />
          ))}
        </div>
      </div>
    </section>
  );
}
