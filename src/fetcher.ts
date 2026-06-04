import type { FetchGitHubStatsOptions, GitFolioStats } from "./types";
import { GitFolioError } from "./types";
import { calcContributionStreak, LANGUAGE_COLORS } from "./utils";

const GITHUB_REST_URL = "https://api.github.com";
const CONTRIB_API_URL = "https://github-contributions-api.jogruber.de/v4";

// ---------------------------------------------------------------------------
// Internal types
// ---------------------------------------------------------------------------

interface RestUser {
  name: string | null;
  login: string;
  avatar_url: string;
  bio: string | null;
  location: string | null;
  blog: string | null;
  followers: number;
  following: number;
  public_repos: number;
}

interface RestRepo {
  fork: boolean;
  stargazers_count: number;
  forks_count: number;
  language: string | null;
}

interface ContribDay {
  date: string;
  count: number;
  level: 0 | 1 | 2 | 3 | 4;
}

interface ContribApiResponse {
  total: Record<string, number>;
  contributions: ContribDay[];
}

interface SearchCountResponse {
  total_count: number;
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const REST_HEADERS = {
  Accept: "application/vnd.github+json",
  "User-Agent": "git-folio/0.1.0",
};

async function restFetch(path: string): Promise<Response> {
  let res: Response;
  try {
    res = await fetch(`${GITHUB_REST_URL}${path}`, { headers: REST_HEADERS });
  } catch (err) {
    throw new GitFolioError(
      `git-folio: Network request failed — ${(err as Error).message}`,
      "NETWORK_ERROR"
    );
  }

  if (res.status === 403 || res.status === 429) {
    const retryAfterHeader = res.headers.get("Retry-After");
    const retryAfter = retryAfterHeader
      ? new Date(Date.now() + Number(retryAfterHeader) * 1000)
      : undefined;
    throw new GitFolioError(
      "git-folio: GitHub API rate limit exceeded. Please wait before retrying.",
      "RATE_LIMITED",
      retryAfter
    );
  }
  if (res.status === 404) {
    throw new GitFolioError("git-folio: GitHub user not found.", "USER_NOT_FOUND");
  }
  if (!res.ok) {
    throw new GitFolioError(`git-folio: GitHub API returned HTTP ${res.status}.`, "HTTP_ERROR");
  }
  return res;
}

// Returns total_count from Search API, or null on any failure (rate limit, network, etc.)
async function searchCount(query: string): Promise<number | null> {
  try {
    const res = await fetch(
      `${GITHUB_REST_URL}/search/${query}&per_page=1`,
      { headers: REST_HEADERS }
    );
    if (!res.ok) return null;
    const body = (await res.json()) as SearchCountResponse;
    return typeof body.total_count === "number" ? body.total_count : null;
  } catch {
    return null;
  }
}

// ---------------------------------------------------------------------------
// Cache
// ---------------------------------------------------------------------------

interface CacheEntry {
  data: GitFolioStats;
  expiresAt: number;
}
const cache = new Map<string, CacheEntry>();

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

export async function fetchGitHubStats(
  options: FetchGitHubStatsOptions
): Promise<GitFolioStats> {
  const { username, cache: ttl = 3600 } = options;

  const now = Date.now();
  const cached = cache.get(username);
  if (cached && cached.expiresAt > now) return cached.data;

  const u = encodeURIComponent(username);

  // All requests fire in parallel.
  // REST core (60/hr) and Search (10/min) are separate rate-limit buckets.
  const [userRes, reposRes, contribRes, totalCommits, totalPullRequests, totalIssues] =
    await Promise.all([
      restFetch(`/users/${username}`),
      restFetch(`/users/${username}/repos?type=owner&per_page=100&sort=updated`),
      fetch(`${CONTRIB_API_URL}/${username}?y=last`).catch(() => null),
      searchCount(`commits?q=author:${u}`),
      searchCount(`issues?q=author:${u}+type:pr`),
      searchCount(`issues?q=author:${u}+type:issue`),
    ]);

  const [user, repos]: [RestUser, RestRepo[]] = await Promise.all([
    userRes.json() as Promise<RestUser>,
    reposRes.json() as Promise<RestRepo[]>,
  ]);

  // Contribution calendar via public proxy
  let contribData: ContribApiResponse | null = null;
  if (contribRes?.ok) {
    try {
      contribData = (await contribRes.json()) as ContribApiResponse;
    } catch {
      // parse failed — degrade gracefully
    }
  }

  // Language stats from non-fork public repos
  const publicRepos = repos.filter(r => !r.fork);
  const langCounts = new Map<string, number>();
  for (const repo of publicRepos) {
    if (!repo.language) continue;
    langCounts.set(repo.language, (langCounts.get(repo.language) ?? 0) + 1);
  }
  const totalLang = Array.from(langCounts.values()).reduce((s, n) => s + n, 0);
  const topLanguages = Array.from(langCounts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([name, count]) => ({
      name,
      color: LANGUAGE_COLORS[name] ?? "#8b8b8b",
      count,
      percentage: totalLang > 0 ? Math.round((count / totalLang) * 100) : 0,
    }));

  // Build calendar and streak from proxy data
  let contributionCalendar: Array<{ days: Array<{ date: string; count: number }> }> = [];
  let totalContributions = 0;
  let contributionStreak = 0;

  if (contribData) {
    totalContributions = Object.values(contribData.total).reduce((s, n) => s + n, 0);
    const days = contribData.contributions;
    for (let i = 0; i < days.length; i += 7) {
      contributionCalendar.push({
        days: days.slice(i, i + 7).map(d => ({ date: d.date, count: d.count })),
      });
    }
    contributionStreak = calcContributionStreak(
      contributionCalendar.map(w => ({
        contributionDays: w.days.map(d => ({ contributionCount: d.count, date: d.date })),
      }))
    );
  }

  const websiteUrl = user.blog
    ? user.blog.startsWith("http") ? user.blog : `https://${user.blog}`
    : null;

  const data: GitFolioStats = {
    name:               user.name ?? user.login,
    login:              user.login,
    avatarUrl:          user.avatar_url,
    bio:                user.bio,
    location:           user.location,
    websiteUrl,
    followers:          user.followers,
    following:          user.following,
    totalRepositories:  user.public_repos,
    totalStars:         publicRepos.reduce((s, r) => s + r.stargazers_count, 0),
    totalForks:         publicRepos.reduce((s, r) => s + r.forks_count, 0),
    totalCommits,
    totalPullRequests,
    totalIssues,
    totalContributions,
    topLanguages,
    contributionStreak,
    contributionCalendar,
  };

  cache.set(username, { data, expiresAt: now + ttl * 1000 });
  return data;
}
