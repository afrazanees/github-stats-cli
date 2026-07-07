#!/usr/bin/env node
// CLI entry point: parse arguments, fetch data, print the summary.

import { Command } from "commander";
import { c } from "./colors";
import { formatStats, computeStats } from "./format";
import { fetchAllRepos, fetchUser, GitHubError } from "./github";

const program = new Command();

program
  .name("ghstats")
  .description("Fetch a GitHub user's public stats and print a clean summary.")
  .argument("<username>", "GitHub username to look up")
  .option("-t, --token <token>", "GitHub token to raise the API rate limit")
  .version("1.0.0")
  .action(async (username: string, options: { token?: string }) => {
    const token = options.token ?? process.env.GITHUB_TOKEN;

    try {
      const user = await fetchUser(username, token);
      const repos = await fetchAllRepos(username, token);
      const stats = computeStats(user, repos);
      console.log(formatStats(stats));
    } catch (err) {
      const message =
        err instanceof GitHubError
          ? err.message
          : `Unexpected error: ${(err as Error).message}`;
      console.error(`${c.red("Error:")} ${message}`);
      process.exitCode = 1;
    }
  });

program.parseAsync(process.argv);
