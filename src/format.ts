// Turns the raw API data into computed stats and a readable summary string.

import { c } from "./colors";
import type { GitHubRepo, GitHubUser } from "./github";

export interface LanguageStat {
  language: string;
  count: number;
}

export interface Stats {
  user: GitHubUser;
  totalStars: number;
  topRepos: GitHubRepo[];
  topLanguages: LanguageStat[];
}

export function computeStats(user: GitHubUser, repos: GitHubRepo[]): Stats {
  const totalStars = repos.reduce((sum, r) => sum + r.stargazers_count, 0);

  const topRepos = [...repos]
    .sort((a, b) => b.stargazers_count - a.stargazers_count)
    .slice(0, 5);

  const langCounts = new Map<string, number>();
  for (const repo of repos) {
    if (repo.language) {
      langCounts.set(repo.language, (langCounts.get(repo.language) ?? 0) + 1);
    }
  }

  const topLanguages = [...langCounts.entries()]
    .map(([language, count]) => ({ language, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);

  return { user, totalStars, topRepos, topLanguages };
}

function pluralize(count: number, word: string): string {
  return `${count} ${word}${count === 1 ? "" : "s"}`;
}

export function formatStats(stats: Stats): string {
  const { user, totalStars, topRepos, topLanguages } = stats;
  const lines: string[] = [];

  const title = user.name ? `${user.name} (@${user.login})` : `@${user.login}`;
  lines.push("");
  lines.push(c.bold(c.cyan(title)));
  if (user.bio) lines.push(c.dim(user.bio));
  lines.push(c.dim(user.html_url));
  lines.push("");

  lines.push(
    `${c.magenta("Followers:")} ${user.followers}   ` +
      `${c.magenta("Following:")} ${user.following}   ` +
      `${c.magenta("Public repos:")} ${user.public_repos}`
  );
  lines.push(`${c.magenta("Total stars:")} ${c.yellow(String(totalStars))}`);
  lines.push("");

  lines.push(c.bold("Top repositories by stars"));
  if (topRepos.length === 0) {
    lines.push(c.dim("  (no public repositories)"));
  } else {
    for (const repo of topRepos) {
      const stars = c.yellow(`★ ${repo.stargazers_count}`);
      const lang = repo.language ? c.dim(` [${repo.language}]`) : "";
      lines.push(`  ${stars}  ${c.green(repo.name)}${lang}`);
    }
  }
  lines.push("");

  lines.push(c.bold("Top languages"));
  if (topLanguages.length === 0) {
    lines.push(c.dim("  (no language data)"));
  } else {
    for (const { language, count } of topLanguages) {
      lines.push(`  ${c.blue(language)} ${c.dim(`(${pluralize(count, "repo")})`)}`);
    }
  }
  lines.push("");

  return lines.join("\n");
}
