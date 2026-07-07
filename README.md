# GitHub Stats CLI

A command-line tool that fetches a GitHub user's public stats and prints a clean summary in your terminal.

## Features
- Profile summary: bio, followers, following, public repos
- Total stars across all public repos and the top 5 by stars
- Top languages across the user's repos
- Optional token support to raise the API rate limit

## Tech
Node.js, TypeScript, commander

## Install & build
```bash
npm install
npm run build
```

To use the `ghstats` command directly, link the built binary onto your PATH:
```bash
npm link
```

## Usage
```bash
ghstats octocat

# with a token for a higher rate limit
GITHUB_TOKEN=your_token ghstats octocat
```

On Windows PowerShell, set the token like this:
```powershell
$env:GITHUB_TOKEN="your_token"; ghstats octocat
```

Prefer not to run `npm link`? Call the built file directly instead:
```bash
node dist/index.js octocat
```

You can also pass a token explicitly with `--token`:
```bash
ghstats octocat --token your_token
```
