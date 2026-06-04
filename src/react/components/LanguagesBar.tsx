import React from "react";
import type { LanguageStat } from "../../types";

interface LanguagesBarProps {
  languages: LanguageStat[];
}

export function LanguagesBar({ languages }: LanguagesBarProps) {
  if (languages.length === 0) return null;

  return (
    <div className="gf-lang-section">
      <div className="gf-section-label">Languages</div>

      <div className="gf-lang-track" role="img" aria-label="Language distribution">
        {languages.map(lang => (
          <div
            key={lang.name}
            className="gf-lang-seg"
            style={{ flex: lang.percentage, background: lang.color }}
            title={`${lang.name} ${lang.percentage}%`}
          />
        ))}
      </div>

      <div className="gf-lang-chips">
        {languages.map(lang => (
          <span key={lang.name} className="gf-lang-chip">
            <span
              className="gf-lang-swatch"
              style={{ background: lang.color }}
              aria-hidden="true"
            />
            {lang.name}
            <span className="gf-lang-pct">{lang.percentage}%</span>
          </span>
        ))}
      </div>
    </div>
  );
}
