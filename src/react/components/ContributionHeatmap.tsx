import React from "react";
import type { ContributionWeek } from "../../types";
import { formatNumber, getContributionLevel } from "../../utils";
import { FireIcon } from "../icons";

interface ContributionHeatmapProps {
  calendar: ContributionWeek[];
  totalContributions: number;
  streak: number;
}

export function ContributionHeatmap({
  calendar,
  totalContributions,
  streak,
}: ContributionHeatmapProps) {
  if (calendar.length === 0) return null;

  return (
    <div className="gf-heatmap-section">
      <div className="gf-heatmap-meta">
        <div className="gf-section-label">Activity</div>
        <div className="gf-heatmap-badges">
          <span className="gf-streak-pill">
            <FireIcon />
            <span>{streak}</span>
            {" "}day streak
          </span>
          <span className="gf-total-badge">
            {formatNumber(totalContributions)} this year
          </span>
        </div>
      </div>

      <div className="gf-heatmap" aria-label="Contribution activity heatmap">
        {calendar.map((week, weekIndex) => (
          <div key={weekIndex} className="gf-heatmap-col">
            {week.days.map(day => (
              <div
                key={day.date}
                className="gf-heatmap-cell"
                data-level={String(getContributionLevel(day.count))}
                title={`${day.date} · ${day.count} contribution${day.count !== 1 ? "s" : ""}`}
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
