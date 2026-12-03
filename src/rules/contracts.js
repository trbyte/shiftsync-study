"use strict";
/**
 * rules/contracts.js — shared lookups for the field-contract rules (CR-4, CR-5, XR-1).
 */

const { routeMatchesCall, formatTemplate, methodServes } = require("../parsers/path-template");
const { canon } = require("../registry/normalize");
const { isCatchAll } = require("./client-server");

/**
 * The backend route a call reaches: same method and a matching path template (TRD §6.1). A catch-all route
 * ("*", "/api/*") is not a contract: a call only it answers has no route here (Run E3).
 */
function matchedRoute(registry, call) {
    const candidates = registry.routes.filter(
        (route) => !isCatchAll(route) && methodServes(route.method, call.method) && routeMatchesCall(route, call),
    );
    if (candidates.length <= 1) return candidates[0] || null;
    // Run P2: several routes can answer one call (an unknown base URL matched by trailing segments, /:slug next to
    // /checkout). The most specific route is the one Express-style matching would reach: the most route literals
    // lined up with the call's own segments (a literal the unknown base absorbed does not count, so `${host}/user`
    // prefers /user over /recipes/:id). If two different handlers tie, the field contract is ambiguous and is not
    // checked (no finding).
    const callLength = call.pathTemplate.length;
    const literals = (route) => {
        const template = route.pathTemplate;
        const aligned =
            call.prefixUnknown && !route.prefixUnknown && template.length > callLength
                ? template.slice(template.length - callLength)
                : template;
        return aligned.filter((seg) => seg.kind === "literal").length;
    };
    const best = Math.max(...candidates.map(literals));
    const top = candidates.filter((route) => literals(route) === best);
    const handlers = new Set(top.map((route) => route.handlerId));
    return handlers.size === 1 ? top[0] : null;
}

/** Query records the handler executes at the given SQL lines (same file as the handler). */
function queriesAt(registry, route, lines) {
    // A line is a number (the route's own file) or { sourceFile, line } for a handler in another file (Run P2).
    return lines.map((ref) => {
        const file = typeof ref === "object" ? ref.sourceFile : route.sourceFile;
        const line = typeof ref === "object" ? ref.line : ref;
        return registry.queries.find((q) => q.sourceFile === file && q.line === line) || null;
    });
}

/**
 * camelCase / snake_case equivalence (createdAt <-> created_at). Used ONLY by XR-1 to relate a JSON field name to a
 * column name; every other comparison is exact (TRD §7).
 */
function sameFieldName(a, b) {
    if (a === b) return true;
    const ta = canon(a);
    const tb = canon(b);
    return ta.length > 0 && ta.join("_") === tb.join("_");
}

/** A D3 skip note for a call whose contract could not be checked. */
function skipNote(kind, call, route, reason) {
    return {
        kind,
        reason,
        detail: `${call.method} ${formatTemplate(call.pathTemplate)} -> ${route.sourceFile}:${route.line}: ${reason}`,
        sourceFile: call.sourceFile,
        line: call.line,
    };
}

module.exports = { matchedRoute, queriesAt, sameFieldName, skipNote };
