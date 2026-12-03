"use strict";
/**
 * check.js — Full-Stack PERN Cross-Layer Validation Engine.
 *
 * Coordinates AST extraction across:
 *   - Schema DDL (PostgreSQL)
 *   - Express SQL Queries & Routes (Server)
 *   - React API Calls (Client)
 * Evaluates Handshake Predicates for:
 *   - Boundary 1: React ⇄ Express (CR-1, CR-2, CR-3)
 *   - Boundary 2: Express ⇄ PostgreSQL (DR-1, DR-2, DR-3, DR-4)
 */

const fs = require("fs");
const path = require("path");

const { parseSchemaSql } = require("./parsers/schema-ddl");
const { parseExpressFile } = require("./parsers/express-sql");
const { parseExpressRoutes } = require("./parsers/express-routes");
const { parseReactFile, collectAxiosInstances } = require("./parsers/react-calls");
const { Registry } = require("./registry");

const { runDr1 } = require("./rules/dr1");
const { runDr2 } = require("./rules/dr2");
const { runDr3 } = require("./rules/dr3");
const { runDr4 } = require("./rules/dr4");
const { runClientServerRules } = require("./rules/client-server");
const { runXr1 } = require("./rules/xr1");
const { runCr4 } = require("./rules/cr4");
const { runCr5 } = require("./rules/cr5");
const { tagFinding, exitCodeFor } = require("./rules/finding");

const CODE_EXTS = [".js", ".jsx", ".ts", ".tsx"];

/** Directories never scanned: tests, mocks, end-to-end suites, and build/coverage output. */
const SKIPPED_DIRS = new Set(["test", "tests", "__tests__", "__mocks__", "e2e", "cypress", "dist", "build", "coverage"]);
/** Files never scanned: Users.test.jsx, api.spec.ts, Button.stories.jsx. */
const SKIPPED_FILE_RE = /\.(test|spec|stories)\./i;

/**
 * Recursively collect files with matching extensions from a directory.
 * Skips dot-entries, node_modules, test/build directories (SKIPPED_DIRS) and test/story files (SKIPPED_FILE_RE).
 */
function collectFiles(dir, extensions = CODE_EXTS) {
    if (!fs.existsSync(dir) || !fs.statSync(dir).isDirectory()) return [];
    const results = [];
    const entries = fs.readdirSync(dir, { withFileTypes: true });

    for (const entry of entries) {
        if (entry.name.startsWith(".") || entry.name === "node_modules") continue;
        const fullPath = path.join(dir, entry.name);
        if (entry.isDirectory()) {
            if (SKIPPED_DIRS.has(entry.name)) continue;
            results.push(...collectFiles(fullPath, extensions));
        } else if (entry.isFile()) {
            if (SKIPPED_FILE_RE.test(entry.name)) continue;
            const ext = path.extname(entry.name).toLowerCase();
            if (extensions.includes(ext)) {
                results.push(fullPath);
            }
        }
    }

    return results.sort();
}

/** Folder names recognised for each layer, in priority order (TRD §3.1). */
const BACKEND_DIRS = ["server", "backend", "back-end", "api"];
const FRONTEND_DIRS = ["client", "frontend", "front-end", "src"];

/**
 * A single-package API keeps its Express code in src/ beside a frontend/ or client/ folder (fazt/pern-tasks, Run E4).
 * src/ is the backend only when another folder is the frontend and a file in src/ loads express.
 */
function srcBackendDir(target, clientDir) {
    const src = path.join(target, "src");
    if (!clientDir || path.resolve(clientDir) === path.resolve(src)) return null;
    if (!fs.existsSync(src) || !fs.statSync(src).isDirectory()) return null;
    return collectFiles(src, [".js", ".mjs", ".cjs"]).some(loadsExpress) ? src : null;
}

const LOADS_EXPRESS_RE = /(?:require\(\s*|from\s+)["']express["']/;
const loadsExpress = (file) => LOADS_EXPRESS_RE.test(fs.readFileSync(file, "utf8"));
/** Dependencies that make a package.json folder a React frontend (Run P3). */
const REACT_DEPS = ["react", "react-dom", "next", "react-scripts"];

function readPackageJson(dir) {
    try {
        return JSON.parse(fs.readFileSync(path.join(dir, "package.json"), "utf8"));
    } catch {
        return null;
    }
}

/** A folder whose own package.json depends on React (view/, web/, ui/, apps/web). */
function isReactPackage(dir) {
    const pkg = readPackageJson(dir);
    if (!pkg) return false;
    const deps = { ...(pkg.dependencies || {}), ...(pkg.devDependencies || {}) };
    return REACT_DEPS.some((name) => Object.prototype.hasOwnProperty.call(deps, name));
}

/** Sub-folders up to two levels deep (no dot-dirs, node_modules or SKIPPED_DIRS), in name order. */
function subDirs(target, depth = 2) {
    const out = [];
    const visit = (dir, level) => {
        let entries;
        try {
            entries = fs.readdirSync(dir, { withFileTypes: true });
        } catch {
            return;
        }
        for (const entry of entries.sort((a, b) => a.name.localeCompare(b.name))) {
            if (!entry.isDirectory() || entry.name.startsWith(".") || entry.name === "node_modules") continue;
            if (SKIPPED_DIRS.has(entry.name)) continue;
            const full = path.join(dir, entry.name);
            out.push(full);
            if (level < depth) visit(full, level + 1);
        }
    };
    visit(target, 1);
    return out;
}

/**
 * Run P3: a frontend outside client/, frontend/, front-end/, src/ is found by its package.json (a React dependency),
 * e.g. view/ next to a backend kept at the repository root. The shallowest such folder wins.
 */
function reactPackageDir(target) {
    const found = subDirs(target).filter(isReactPackage);
    found.sort((a, b) => a.split(path.sep).length - b.split(path.sep).length);
    return found[0] || null;
}

const isInside = (file, dir) => {
    const rel = path.relative(dir, file);
    return rel === "" || (!rel.startsWith("..") && !path.isAbsolute(rel));
};

/**
 * Run P3: backend code outside server/, backend/, back-end/, api/ is found by content. When no backend folder exists,
 * every .js/.ts file outside the frontend (and outside other React packages and public/) is backend code, provided
 * one of them loads express (i-samuel: app.js + routes/ at the root; functions/; a routes/ folder at the root).
 */
function contentBackendFiles(target, clientExclude) {
    const excludedDirs = [...subDirs(target).filter(isReactPackage), ...subDirs(target, 1).filter((d) => path.basename(d) === "public")];
    const isExcluded = (file) => {
        if (clientExclude) {
            const clientIsDir = fs.existsSync(clientExclude) && fs.statSync(clientExclude).isDirectory();
            if (clientIsDir ? isInside(file, clientExclude) : path.resolve(file) === path.resolve(clientExclude)) return true;
        }
        return excludedDirs.some((dir) => isInside(file, dir));
    };
    const files = collectFiles(target, [".js", ".ts"]).filter((file) => !isExcluded(file));
    return files.some(loadsExpress) ? files : [];
}

/**
 * Run P3: an entry file at the repository root that loads express (server.js, app.js, index.js) and mounts the
 * backend folder (app.use("/api", require("./api"))): read together with that folder, so its mount prefix is known.
 */
function rootExpressEntries(target) {
    let entries;
    try {
        entries = fs.readdirSync(target, { withFileTypes: true });
    } catch {
        return [];
    }
    return entries
        .filter((e) => e.isFile() && [".js", ".ts", ".mjs", ".cjs"].includes(path.extname(e.name).toLowerCase()))
        .filter((e) => !SKIPPED_FILE_RE.test(e.name))
        .map((e) => path.join(target, e.name))
        .filter(loadsExpress)
        .sort();
}

/**
 * Run P3: CREATE TABLE statements written as plain string literals in backend code ('...', "...", or a template
 * literal without ${}), in file order. Only used when the project has no .sql schema.
 */
const DDL_LITERAL_RE = /(['"`])\s*(CREATE\s+TABLE\b(?:(?!\1)[\s\S])*?)\s*;?\s*\1/gi;
function backendDdlStatements(serverFiles) {
    const out = [];
    for (const file of serverFiles) {
        const text = fs.readFileSync(file, "utf8");
        for (const match of text.matchAll(DDL_LITERAL_RE)) {
            if (match[1] === "`" && match[2].includes("${")) continue;
            out.push({ file, sql: match[2].replace(/;\s*$/, "") });
        }
    }
    return out;
}

function firstExistingDir(target, names) {
    for (const name of names) {
        const dir = path.join(target, name);
        if (fs.existsSync(dir) && fs.statSync(dir).isDirectory()) return dir;
    }
    return null;
}

/** A path named by --backend / --frontend: absolute as-is, else relative to the target; must exist (file or dir). */
function explicitDir(target, dir, flag) {
    const resolved = path.isAbsolute(dir) ? dir : path.join(target, dir);
    if (!fs.existsSync(resolved)) {
        throw new Error(`${flag} not found: ${dir}`);
    }
    return resolved;
}

/**
 * Migration file order (Run E3): numbers compare as numbers, so 2_add.sql runs before 10_rename.sql and
 * V2__x.sql before V10__y.sql. Zero-padded and timestamped names sort the same as before.
 */
function naturalCompare(a, b) {
    const ax = String(a).split(/(\d+)/);
    const bx = String(b).split(/(\d+)/);
    for (let i = 0; i < Math.min(ax.length, bx.length); i++) {
        if (ax[i] === bx[i]) continue;
        const an = /^\d+$/.test(ax[i]);
        const bn = /^\d+$/.test(bx[i]);
        if (an && bn) {
            const diff = Number(ax[i]) - Number(bx[i]);
            if (diff !== 0) return diff;
            return ax[i].length - bx[i].length;
        }
        return ax[i] < bx[i] ? -1 : 1;
    }
    return ax.length - bx.length;
}

/** A rollback file (001_users.down.sql, 001-down.sql, Flyway U1__undo.sql): never applied (Run E3). */
const DOWN_MIGRATION_RE = /(^|[._-])down\.sql$|^U\d+(?:[._]\d+)*__.*\.sql$/i;
function isDownMigration(file) {
    return DOWN_MIGRATION_RE.test(path.basename(file));
}

/**
 * Keep only the "up" part of a migration file that holds both directions (Run E3): dbmate "-- migrate:down",
 * goose "-- +goose Down", sql-migrate "-- +migrate Down", node-pg-migrate "-- Down Migration". Text after a down
 * marker is dropped until the next up marker.
 */
const DOWN_MARKER_RE = /^\s*--\s*(?:migrate:down|\+goose\s+down|\+migrate\s+down|down\s+migration)\b/i;
const UP_MARKER_RE = /^\s*--\s*(?:migrate:up|\+goose\s+up|\+migrate\s+up|up\s+migration)\b/i;
function upMigrationText(sql) {
    let up = true;
    const kept = [];
    for (const line of String(sql).split(/\r?\n/)) {
        if (DOWN_MARKER_RE.test(line)) up = false;
        else if (UP_MARKER_RE.test(line)) up = true;
        else if (up) kept.push(line);
    }
    return kept.join("\n");
}

/** Migration folders recognised when db/migrations is absent, in priority order (Run E3). */
const MIGRATION_DIRS = [
    "db/migrations",
    "db/migration",
    "migrations",
    "database/migrations",
    "sql/migrations",
    "server/db/migrations",
    "server/migrations",
    "backend/db/migrations",
    "backend/migrations",
    "api/db/migrations",
    "api/migrations",
    "src/db/migrations",
    "src/migrations",
];

/**
 * Any .sql file under the project whose text changes a table (CREATE, ALTER or DROP TABLE; node_modules and
 * dot-dirs skipped), in natural path order so numbered migrations apply in order. An ALTER-only migration is kept,
 * so a column it adds is known (Run E3). Rollback files are left out.
 */
function discoverSchemaFiles(target) {
    return collectFiles(target, [".sql"])
        .filter((file) => !isDownMigration(file))
        .filter((file) => /\b(CREATE|ALTER|DROP)\s+TABLE\b/i.test(fs.readFileSync(file, "utf8")))
        .filter((file, _, all) => /\bCREATE\s+TABLE\b/i.test(fs.readFileSync(file, "utf8")) || sameDirHasCreate(file, all))
        .sort(naturalCompare);
}

/** An ALTER-only .sql file counts only next to a file that creates a table (a migrations folder). */
function sameDirHasCreate(file, all) {
    const dir = path.dirname(file);
    return all.some((other) => path.dirname(other) === dir && /\bCREATE\s+TABLE\b/i.test(fs.readFileSync(other, "utf8")));
}

/**
 * Resolve project inputs across frontend, backend, and database layers.
 *
 * Schema, first match wins:
 *   1. --schema <file>          (options.schema)
 *   2. db/migrations/*.sql      (natural filename order; rollback files and down sections skipped)
 *   3. db/schema.sql
 *   3b. another migrations folder (MIGRATION_DIRS, e.g. migrations/, server/db/migrations/), same order rules
 *   4. any .sql file in the project that contains CREATE TABLE
 *
 * Backend / frontend folders: --backend <dir> / --frontend <dir> (options.backend / options.frontend; absolute, or
 * relative to the target) when given, else the first existing folder of BACKEND_DIRS / FRONTEND_DIRS.
 */
function resolveTargets(target, options = {}) {
    const stat = fs.statSync(target);
    if (!stat.isDirectory()) {
        return {
            root: path.dirname(target),
            schemaFiles: options.schema ? [path.resolve(options.schema)] : [],
            serverFiles: [target],
            clientFiles: [],
        };
    }

    let schemaFiles = [];
    const hasMigrations = (dir) =>
        fs.existsSync(dir) &&
        fs.statSync(dir).isDirectory() &&
        fs.readdirSync(dir).some((name) => name.endsWith(".sql") && !isDownMigration(name));
    const schemaFile = path.join(target, "db", "schema.sql");
    const dbMigrations = path.join(target, "db", "migrations");
    // db/migrations, then db/schema.sql, then the other migration folders (Run E3).
    const migrationsDir = hasMigrations(dbMigrations)
        ? dbMigrations
        : fs.existsSync(schemaFile)
          ? null
          : MIGRATION_DIRS.map((rel) => path.join(target, ...rel.split("/"))).find(hasMigrations);

    if (options.schema) {
        const explicit = path.resolve(options.schema);
        if (!fs.existsSync(explicit) || !fs.statSync(explicit).isFile()) {
            throw new Error(`--schema file not found: ${options.schema}`);
        }
        schemaFiles = [explicit];
    } else if (migrationsDir) {
        // Run P4: a schema.sql beside the migrations folder (backend/schema.sql next to backend/migrations/) is the
        // base the migrations were written against ("ADD COLUMN ... IF NOT EXISTS" on its tables): applied first.
        const base = path.join(path.dirname(migrationsDir), "schema.sql");
        schemaFiles = (fs.existsSync(base) ? [base] : []).concat(
            fs
                .readdirSync(migrationsDir)
                .filter((name) => name.endsWith(".sql") && !isDownMigration(name))
                .sort(naturalCompare)
                .map((name) => path.join(migrationsDir, name)),
        );
    } else if (fs.existsSync(schemaFile)) {
        schemaFiles = [schemaFile];
    } else {
        schemaFiles = discoverSchemaFiles(target);
    }

    // Frontend: explicit (file or dir) > named folder > content-based React package (Run P3).
    const clientPath = options.frontend
        ? explicitDir(target, options.frontend, "--frontend")
        : firstExistingDir(target, FRONTEND_DIRS) || reactPackageDir(target);
    const clientIsFile = clientPath && fs.statSync(clientPath).isFile();
    const clientDir = clientIsFile ? null : clientPath;

    // Backend: explicit (file or dir) > named folder > src/ heuristic (Run E4) > content-based fallback (Run P3).
    const serverPath = options.backend
        ? explicitDir(target, options.backend, "--backend")
        : firstExistingDir(target, BACKEND_DIRS) || srcBackendDir(target, clientDir);
    const serverIsFile = serverPath && fs.statSync(serverPath).isFile();
    let serverDir = serverIsFile ? null : serverPath;

    let serverFiles = [];
    if (serverIsFile) {
        serverFiles = [serverPath];
    } else if (serverDir) {
        serverFiles = collectFiles(serverDir, [".js", ".ts"]);
        // Run P3: a root entry that mounts the backend folder is read with it (not with an explicit --backend).
        if (!options.backend) {
            for (const entry of rootExpressEntries(target)) {
                if (!serverFiles.includes(entry) && !(clientDir && isInside(entry, clientDir))) serverFiles.push(entry);
            }
        }
    } else if (!options.backend) {
        // A typed --frontend must not be swept into this whole-project content scan (fix: exclude clientPath itself,
        // a file or a dir, not just clientDir — a typed single frontend FILE was previously still scanned as backend).
        serverFiles = contentBackendFiles(target, clientPath);
        if (serverFiles.length > 0) serverDir = target;
    }

    return {
        root: target,
        schemaFiles,
        serverFiles,
        clientFiles: clientIsFile ? [clientPath] : clientDir ? collectFiles(clientDir, CODE_EXTS) : [],
        serverDir,
        clientDir,
    };
}

/**
 * Run every rule over the project. Detection is 100% static (TRD D4): all ten rules run here, with or without an AI
 * model. The AI is only consulted later, on demand, for corrective feedback on a finding the user picks.
 */
function check(target, options = {}) {
    const isDir = fs.statSync(target).isDirectory();
    const { root, schemaFiles, serverFiles, clientFiles, serverDir, clientDir } = resolveTargets(target, options);
    const registry = new Registry();

    // --- STAGE 1: PostgreSQL Schema Parsing ---
    if (schemaFiles.length > 0) {
        let combinedSql = "";
        for (const file of schemaFiles) {
            // Run P4: a file whose last statement has no ";" (common in migrations) must not run into the next file.
            const text = upMigrationText(fs.readFileSync(file, "utf8"));
            combinedSql += text + (/;\s*(--[^\n]*\s*)*$/.test(text) || !text.trim() ? "\n" : ";\n");
        }
        const displayPath =
            schemaFiles.length > 1
                ? schemaFiles.map((file) => path.relative(root, file)).join(", ")
                : path.relative(root, schemaFiles[0]) || path.basename(schemaFiles[0]);
        const { tables, notes } = parseSchemaSql(combinedSql, displayPath);
        registry.addTables(tables).addNotes(notes);
    }
    if (!options.schema) {
        // Run P3: the backend creates tables itself (client.query('CREATE TABLE items(...)') in a setup module):
        // those literal statements are schema too. Run P4: also next to .sql files (a migration runner's own
        // CREATE TABLE IF NOT EXISTS schema_migrations), but only for tables the .sql files do not define.
        const ddl = backendDdlStatements(serverFiles);
        if (ddl.length > 0) {
            const displayPath = [...new Set(ddl.map((d) => path.relative(root, d.file) || path.basename(d.file)))].join(", ");
            const { tables, notes } = parseSchemaSql(ddl.map((d) => `${d.sql};`).join("\n"), displayPath);
            const known = new Set(registry.tables.map((table) => String(table.name).toLowerCase()));
            const added = tables.filter((table) => !known.has(String(table.name).toLowerCase()));
            registry.addTables(added);
            if (schemaFiles.length === 0) registry.addNotes(notes);
        }
    }

    // --- STAGE 2: Express Server Parsing ---
    const serverFilesWithDisplay = serverFiles.map((file) => ({
        filePath: file,
        displayPath: path.relative(root, file) || path.basename(file),
    }));

    // 2a. Queries
    for (const { filePath, displayPath } of serverFilesWithDisplay) {
        const { queries, notes } = parseExpressFile(filePath, displayPath);
        registry.addQueries(queries).addNotes(notes);
    }

    // 2b. Routes & mount prefixes
    if (serverFilesWithDisplay.length > 0) {
        const { routes, notes, opaqueScopes } = parseExpressRoutes(serverFilesWithDisplay);
        registry.addRoutes(routes).addNotes(notes);
        registry.opaqueRouteScopes = opaqueScopes || [];
    }

    // --- STAGE 3: React Frontend Parsing ---
    // axios instances (axios.create) exported by frontend modules, so calls through them are checked (Run E4).
    const axiosInstances = collectAxiosInstances(clientFiles);
    for (const file of clientFiles) {
        const displayPath = path.relative(root, file) || path.basename(file);
        const { calls, notes } = parseReactFile(file, displayPath, { axiosInstances });
        registry.addCalls(calls).addNotes(notes);
    }

    // Build indexes for O(1) lookups
    registry.buildIndexes();

    // --- STAGE 4: Evaluate Handshake Predicates (all static) ---
    const allFindings = [];
    const collect = ({ findings, notes }) => {
        allFindings.push(...findings);
        registry.addNotes(notes || []);
    };

    // Guard 2 (D3): a missing layer is skipped with ONE note, never flagged call-by-call or query-by-query.
    const backendMissing = registry.calls.length > 0 && registry.routes.length === 0;
    if (backendMissing) {
        registry.addNotes([
            isDir && serverFiles.length === 0
                ? {
                      kind: "backend-not-located",
                      detail: "No backend folder found (server/, backend/, back-end/, api/). If yours is elsewhere, run with --backend <dir>. Endpoint checks skipped.",
                  }
                : {
                      kind: "backend-no-routes",
                      detail: "Backend located but no Express routes were parsed — endpoint checks skipped.",
                  },
        ]);
    }
    // Tables kept only by name (their CREATE TABLE could not be read, Run E3) do not make a schema: when every table
    // is one, the DDL is treated as unread and database checks are skipped with one note, as before.
    const schemaMissing = registry.tables.every((table) => table.keptByName);
    if (schemaMissing && registry.queries.length > 0) {
        registry.addNotes([
            schemaFiles.length === 0
                ? {
                      kind: "no-schema",
                      detail: "No schema found (db/schema.sql, db/migrations/, any .sql with CREATE TABLE, or --schema). Database checks skipped — pass --schema <file> if your DDL is elsewhere.",
                  }
                : {
                      kind: "schema-no-tables",
                      detail: "Schema located but no tables parsed (see DDL parse notes) — database checks skipped.",
                  },
        ]);
    }
    if (isDir && clientFiles.length === 0 && serverFiles.length > 0) {
        registry.addNotes([
            {
                kind: "frontend-not-located",
                detail: "No frontend folder found (client/, frontend/, front-end/, src/). If yours is elsewhere, run with --frontend <dir>.",
            },
        ]);
    }

    // Boundary 1: Client ⇄ Server (React ⇄ Express)
    if (registry.calls.length > 0 && !backendMissing) collect(runClientServerRules(registry));

    // Boundary 2: Server ⇄ Database (Express ⇄ PostgreSQL)
    if (!schemaMissing) collect(runDr1(registry));
    if (!schemaMissing) collect(runDr2(registry));
    collect(runDr3(registry));
    if (!schemaMissing) collect(runDr4(registry));

    // Field contracts and transitive lineage (heuristic, still static)
    if (registry.calls.length > 0) {
        collect(runXr1(registry));
        collect(runCr4(registry));
        collect(runCr5(registry));
    }

    allFindings.forEach(tagFinding);

    return {
        findings: allFindings,
        notes: registry.notes,
        filesChecked: serverFiles.length + clientFiles.length,
        unverifiable: registry.unverifiableCount,
        registry,
        stats: registry.stats,
        options,
    };
}

module.exports = { check, resolveTargets, collectFiles, exitCodeFor, discoverSchemaFiles, naturalCompare, upMigrationText, isDownMigration, backendDdlStatements };
