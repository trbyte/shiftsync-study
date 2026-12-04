# ShiftSync Evaluation Study — Participant Guide

Welcome to the **ShiftSync Evaluation Study**!

**ShiftSync** is a static-analysis CLI tool designed to detect cross-layer API integration errors across full-stack PERN (PostgreSQL, Express, React, Node.js) codebases—catching mismatches between frontend requests, backend routes/handlers, and database schemas while pairing AST diagnostics with local AI repair suggestions via Ollama.

In this session, you will debug two full-stack codebases containing seeded cross-layer API integration errors:
- **Set-A (Manual Debugging):** Debug using your standard workflow and IDE **without** ShiftSync.
- **Set-B (Tool-Assisted Debugging):** Debug using the **ShiftSync CLI** (`main` branch) and a local **Ollama** LLM.

> **Important Terminal Note (Windows Users):** Run all commands in **Windows Command Prompt (`cmd`)**, **not** PowerShell or Git Bash, so that `npm link` global shims and Windows commands (`copy`, `mkdir`, `cd`) execute without permission or syntax errors.

---

## Step 1: Prerequisites

Before starting, ensure you have the following installed on your machine:
- **Git**
- **Node.js** (v18 or higher recommended) & **npm**
- **Ollama** (for local AI repair suggestions in Set-B)

---

## Step 2: Set Up Ollama (Local AI Engine)

ShiftSync uses a local Ollama instance to generate AI-assisted repair hints without sending code to external APIs. You can use any Ollama model you already have downloaded or download one compatible with your machine's hardware specs (RAM/VRAM).

1. **Install Ollama:**
   - Download and install Ollama from [ollama.com](https://ollama.com).
   - Open **Command Prompt (`cmd`)** and verify the installation:
     ```cmd
     ollama --version
     ```
2. **Choose & Pull a Model Compatible with Your Specs:**
   - Check if you already have models downloaded:
     ```cmd
     ollama list
     ```
   - If you do not have a model yet, pull one that fits your system's memory/GPU specs (code-focused models work best):
     - **Lightweight (8 GB RAM):** `ollama pull qwen2.5-coder:3b` or `ollama pull llama3.2:3b`
     - **Standard (16 GB RAM):** `ollama pull qwen2.5-coder:7b` or `ollama pull llama3.1:8b`
     - **High-Spec (32 GB+ RAM / Dedicated GPU):** `ollama pull qwen2.5-coder:14b`
3. **Ensure Ollama is Running:**
   - Start the Ollama service if it is not already running in your system tray/background:
     ```cmd
     ollama serve
     ```
   - Keep Ollama running in the background (`http://localhost:11434`) before starting Set-B.

---

## Step 3: Clone the Branches & Set Up Your Workspace

Open **Command Prompt (`cmd`)**, create a clean workspace folder (`shiftsync-evaluation`), and **make sure you `cd` into it** before cloning the three branches from `https://github.com/trbyte/shiftsync-study.git`:

```cmd
mkdir shiftsync-evaluation
cd shiftsync-evaluation
```

### 3.1 Clone and Install the ShiftSync CLI (`main`)
```cmd
git clone -b main https://github.com/trbyte/shiftsync-study.git shiftsync-cli
cd shiftsync-cli
npm install
npm link
copy .env.example .env
cd ..
```
*(Note: If you are on macOS/Linux instead of Windows `cmd`, use `cp .env.example .env` instead of `copy`.)*

*(Optional)* Open `shiftsync-cli\.env` and set `OLLAMA_MODEL` to the exact model tag you pulled in Step 2 (or select your model interactively inside ShiftSync during Step 5).

### 3.2 Clone Set-A (Manual Debugging Problem Set)
```cmd
git clone -b Set-A https://github.com/trbyte/shiftsync-study.git problem-set-a
```

### 3.3 Clone Set-B (Tool-Assisted Debugging Problem Set)
```cmd
git clone -b Set-B https://github.com/trbyte/shiftsync-study.git problem-set-b
```

> **Note on `problem-set-a` and `problem-set-b`:** Do **not** run `npm install` at the root of `problem-set-a` or `problem-set-b`. Both folders contain `client/` and `server/` subdirectories without a root `package.json`, and ShiftSync analyzes the source files directly.

Verify your workspace directory (`dir` in `cmd`) contains all three folders inside `shiftsync-evaluation`:
```text
shiftsync-evaluation\
├── shiftsync-cli\     # ShiftSync CLI tool (main)
├── problem-set-a\     # Target codebase for Manual Debugging (Set-A)
└── problem-set-b\     # Target codebase for Tool-Assisted Debugging (Set-B)
```

---

## Step 4: Task 1 — Manual Debugging (`Set-A`)

In this phase, you will identify and fix all seeded integration mismatches in **`problem-set-a`** **without** using ShiftSync.

1. In **Command Prompt (`cmd`)**, make sure you are inside `shiftsync-evaluation` and start the manual session timer:
   ```cmd
   node shiftsync-cli\study-tools\manual-timer.js
   ```
2. Open `problem-set-a` in your preferred code editor (e.g., VS Code).
3. Inspect the frontend (`client/`), backend (`server/`), and database schema (`.sql`) files to locate and fix the seeded API integration errors.
4. Once you believe all errors are resolved, stop the timer as instructed in the terminal.
5. **Take a screenshot of the terminal session summary** displayed after stopping the timer.

---

## Step 5: Task 2 — Tool-Assisted Debugging (`Set-B`)

In this phase, you will identify and fix the seeded integration errors in **`problem-set-b`** **with** the help of ShiftSync and Ollama.

1. Open a **Command Prompt (`cmd`)** window inside `shiftsync-evaluation` and start the tool-assisted session timer:
   ```cmd
   node shiftsync-cli\study-tools\tool-timer.js
   ```
2. Open a **second Command Prompt (`cmd`)** window, navigate into your `problem-set-b` folder (for example, if you created `shiftsync-evaluation` inside `Downloads`, run `cd Downloads\shiftsync-evaluation\problem-set-b`), and run ShiftSync:
   ```cmd
   cd Downloads\shiftsync-evaluation\problem-set-b
   shiftsync check
   ```
   *(If you saved `shiftsync-evaluation` in a different directory, `cd` to that path instead. If `shiftsync` is not recognized, run `node ..\shiftsync-cli\bin\shiftsync.js check` instead.)*
3. Use ShiftSync's AST diagnostics, watch mode, and Ollama-powered AI repair suggestions to locate and resolve the seeded mismatches in `problem-set-b`.
4. Re-run `shiftsync check` (or save your files in watch mode) until all reported integration errors are resolved.
5. Return to the timer terminal, stop the timer, and **take a screenshot of the terminal session summary**.

---

## Step 6: Submit Your Session Summaries

Send **both** session summary screenshots to the study facilitator:
1. **Set-A (Manual Debugging)** session summary screenshot
2. **Set-B (Tool-Assisted Debugging)** session summary screenshot

---

## Troubleshooting

- **`'cp' is not recognized` or PowerShell execution policy errors:** Make sure you are running commands in **Windows Command Prompt (`cmd`)** and using `copy .env.example .env`.
- **`ENOENT: no such file or directory ... package.json`:** Only run `npm install` inside `shiftsync-cli`—do not run it inside `shiftsync-evaluation`, `problem-set-a`, or `problem-set-b`.
- **`shiftsync` is not recognized as an internal or external command:** Run `npm link` inside `shiftsync-cli` using `cmd`, or invoke the CLI directly via `node ..\shiftsync-cli\bin\shiftsync.js check`.
- **Ollama connection error in Set-B:** Confirm Ollama is running (`ollama list` returns your pulled models without errors) and verify that `OLLAMA_BASE_URL` in `shiftsync-cli\.env` is set to `http://localhost:11434`.
