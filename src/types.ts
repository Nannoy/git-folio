export interface GitFolioStats {
  name: string;
  login: string;
  avatarUrl: string;
  bio: string | null;
  location: string | null;
  websiteUrl: string | null;
  followers: number;
  following: number;
  totalRepositories: number;
  totalStars: number;
  totalForks: number;
  /** null only if the Search API rate limit was hit */
  totalCommits: number | null;
  /** null only if the Search API rate limit was hit */
  totalPullRequests: number | null;
  /** null only if the Search API rate limit was hit */
  totalIssues: number | null;
  totalContributions: number;
  topLanguages: LanguageStat[];
  contributionStreak: number;
  contributionCalendar: ContributionWeek[];
}

export interface LanguageStat {
  name: string;
  color: string;
  count: number;
  percentage: number;
}

export interface ContributionWeek {
  days: ContributionDay[];
}

export interface ContributionDay {
  date: string;
  count: number;
}

export class GitFolioError extends Error {
  public readonly code: string;
  public readonly retryAfter: Date | undefined;

  constructor(message: string, code: string, retryAfter?: Date) {
    super(message);
    this.name = "GitFolioError";
    this.code = code;
    this.retryAfter = retryAfter;
  }
}

export interface FetchGitHubStatsOptions {
  username: string;
  cache?: number;
}

export interface GitFolioCardProps {
  username: string;
  theme?: "light" | "dark" | "auto";
  variant?: "compact" | "full";
  accentColor?: string;
  showContributions?: boolean;
  showLanguages?: boolean;
  className?: string;
}
