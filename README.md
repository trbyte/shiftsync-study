# ShiftSync Evaluation Study — Participant Guide

Welcome to the **ShiftSync Evaluation Study**!

**ShiftSync** is a static-analysis CLI tool designed to detect cross-layer API integration errors across full-stack PERN (PostgreSQL, Express, React, Node.js) codebases—catching mismatches between frontend requests, backend routes/handlers, and database schemas while pairing AST diagnostics with local AI repair suggestions via Ollama (and optional Gemini cloud backup).

> **Disclaimer:** This repository is **not** the official ShiftSync production release—it is an evaluation build configured specifically for research and user-testing purposes only.

In this session, you will debug two full-stack codebases containing seeded cross-layer API integration errors:
- **Set-A (Manual Debugging):** Debug using your standard workflow and IDE **without** ShiftSync diagnostics.
- **Set-B (Tool-Assisted Debugging):** Debug using **ShiftSync** and a local **Ollama** LLM (with optional **Gemini** cloud fallback).

> **Important Terminal Note (Windows Users):** Run all commands in **Windows Command Prompt (`cmd`)**, **not** PowerShell or Git Bash, so that `npm link` global shims and Windows commands (`copy`, `mkdir`, `cd`) execute without permission or syntax errors.

---

## Step 1: Prerequisites

Before starting, ensure you have the following installed on your machine:
- **Git**
- **Node.js** (v18 or higher recommended) & **npm**
- **Ollama** (for local AI repair suggestions in Set-B)
- *(Optional)* A **Google AI Studio** account if you want to configure **Gemini** as a cloud AI backup

---

## Step 2: Set Up AI Engines (Ollama + Optional Gemini Cloud Backup)

ShiftSync uses a local Ollama instance by default to generate AI-assisted repair hints without sending code to external APIs, and can optionally fall back to **Gemini** in the cloud if configured.

### 2.1 Set Up Ollama (Required Local AI)
1. **Install Ollama:**
   - Download and install Ollama from https://ollama.com
   - Open **Command Prompt (`cmd`)** and verify the installation:
     ```cmd
     ollama --version
     ```
2. **Choose & Pull a Model Compatible with Your Specs:**
   - Check if you already have models downloaded:
     ```cmd
     ollama list
     ```
   - If you do not have a model yet, pull one that fits your system's RAM and GPU VRAM specs:
     - **Entry-Level (8 GB RAM / Integrated Graphics):**
       ```cmd
       ollama pull qwen3.5:2b
       ```
     - **Mid-Range (16 GB RAM / 4–6 GB VRAM):**
       ```cmd
       ollama pull qwen3.5:4b
       ```
     - **Performance (16–32 GB RAM / 8 GB+ VRAM):**
       ```cmd
       ollama pull qwen3.5:9b
       ```
     - **High-Spec Workstation (32 GB+ RAM / 12–16 GB+ VRAM):**
       ```cmd
       ollama pull qwen2.5-coder:14b
       ```
3. **Ensure Ollama is Running:**
   - Start the Ollama service if it is not already running in the background:
     ```cmd
     ollama serve
     ```
   - Keep Ollama running at `http://localhost:11434` before starting Set-B.

### 2.2 Set Up Gemini as Cloud AI Backup (Optional)
If your machine has limited RAM/VRAM or you want ShiftSync to use **Gemini** as a cloud fallback when local AI verification fails or is unavailable:
1. Go to Google AI Studio at https://aistudio.google.com/apikey and sign in with your Google account.
2. Accept the Terms of Service if prompted, click **Create API key**, and copy your generated API key.
3. You will paste this key into `shiftsync-cli\.env` as `GEMINI_API_KEY` in Step 3.1.

---

## Step 3: Clone the Branches & Set Up Your Workspace

Open **Command Prompt (`cmd`)**, create a clean workspace folder (`shiftsync-evaluation`), and **make sure you `cd` into it** before cloning the three branches:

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
*(Note: If you are on macOS or Linux instead of Windows `cmd`, use `cp .env.example .env` instead of `copy`.)*

*(Optional)* Open `shiftsync-cli\.env` in a text editor to configure your AI settings:
- Set `OLLAMA_MODEL` to the exact model tag you pulled in Step 2.1 (or let ShiftSync auto-select your downloaded Ollama model).
- Set `GEMINI_API_KEY=your_api_key_here` if you generated a Gemini API key in Step 2.2.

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

In this phase, you will identify and fix all seeded integration mismatches in **`problem-set-a`** using your standard workflow and IDE **without** ShiftSync's diagnostic hints.

1. In **Command Prompt (`cmd`)**, navigate into `problem-set-a` and start the session tracker:
   ```cmd
   cd problem-set-a
   shiftsync check .
   ```
   *(If `shiftsync` is not recognized, run `node ..\shiftsync-cli\bin\shiftsync.js check .` instead.)*
2. When prompted, enter:
   - **Condition:** `m`
   - **Participant ID:** your assigned participant number
   - **Set:** `A`
3. Open `problem-set-a` in your preferred code editor (e.g., VS Code) and inspect `client/`, `server/`, and the `.sql` schema files to locate and fix all seeded integration errors.
4. Once you believe all errors are resolved, return to the terminal, type `q` and press `Enter` (then confirm with your Participant ID) to end the session.
5. **Take a screenshot of the Manual session summary** displayed in the terminal.
6. Return to the parent workspace folder before starting Task 2:
   ```cmd
   cd ..
   ```

---

## Step 5: Task 2 — Tool-Assisted Debugging (`Set-B`)

In this phase, you will identify and fix the seeded integration errors in **`problem-set-b`** **with** the help of ShiftSync and AI explanations.

1. In **Command Prompt (`cmd`)**, navigate into `problem-set-b` and launch ShiftSync:
   ```cmd
   cd problem-set-b
   shiftsync check .
   ```
   *(If `shiftsync` is not recognized, run `node ..\shiftsync-cli\bin\shiftsync.js check .` instead.)*
2. When prompted, enter:
   - **Condition:** `t`
   - **Participant ID:** your assigned participant number
   - **Set:** `B`
3. Select **Review issues**, choose an issue number (`1-6`) to view ShiftSync's AST diagnostics and AI explanation, and fix the issue in your code editor. Saving the file automatically updates the live timer and marks resolved issues.
4. Repeat until all reported integration errors are resolved, then type `q` and press `Enter` (confirming with your Participant ID) to finish the session.
5. **Take a screenshot of the Session summary** displayed in the terminal.

---

## Step 6: Submit Your Session Summaries

Send **both** session summary screenshots to the study facilitator:
1. **Set-A (Manual Debugging)** session summary screenshot
2. **Set-B (Tool-Assisted Debugging)** session summary screenshot

---

## Troubleshooting

- **`'cp' is not recognized` or PowerShell execution policy errors:** Make sure you are running commands in **Windows Command Prompt (`cmd`)** and using `copy .env.example .env`.
- **`ENOENT: no such file or directory ... package.json`:** Only run `npm install` inside `shiftsync-cli`—do not run it inside `shiftsync-evaluation`, `problem-set-a`, or `problem-set-b`.
- **`shiftsync` is not recognized as an internal or external command:** Run `npm link` inside `shiftsync-cli` using `cmd`, or invoke the CLI directly via `node ..\shiftsync-cli\bin\shiftsync.js check .`.
- **Ollama connection error in Set-B:** Confirm Ollama is running (`ollama list` returns your pulled models without errors) and verify that `OLLAMA_BASE_URL` in `shiftsync-cli\.env` is set to `http://localhost:11434` (or set `GEMINI_API_KEY` in `shiftsync-cli\.env` to use Gemini cloud fallback).
