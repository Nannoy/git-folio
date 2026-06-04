import React from "react";
import type { GitFolioStats } from "../../types";
import { StatCell } from "./StatCell";

interface StatsGridProps {
  stats: GitFolioStats;
  compact: boolean;
}

export function StatsGrid({ stats, compact }: StatsGridProps) {
  return (
    <>
      <div className="gf-stats-grid">
        <StatCell value={stats.totalStars}        label="Stars"   accent />
        <StatCell value={stats.totalForks}        label="Forks"          />
        <StatCell value={stats.totalCommits}      label="Commits"        />
        <StatCell value={stats.totalPullRequests} label="PRs"            />
      </div>

      {!compact && (
        <div className="gf-stats-grid gf-stats-grid--secondary">
          <StatCell value={stats.totalIssues}        label="Issues"    />
          <StatCell value={stats.followers}           label="Followers" />
          <StatCell value={stats.totalRepositories}   label="Repos"     />
          <StatCell value={stats.contributionStreak}  label="Streak" accent />
        </div>
      )}
    </>
  );
}
