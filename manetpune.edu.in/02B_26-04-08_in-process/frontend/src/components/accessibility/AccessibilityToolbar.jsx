import React, { useState, useEffect } from "react";
import {
  Volume2,
  VolumeX,
  MousePointer,
  PersonStanding,
  Pause,
  Play,
  Contrast,
  Palette,
  Type,
  BookOpen,
} from "lucide-react";
import "./AccessibilityToolbar.css";

const AccessibilityToolbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [settings, setSettings] = useState({
    screenReader: false,
    bigCursor: false,
    readingGuide: false,
    pauseAnimations: false,
    highContrast: false,
    colorBlindMode: "none",
    fontSize: 100,
  });

  useEffect(() => {
    const saved = localStorage.getItem("accessibilitySettings");
    if (saved) {
      const parsed = JSON.parse(saved);
      setSettings(parsed);
      applySettings(parsed);
    }
  }, []);

  const applySettings = (newSettings) => {
    document.documentElement.classList.toggle(
      "big-cursor",
      newSettings.bigCursor,
    );
    document.documentElement.classList.toggle(
      "reading-guide",
      newSettings.readingGuide,
    );
    document.documentElement.classList.toggle(
      "pause-animations",
      newSettings.pauseAnimations,
    );
    document.documentElement.classList.toggle(
      "high-contrast",
      newSettings.highContrast,
    );
    document.documentElement.classList.remove(
      "colorblind-protanopia",
      "colorblind-deuteranopia",
      "colorblind-tritanopia",
    );

    if (newSettings.colorBlindMode !== "none") {
      document.documentElement.classList.add(
        `colorblind-${newSettings.colorBlindMode}`,
      );
    }
    document.documentElement.style.fontSize = `${newSettings.fontSize}%`;
  };

  const updateSetting = (key, value) => {
    const newSettings = { ...settings, [key]: value };
    setSettings(newSettings);
    applySettings(newSettings);
    localStorage.setItem("accessibilitySettings", JSON.stringify(newSettings));
  };

  const speak = (text) => {
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      window.speechSynthesis.speak(utterance);
    }
  };

  const resetSettings = () => {
    const defaultSettings = {
      screenReader: false,
      bigCursor: false,
      readingGuide: false,
      pauseAnimations: false,
      highContrast: false,
      colorBlindMode: "none",
      fontSize: 100,
    };
    setSettings(defaultSettings);
    applySettings(defaultSettings);
    localStorage.removeItem("accessibilitySettings");
  };

  useEffect(() => {
    if (settings.screenReader) {
      const handleMouseOver = (e) => {
        const text =
          e.target.innerText ||
          e.target.alt ||
          e.target.title ||
          e.target.ariaLabel;
        if (text) speak(text);
      };
      document.addEventListener("mouseover", handleMouseOver);
      return () => document.removeEventListener("mouseover", handleMouseOver);
    }
  }, [settings.screenReader]);

  useEffect(() => {
    if (settings.readingGuide) {
      const guideLine = document.querySelector(".reading-guide-line");
      const handleMouseMove = (e) => {
        if (guideLine) {
          guideLine.style.top = `${e.clientY}px`;
        }
      };
      document.addEventListener("mousemove", handleMouseMove);
      return () => document.removeEventListener("mousemove", handleMouseMove);
    }
  }, [settings.readingGuide]);

  return (
    <>
      <svg
        style={{
          position: "absolute",
          width: 0,
          height: 0,
          pointerEvents: "none",
        }}
        aria-hidden="true"
      >
        <defs>
          {/* red Blind */}
          <filter id="protanopia-filter">
            <feColorMatrix
              type="matrix"
              values="
      0.152 1.053 -0.205 0 0
      0.115 0.786 0.099 0 0
     -0.004 -0.048 1.052 0 0
      0 0 0 1 0"
            />
          </filter>
          {/* green Blind */}
          <filter id="deuteranopia-filter">
            <feColorMatrix
              type="matrix"
              values="
      0.367 0.861 -0.228 0 0
      0.280 0.673 0.047 0 0
     -0.012 0.043 0.969 0 0
      0 0 0 1 0"
            />
          </filter>
          {/* blue Blind */}
          <filter id="tritanopia-filter">
            <feColorMatrix
              type="matrix"
              values="
      1.255 -0.076 -0.179 0 0
     -0.078 0.931 0.148 0 0
      0.005 0.691 0.304 0 0
      0 0 0 1 0"
            />
          </filter>
        </defs>
      </svg>

      {!isOpen && (
        <button
          className="accessibility-toggle"
          onClick={() => setIsOpen(true)}
          aria-label="Accessibility Options"
        >
          <PersonStanding size={30} />
        </button>
      )}

      {isOpen && (
        <div className="accessibility-panel">
          <div className="accessibility-header">
            <h3>Accessibility</h3>
            <button onClick={() => setIsOpen(false)} className="acc-close-btn ">
              X
            </button>
          </div>

          <div className="accessibility-content">
            <div className="accessibility-option">
              <button
                className={`option-btn ${settings.screenReader ? "active" : ""}`}
                onClick={() => {
                  const newValue = !settings.screenReader;
                  updateSetting("screenReader", newValue);
                  if (newValue) speak("Screen reader enabled");
                }}
              >
                {settings.screenReader ? (
                  <Volume2 size={20} />
                ) : (
                  <VolumeX size={20} />
                )}
                <span>Screen Reader</span>
              </button>
            </div>

            <div className="accessibility-option">
              <button
                className={`option-btn ${settings.bigCursor ? "active" : ""}`}
                onClick={() => updateSetting("bigCursor", !settings.bigCursor)}
              >
                <MousePointer size={20} />
                <span>Big Cursor</span>
              </button>
            </div>

            <div className="accessibility-option">
              <button
                className={`option-btn ${settings.readingGuide ? "active" : ""}`}
                onClick={() =>
                  updateSetting("readingGuide", !settings.readingGuide)
                }
              >
                <BookOpen size={20} />
                <span>Reading Guide</span>
              </button>
            </div>

            <div className="accessibility-option">
              <button
                className={`option-btn ${settings.pauseAnimations ? "active" : ""}`}
                onClick={() =>
                  updateSetting("pauseAnimations", !settings.pauseAnimations)
                }
              >
                {settings.pauseAnimations ? (
                  <Play size={20} />
                ) : (
                  <Pause size={20} />
                )}
                <span>
                  {settings.pauseAnimations ? "Enable" : "Pause"} Animations
                </span>
              </button>
            </div>

            <div className="accessibility-option">
              <button
                className={`option-btn ${settings.highContrast ? "active" : ""}`}
                onClick={() =>
                  updateSetting("highContrast", !settings.highContrast)
                }
              >
                <Contrast size={20} />
                <span>High Contrast</span>
              </button>
            </div>

            <div className="accessibility-option full-width">
              <label>
                <Palette size={20} />
                <span>Color Blind Mode</span>
              </label>
              <select
                value={settings.colorBlindMode}
                onChange={(e) =>
                  updateSetting("colorBlindMode", e.target.value)
                }
              >
                <option value="none">None</option>
                <option value="protanopia">Red-Blind</option>
                <option value="tritanopia">Green-Blind</option>
                <option value="deuteranopia">Blue-Blind</option>
              </select>
            </div>

            <div className="accessibility-option full-width">
              <label>
                <Type size={20} />
                <span>Font Size: {settings.fontSize}%</span>
              </label>
              <input
                type="range"
                min="80"
                max="150"
                value={settings.fontSize}
                onChange={(e) =>
                  updateSetting("fontSize", parseInt(e.target.value))
                }
              />
            </div>

            <button className="reset-btn" onClick={resetSettings}>
              Reset All
            </button>
          </div>
        </div>
      )}

      {settings.readingGuide && <div className="reading-guide-line" />}
    </>
  );
};

export default AccessibilityToolbar;
