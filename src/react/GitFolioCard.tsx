import React, { useCallback, useEffect, useState } from "react";

import { fetchGitHubStats } from "../fetcher";
import { GitFolioError } from "../types";
import type { GitFolioCardProps, GitFolioStats } from "../types";

import "./GitFolioCard.css";

import { CardError }            from "./components/CardError";
import { CardSkeleton }         from "./components/CardSkeleton";
import { ContributionHeatmap }  from "./components/ContributionHeatmap";
import { LanguagesBar }         from "./components/LanguagesBar";
import { ProfileHeader }        from "./components/ProfileHeader";
import { StatsGrid }            from "./components/StatsGrid";

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function hexToRgb(hex: string): string {
  const h = hex.replace("#", "");
  const r = parseInt(h.substring(0, 2), 16);
  const g = parseInt(h.substring(2, 4), 16);
  const b = parseInt(h.substring(4, 6), 16);
  return `${r}, ${g}, ${b}`;
}

function accentVars(color: string): React.CSSProperties {
  return {
    "--gf-accent":     color,
    "--gf-accent-rgb": hexToRgb(color),
  } as React.CSSProperties;
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function GitFolioCard({
  username,
  theme = "auto",
  variant = "full",
  accentColor,
  showContributions = true,
  showLanguages = true,
  className,
}: GitFolioCardProps) {
  const [stats,   setStats]   = useState<GitFolioStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setStats(await fetchGitHubStats({ username }));
    } catch (err) {
      setError(err instanceof GitFolioError ? err.message : String(err));
    } finally {
      setLoading(false);
    }
  }, [username]);

  useEffect(() => { load(); }, [load]);

  const compact    = variant === "compact";
  const rootClass  = ["gf-card", className].filter(Boolean).join(" ");
  const rootStyle  = accentColor ? accentVars(accentColor) : undefined;

  if (loading) {
    return (
      <div className={rootClass} data-theme={theme} style={rootStyle}>
        <CardSkeleton variant={variant} />
      </div>
    );
  }

  if (error || !stats) {
    return (
      <div className={rootClass} data-theme={theme} style={rootStyle}>
        <CardError message={error ?? "Unknown error"} />
      </div>
    );
  }

  return (
    <div className={rootClass} data-theme={theme} style={rootStyle}>
      <div className="gf-content">
        <ProfileHeader stats={stats} compact={compact} />

        <StatsGrid stats={stats} compact={compact} />

        {showLanguages && !compact && (
          <>
            <div className="gf-divider" />
            <LanguagesBar languages={stats.topLanguages} />
          </>
        )}

        {showContributions && !compact && (
          <>
            <div className="gf-divider" />
            <ContributionHeatmap
              calendar={stats.contributionCalendar}
              totalContributions={stats.totalContributions}
              streak={stats.contributionStreak}
            />
          </>
        )}
      </div>
    </div>
  );
}

export default GitFolioCard;
