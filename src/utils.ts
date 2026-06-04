import type { GitHubRepo, LanguageStat, ContributionWeek } from "./types";

// Bundled language→color map so we can colorize REST results without a token.
// Colors sourced from github-linguist's languages.yml (MIT licensed).
export const LANGUAGE_COLORS: Record<string, string> = {
  "TypeScript":   "#3178c6",
  "JavaScript":   "#f1e05a",
  "Python":       "#3572A5",
  "Rust":         "#dea584",
  "Go":           "#00ADD8",
  "Java":         "#b07219",
  "C++":          "#f34b7d",
  "C":            "#555555",
  "C#":           "#178600",
  "Ruby":         "#701516",
  "PHP":          "#4F5D95",
  "Swift":        "#F05138",
  "Kotlin":       "#A97BFF",
  "Scala":        "#c22d40",
  "Dart":         "#00B4AB",
  "Elixir":       "#6e4a7e",
  "Haskell":      "#5e5086",
  "Lua":          "#000080",
  "R":            "#198CE7",
  "Shell":        "#89e051",
  "PowerShell":   "#012456",
  "Vue":          "#41b883",
  "Svelte":       "#ff3e00",
  "HTML":         "#e34c26",
  "CSS":          "#563d7c",
  "SCSS":         "#c6538c",
  "Less":         "#1d365d",
  "MDX":          "#fcb32c",
  "Markdown":     "#083fa1",
  "Dockerfile":   "#384d54",
  "Nix":          "#7e7eff",
  "OCaml":        "#3be133",
  "Clojure":      "#db5855",
  "Erlang":       "#B83998",
  "F#":           "#b845fc",
  "Zig":          "#ec915c",
  "Solidity":     "#AA6746",
  "Assembly":     "#6E4C13",
  "MATLAB":       "#e16737",
  "Perl":         "#0298c3",
  "Objective-C":  "#438eff",
};

export function formatNumber(n: number): string {
  if (n >= 1_000_000) return (n / 1_000_000).toFixed(1).replace(/\.0$/, "") + "M";
  if (n >= 1_000) return (n / 1_000).toFixed(1).replace(/\.0$/, "") + "k";
  return String(n);
}

export function calcTopLanguages(repos: GitHubRepo[], limit = 5): LanguageStat[] {
  const counts = new Map<string, { color: string; count: number }>();

  for (const repo of repos) {
    if (!repo.primaryLanguage) continue;
    const { name, color } = repo.primaryLanguage;
    const existing = counts.get(name);
    if (existing) {
      existing.count += 1;
    } else {
      counts.set(name, { color: color ?? "#8b8b8b", count: 1 });
    }
  }

  const total = Array.from(counts.values()).reduce((sum, l) => sum + l.count, 0);

  return Array.from(counts.entries())
    .sort((a, b) => b[1].count - a[1].count)
    .slice(0, limit)
    .map(([name, { color, count }]) => ({
      name,
      color,
      count,
      percentage: total > 0 ? Math.round((count / total) * 100) : 0,
    }));
}

export function calcContributionStreak(
  weeks: Array<{ contributionDays: Array<{ contributionCount: number; date: string }> }>
): number {
  const days = weeks
    .flatMap((w) => w.contributionDays)
    .sort((a, b) => b.date.localeCompare(a.date)); // descending — most recent first

  let streak = 0;
  for (const day of days) {
    if (day.contributionCount > 0) {
      streak += 1;
    } else {
      break;
    }
  }
  return streak;
}


export function getContributionLevel(count: number): 0 | 1 | 2 | 3 | 4 {
  if (count === 0) return 0;
  if (count <= 2) return 1;
  if (count <= 5) return 2;
  if (count <= 10) return 3;
  return 4;
}
