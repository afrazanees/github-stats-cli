// Thin wrapper around the public GitHub REST API.

const API_BASE = "https://api.github.com";
const PER_PAGE = 100;
const MAX_PAGES = 20; // safety cap: up to 2000 repos

export interface GitHubUser {
  login: string;
  name: string | null;
  bio: string | null;
  followers: number;
  following: number;
  public_repos: number;
  html_url: string;
  created_at: string;
}

export interface GitHubRepo {
  name: string;
  full_name: string;
  html_url: string;
  stargazers_count: number;
  language: string | null;
  fork: boolean;
}

export type GitHubErrorKind =
  | "not_found"
  | "rate_limit"
  | "auth"
  | "network"
  | "unknown";

export class GitHubError extends Error {
  constructor(message: string, public readonly kind: GitHubErrorKind) {
    super(message);
    this.name = "GitHubError";
  }
}

function buildHeaders(token?: string): Record<string, string> {
  const headers: Record<string, string> = {
    Accept: "application/vnd.github+json",
    "User-Agent": "github-stats-cli",
    "X-GitHub-Api-Version": "2022-11-28",
  };
  if (token) headers.Authorization = `Bearer ${token}`;
  return headers;
}

// Performs a request and turns non-OK responses into clear GitHubErrors.
async function request(url: string, token?: string): Promise<Response> {
  let res: Response;
  try {
    res = await fetch(url, { headers: buildHeaders(token) });
  } catch (err) {
    throw new GitHubError(
      `Could not reach the GitHub API (${(err as Error).message}). Check your internet connection.`,
      "network"
    );
  }

  if (res.ok) return res;

  if (res.status === 404) {
    throw new GitHubError("Resource not found.", "not_found");
  }

  const remaining = res.headers.get("x-ratelimit-remaining");
  if ((res.status === 403 || res.status === 429) && remaining === "0") {
    const reset = res.headers.get("x-ratelimit-reset");
    let when = "";
    if (reset) {
      const resetDate = new Date(Number(reset) * 1000);
      when = ` Try again after ${resetDate.toLocaleTimeString()}.`;
    }
    const hint = token
      ? ""
      : " Provide a token with --token or the GITHUB_TOKEN env var to raise the limit.";
    throw new GitHubError(`GitHub API rate limit exceeded.${when}${hint}`, "rate_limit");
  }

  if (res.status === 401) {
    throw new GitHubError("Authentication failed: the provided token is invalid.", "auth");
  }

  throw new GitHubError(
    `GitHub API request failed (${res.status} ${res.statusText}).`,
    "unknown"
  );
}

export async function fetchUser(username: string, token?: string): Promise<GitHubUser> {
  const url = `${API_BASE}/users/${encodeURIComponent(username)}`;
  try {
    const res = await request(url, token);
    return (await res.json()) as GitHubUser;
  } catch (err) {
    if (err instanceof GitHubError && err.kind === "not_found") {
      throw new GitHubError(`User "${username}" not found.`, "not_found");
    }
    throw err;
  }
}

export async function fetchAllRepos(username: string, token?: string): Promise<GitHubRepo[]> {
  const repos: GitHubRepo[] = [];

  for (let page = 1; page <= MAX_PAGES; page++) {
    const url = `${API_BASE}/users/${encodeURIComponent(
      username
    )}/repos?per_page=${PER_PAGE}&page=${page}`;
    const res = await request(url, token);
    const batch = (await res.json()) as GitHubRepo[];
    repos.push(...batch);
    if (batch.length < PER_PAGE) break;
  }

  return repos;
}
