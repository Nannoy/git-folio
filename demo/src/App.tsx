import React, { useState } from "react";
import { GitFolioCard } from "@nannoy/git-folio/react";
import "./App.css";

// ─── Constants ───────────────────────────────────────────────────────────────

const ACCENTS = [
  { label: "Teal",   value: "#2dd4bf", rgb: "45, 212, 191"  },
  { label: "Violet", value: "#a78bfa", rgb: "167, 139, 250" },
  { label: "Coral",  value: "#fb7185", rgb: "251, 113, 133" },
  { label: "Amber",  value: "#fbbf24", rgb: "251, 191, 36"  },
  { label: "Sky",    value: "#38bdf8", rgb: "56, 189, 248"  },
] as const;

type Accent = (typeof ACCENTS)[number];
type Theme   = "auto" | "light" | "dark";
type Variant = "full" | "compact";

// ─── Sub-components ───────────────────────────────────────────────────────────

interface ToggleProps {
  checked:  boolean;
  onChange: (value: boolean) => void;
  id:       string;
}

function Toggle({ checked, onChange, id }: ToggleProps) {
  return (
    <label className="demo-toggle" htmlFor={id}>
      <input
        id={id}
        type="checkbox"
        checked={checked}
        onChange={e => onChange(e.target.checked)}
      />
      <span className="demo-toggle-track" />
    </label>
  );
}

interface SegmentControlProps<T extends string> {
  options: ReadonlyArray<{ value: T; label: string }>;
  value:   T;
  onChange:(value: T) => void;
}

function SegmentControl<T extends string>({
  options,
  value,
  onChange,
}: SegmentControlProps<T>) {
  return (
    <div className="demo-seg" role="group">
      {options.map(opt => (
        <button
          key={opt.value}
          type="button"
          className={opt.value === value ? "demo-seg-btn demo-seg-btn--active" : "demo-seg-btn"}
          onClick={() => onChange(opt.value)}
          aria-pressed={opt.value === value}
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
}

// ─── App ─────────────────────────────────────────────────────────────────────

const THEME_OPTIONS   = [
  { value: "auto"    as Theme,   label: "Auto"    },
  { value: "light"   as Theme,   label: "Light"   },
  { value: "dark"    as Theme,   label: "Dark"    },
] as const;

const VARIANT_OPTIONS = [
  { value: "full"    as Variant, label: "Full"    },
  { value: "compact" as Variant, label: "Compact" },
] as const;

export default function App() {
  const [username,     setUsername]     = useState("torvalds");
  const [theme,        setTheme]        = useState<Theme>("auto");
  const [variant,      setVariant]      = useState<Variant>("full");
  const [accent,       setAccent]       = useState<Accent>(ACCENTS[0]);
  const [showLangs,    setShowLangs]    = useState(true);
  const [showContribs, setShowContribs] = useState(true);
  const [activeUser,   setActiveUser]   = useState("");
  const [cardKey,      setCardKey]      = useState(0);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setActiveUser(username);
    setCardKey(k => k + 1);
  }

  const cssVars = {
    "--accent":     accent.value,
    "--accent-rgb": accent.rgb,
  } as React.CSSProperties;

  return (
    <div style={cssVars}>
      {/* Ambient decorations */}
      <div className="demo-bg" aria-hidden="true">
        <div className="demo-orb demo-orb--1" />
        <div className="demo-orb demo-orb--2" />
      </div>
      <div className="demo-grid" aria-hidden="true" />

      <div className="demo-shell">
        {/* ── Header ── */}
        <header className="demo-header">
          <div className="demo-logo">
            <span className="demo-logo-wordmark">git-folio</span>
            <span className="demo-logo-badge">v0.1.0</span>
          </div>
          <span className="demo-header-tag">interactive demo</span>
        </header>

        {/* ── Body ── */}
        <main className="demo-main">

          {/* Sidebar */}
          <aside className="demo-sidebar" aria-label="Card configuration">
            <p className="demo-sidebar-title">Configuration</p>

            <form onSubmit={handleSubmit}>
              <div className="demo-field">
                <label className="demo-label" htmlFor="username-input">
                  Username
                </label>
                <input
                  id="username-input"
                  className="demo-input"
                  value={username}
                  onChange={e => setUsername(e.target.value)}
                  placeholder="e.g. torvalds"
                  required
                  autoComplete="off"
                  spellCheck={false}
                />
              </div>
              <button type="submit" className="demo-btn">
                Load Card
              </button>
            </form>

            <div className="demo-sep" />

            <div className="demo-field">
              <p className="demo-label">Theme</p>
              <SegmentControl
                options={THEME_OPTIONS}
                value={theme}
                onChange={setTheme}
              />
            </div>

            <div className="demo-field">
              <p className="demo-label">Variant</p>
              <SegmentControl
                options={VARIANT_OPTIONS}
                value={variant}
                onChange={setVariant}
              />
            </div>

            <div className="demo-field">
              <p className="demo-label">Accent</p>
              <div className="demo-swatches" role="group" aria-label="Accent color">
                {ACCENTS.map(a => (
                  <button
                    key={a.value}
                    type="button"
                    className={a.value === accent.value
                      ? "demo-swatch demo-swatch--active"
                      : "demo-swatch"}
                    style={{ background: a.value }}
                    title={a.label}
                    aria-label={a.label}
                    aria-pressed={a.value === accent.value}
                    onClick={() => setAccent(a)}
                  />
                ))}
              </div>
            </div>

            <div className="demo-sep" />

            <div className="demo-toggle-row">
              <span className="demo-toggle-label">Languages bar</span>
              <Toggle id="toggle-langs"    checked={showLangs}    onChange={setShowLangs}    />
            </div>
            <div className="demo-toggle-row">
              <span className="demo-toggle-label">Contribution heatmap</span>
              <Toggle id="toggle-contribs" checked={showContribs} onChange={setShowContribs} />
            </div>
          </aside>

          {/* Preview */}
          <section className="demo-preview" aria-label="Card preview">
            <p className="demo-preview-label">Preview</p>

            {activeUser ? (
              <div className="demo-card-appear" key={cardKey}>
                <GitFolioCard
                  username={activeUser}
                  theme={theme}
                  variant={variant}
                  accentColor={accent.value}
                  showLanguages={showLangs}
                  showContributions={showContribs}
                />
              </div>
            ) : (
              <div className="demo-empty">
                <div className="demo-empty-icon" aria-hidden="true">⬡</div>
                <p className="demo-empty-text">
                  Enter a GitHub username and hit Load Card
                </p>
                <code className="demo-empty-hint">
                  &lt;GitFolioCard username="you" /&gt;
                </code>
              </div>
            )}
          </section>

        </main>

        <footer className="demo-footer">
          git-folio · MIT license · github.com/Nannoy/git-folio
        </footer>
      </div>
    </div>
  );
}
