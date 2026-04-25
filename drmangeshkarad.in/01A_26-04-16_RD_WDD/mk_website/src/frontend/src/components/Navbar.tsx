import { Menu, X } from "lucide-react";
import { useCallback, useEffect, useState } from "react";

const navItems = [
  { label: "Key Initiative and Achievements", href: "#achievements" },
  { label: "Speeches & Addresses", href: "#speeches" },
  { label: "Research and Publications", href: "#research" },
  { label: "Timeline", href: "#timeline" },
  { label: "News", href: "#news" },
  { label: "Biography", href: "#biography" },
];

const sectionHrefs = navItems.map((i) => i.href);

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  /** Section hash matching a nav item, or null when near top (hero / logo home). */
  const [active, setActive] = useState<string | null>(null);

  const updateActiveFromScroll = useCallback(() => {
    const header = document.querySelector(
      '[data-ocid="navbar"]',
    ) as HTMLElement | null;
    const navH = header?.offsetHeight ?? 80;
    const y = window.scrollY;

    if (y < 48) {
      setActive(null);
      return;
    }

    const marker = y + navH + 12;
    let current: string | null = null;
    for (const href of sectionHrefs) {
      const el = document.querySelector(href);
      if (!el) continue;
      const top = (el as HTMLElement).offsetTop;
      if (top <= marker) current = href;
    }
    setActive(current);
  }, []);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 10);
      updateActiveFromScroll();
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", updateActiveFromScroll, {
      passive: true,
    });
    updateActiveFromScroll();
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", updateActiveFromScroll);
    };
  }, [updateActiveFromScroll]);

  const handleNavClick = (href: string) => {
    if (sectionHrefs.includes(href)) {
      setActive(href);
    } else {
      setActive(null);
    }
    setMenuOpen(false);
    const el = document.querySelector(href);
    if (el) el.scrollIntoView({ behavior: "smooth" });
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(updateActiveFromScroll);
    });
  };

  return (
    <header
      data-ocid="navbar"
      className={[
        "fixed top-0 left-0 right-0 z-50 transition-all duration-300",
        scrolled
          ? "bg-white shadow-nav border-b border-brand-purple/10"
          : "bg-white/95 backdrop-blur-sm",
      ].join(" ")}
    >
      <div className="max-w-7xl 3xl:max-w-8xl 4xl:max-w-9xl 5xl:max-w-10xl mx-auto px-4 sm:px-6 lg:px-8 3xl:px-16 4xl:px-20 5xl:px-24">
        <div className="flex items-center justify-between fluid-navbar-h">
          {/* Logo / Brand */}
          <button
            type="button"
            className="flex flex-col items-start group min-w-0"
            onClick={() => handleNavClick("#home")}
            aria-label="Go to home"
          >
            <span
              className="fluid-nav-brand font-bold leading-tight tracking-tight text-brand-purple group-hover:text-brand-orange transition-colors duration-200 truncate"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Dr. Mangesh Karad
            </span>
            <span
              className="fluid-nav-sub font-medium tracking-widest uppercase"
              style={{ color: "#ed8040", fontFamily: "var(--font-body)" }}
            >
              Executive President of MIT ADT University
            </span>
          </button>

          {/* Desktop: full inline links from xl up; below xl use menu button + drawer */}
          <nav
            className="hidden xl:flex items-center gap-0.5"
            aria-label="Primary navigation"
          >
            {navItems.map((item) => (
              <button
                key={item.href}
                type="button"
                data-ocid={`nav-${item.href.replace("#", "")}`}
                onClick={() => handleNavClick(item.href)}
                className={[
                  "relative px-2.5 py-2 fluid-nav-link font-medium tracking-wide transition-all duration-200 rounded-md whitespace-nowrap",
                  active === item.href
                    ? "text-brand-orange"
                    : "text-brand-purple/80 hover:text-brand-orange",
                ].join(" ")}
                aria-current={active === item.href ? "location" : undefined}
              >
                {item.label}
                <span
                  className={[
                    "absolute bottom-0 left-2.5 right-2.5 h-0.5 rounded-full bg-brand-orange transition-all duration-300",
                    active === item.href
                      ? "opacity-100 scale-x-100"
                      : "opacity-0 scale-x-0",
                  ].join(" ")}
                />
              </button>
            ))}
          </nav>

          {/* Below xl: menu toggle (all items in drawer) */}
          <button
            type="button"
            data-ocid="nav-hamburger"
            className="xl:hidden flex items-center justify-center w-10 h-10 shrink-0 rounded-lg text-brand-purple hover:bg-brand-purple/10 transition-all duration-200"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
          >
            {menuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {/* Drawer: below xl (replaces compact row + “More”) */}
      <div
        data-ocid="nav-mobile-menu"
        className={[
          "xl:hidden overflow-hidden transition-all duration-300 ease-in-out bg-white border-t border-brand-purple/10",
          menuOpen ? "max-h-screen opacity-100" : "max-h-0 opacity-0",
        ].join(" ")}
        aria-hidden={!menuOpen}
      >
        <nav className="px-4 py-3 flex flex-col gap-1">
          {navItems.map((item) => (
            <button
              key={item.href}
              type="button"
              data-ocid={`nav-mobile-${item.href.replace("#", "")}`}
              onClick={() => handleNavClick(item.href)}
              className={[
                "w-full text-left px-4 py-3 rounded-lg text-[calc(0.875rem+2px)] font-medium transition-all duration-200",
                active === item.href
                  ? "bg-brand-orange text-white"
                  : "text-brand-purple hover:bg-brand-purple/10 hover:text-brand-orange",
              ].join(" ")}
              aria-current={active === item.href ? "location" : undefined}
            >
              {item.label}
            </button>
          ))}
        </nav>
        <div className="px-4 py-3 border-t border-brand-purple/10">
          <p
            className="text-xs text-brand-purple/50 text-center"
            style={{ fontFamily: "var(--font-body)" }}
          >
            Official Website of Dr. Mangesh Karad
          </p>
        </div>
      </div>
    </header>
  );
}
