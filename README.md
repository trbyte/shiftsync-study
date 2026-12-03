# PERN Stack API Validator — Participant Study Build

## Purpose

This tool statically checks that the React, Express, and PostgreSQL layers of a PERN-stack project agree with
each other, before anything runs — missing endpoints, method mismatches, schema drift, type mismatches, and
more. Detection is fully static (AST parsing); an AI Advisor (a local Ollama model first, Gemini as a cloud
backup) only explains a finding when you ask it to.

This build is specifically for a usability study: every "Review" session is timed, and a summary (time-to-
resolution and task-success-rate per issue) is produced automatically on exit.

## Installation

Requires Node.js 22.18+.

```bash
npm install
```

Copy `.env.example` to `.env` and fill in what you need:

```bash
# .env
# Optional: your own Gemini API key, if you want the cloud AI fallback
# GEMINI_API_KEY=

# Optional: local Ollama address (tried first; default http://127.0.0.1:11434; "off" skips Ollama)
# OLLAMA_HOST=http://127.0.0.1:11434
```

If you don't set either, the tool still runs — findings are detected the same way either way; you just won't
get an AI explanation when you ask for one (you'll see a "no AI answered" message with a manual-check hint
instead).

## Running it

From inside the project you want to check:

```bash
shiftsync check .
```

(or `node <path-to-this-repo>/bin/shiftsync.js check .` if it isn't linked globally)

At the welcome screen, choose **Review**. You'll first be asked which condition you are running:

- **`m` — manual**: times your session while you work in your editor without the tool's help. The issue list
  is never shown. Type `q` when you're done to see a plain-text summary.
- **`t` — tool-assisted**: the full interactive session. You'll be asked for a **Participant ID** and a
  **Set** (A or B), then the issue list appears. From there:

  - Enter a number to get an AI explanation of that issue.
  - Press Enter to see the list again.
  - Type `q` or press `Ctrl+C` to end the session — you'll see a summary (resolved/unresolved count, MTTR, TSR).
  - Saving a file you're working on re-checks the project automatically and updates the list in place.

## Repository Structure

```
bin/shiftsync.js          CLI entry point (check command, interactive loop)
src/
  check.js                 Coordinates parsing and rule evaluation across all three layers
  parsers/                 AST extraction: Express routes/SQL, React calls, schema DDL
  rules/                   The detection rules
  registry/                Normalizes and indexes what the parsers found
  report/                  Terminal output and the interactive menu/session loop
  ui/                      Welcome screen, banner, spinner
  ai/                      AI Advisor: local Ollama + Gemini cloud backup, prompt building, verification
study-tools/
  tool-timer.js             MttrSession — records time-to-resolution and outcome per issue
  manual-timer.js           Manual-condition timer — launched by the interactive menu on 'm', or directly
```

## What a finding looks like

```
[1] ✖ Route parameter drift — path structure differs from backend route GET /api/users/:id
      client\UserDashboard.jsx:27
```

Each finding is a short plain-language description of the problem, and where it was found. Typing the number
shows an AI explanation (cause + suggested fix) when an AI is configured; otherwise a manual-check hint.

This tool is read-only: it never modifies the project you scan. It only reads files and reports findings.
