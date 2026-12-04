# ShiftSync Evaluation Study — Participant Guide

Welcome to the ShiftSync evaluation study! In this session, you will debug two full-stack PERN (PostgreSQL, Express, React, Node.js) applications containing seeded cross-layer API integration errors:

* **Set A (`Set-A` branch — Manual Debugging):** Debug using your standard workflow and IDE without ShiftSync.
* **Set B (`Set-B` branch — Tool-Assisted Debugging):** Debug using the **ShiftSync CLI** (`main` branch) paired with a local **Ollama** LLM.

Please follow the steps below in order.

---

## Step 1: Prerequisites

Before starting, ensure you have the following installed on your machine:

* **Git**
* **Node.js** (v18 or higher recommended) & **npm**
* **Ollama** (required for local AI repair hints in Set B)

---

## Step 2: Set Up Ollama (Local AI Engine)

ShiftSync uses a local Ollama instance to generate AI-assisted repair hints without sending code to external cloud APIs. You may use any code-capable Ollama model that you already have downloaded or one that is compatible with your machine's hardware specs (RAM/VRAM).

1. **Install Ollama:**
   * Download and install Ollama from [ollama.com](https://ollama.com).
   * Verify the installation in your terminal:
     ```bash
     ollama --version
     ```

2. **Check Existing Models or Pull One Compatible with Your Specs:**
   * Check if you already have a model downloaded:
     ```bash
     ollama list
     ```
   * If you need to download one, choose a model size that fits your system's available RAM/VRAM (browse available models at [ollama.com/library](https://ollama.com/library)):
     * **Lightweight (8 GB RAM):** e.g., `qwen2.5-coder:3b` or `llama3.2:3b`
     * **Standard (16 GB RAM):** e.g., `qwen2.5-coder:7b` or `codellama:7b`
     * **High-spec (32 GB+ RAM):** e.g., `qwen2.5-coder:14b` or `deepseek-coder-v2:16b`
   * Pull your chosen model (replace `<model-name>` with your selected tag):
     ```bash
     ollama pull <model-name>
     ```

3. **Start the Ollama Service:**
   * Ensure Ollama is running in the background before starting Set B:
     ```bash
     ollama serve
     ```
   * You can verify it is active by running `ollama list` or checking `http://localhost:11434`.

---

## Step 3: Clone the Three Branches & Install Dependencies

Create a clean workspace folder (e.g., `shiftsync-evaluation/`) and clone each of the three branches from `https://github.com/trbyte/shiftsync-study.git` into separate directories:

```bash
mkdir shiftsync-evaluation
cd shiftsync-evaluation
```

### 3.1 Clone and Configure the ShiftSync CLI Tool (`main` branch)

```bash
git clone -b main https://github.com/trbyte/shiftsync-study.git shiftsync-cli
cd shiftsync-cli
npm install
npm link
```

Configure your chosen Ollama model by copying `.env.example` to `.env` inside `shiftsync-cli` and setting your model name (or you can select from your downloaded Ollama models directly inside ShiftSync's interactive menu):

```bash
cp .env.example .env
```

Open `shiftsync-cli/.env` and update the model setting to match the model you downloaded in Step 2 (if applicable), then return to your workspace folder:

```bash
cd ..
```

### 3.2 Clone Set A — Manual Debugging Problem Set (`Set-A` branch)

```bash
git clone -b Set-A https://github.com/trbyte/shiftsync-study.git problem-set-a
cd problem-set-a
npm install
cd ..
```

### 3.3 Clone Set B — Tool-Assisted Debugging Problem Set (`Set-B` branch)

```bash
git clone -b Set-B https://github.com/trbyte/shiftsync-study.git problem-set-b
cd problem-set-b
npm install
cd ..
```

Your workspace directory should now look like this:

```text
shiftsync-evaluation/
├── shiftsync-cli/     # ShiftSync CLI tool (main branch)
├── problem-set-a/     # Target app for Manual Debugging (Set-A branch)
└── problem-set-b/     # Target app for Tool-Assisted Debugging (Set-B branch)
```

---

## Step 4: Task 1 — Manual Debugging (Set A)

In this phase, you will identify and fix all seeded integration mismatches in **`problem-set-a`** **without** using ShiftSync.

1. Open a terminal inside `shiftsync-evaluation/` and start the study timer for the manual session:
   ```bash
   node shiftsync-cli/study-tools/manual-timer.js
   ```
2. Open `problem-set-a` in your preferred code editor (e.g., VS Code).
3. Inspect the frontend (`React`), backend (`Express`), and database schema (`PostgreSQL` DDL) files to locate and resolve the seeded integration errors.
4. Once you believe all errors are resolved, stop the timer as instructed in the terminal and notify the facilitator before proceeding to Step 5.

---

## Step 5: Task 2 — Tool-Assisted Debugging (Set B)

In this phase, you will identify and fix the seeded integration errors in **`problem-set-b`** **with** the help of ShiftSync and Ollama.

1. Navigate into `problem-set-b`:
   ```bash
   cd problem-set-b
   ```
2. Start the study timer for the tool-assisted session (in a separate terminal tab or window):
   ```bash
   node ../shiftsync-cli/study-tools/tool-timer.js
   ```
3. Run ShiftSync inside `problem-set-b` to scan for cross-layer mismatches and launch the interactive diagnostic menu:
   ```bash
   shiftsync check
   ```
   *(If `npm link` was not used, run `node ../shiftsync-cli/bin/shiftsync.js check` instead.)*
4. Select your downloaded Ollama model if prompted, and use ShiftSync's AST findings, real-time watch mode, and AI repair suggestions to locate and fix the issues in `problem-set-b`.
5. Re-run `shiftsync check` (or save your changes in watch mode) until all reported integration errors are cleared.
6. Stop the timer and notify the facilitator that you have completed both tasks.

---

## Troubleshooting

* **`shiftsync: command not found`:** Run `npm link` inside `shiftsync-cli`, or invoke the CLI directly via `node ../shiftsync-cli/bin/shiftsync.js`.
* **Ollama connection or model error in Set B:** Confirm Ollama is running (`ollama list` should display your downloaded models) and verify that `OLLAMA_BASE_URL` in `shiftsync-cli/.env` matches `http://localhost:11434` and the model name matches an entry from `ollama list`.
