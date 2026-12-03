"use strict";
/**
 * parsers/module-exports.js — which functions a backend file exports, so a route whose handler is imported from a
 * controller file (router.post("/x", ctrl.create), router.get("/y", auth, getUsers)) can be analysed there (Run P2).
 *
 * Recognised, all statically:
 *   module.exports = { a, b: fn, c(req, res) {} }   module.exports = fn   module.exports = Ctrl   module.exports = new Ctrl()
 *   module.exports.a = fn / exports.a = fn
 *   export function a() {}   export const a = () => {}   export { a, b as c }   export default fn | { ... } | Ctrl
 *   where Ctrl is a same-file object literal or class (static and instance methods).
 * Anything else exports nothing known, and the route keeps its "handler is in another file" note.
 */

const walk = require("acorn-walk");
const { collectFileFunctions } = require("./express-handlers");

const isFunctionNode = (node) =>
    node &&
    (node.type === "FunctionExpression" || node.type === "ArrowFunctionExpression" || node.type === "FunctionDeclaration");

function keyName(node, computed) {
    if (!node || computed) return null;
    if (node.type === "Identifier") return node.name;
    if (node.type === "Literal" && typeof node.value === "string") return node.value;
    return null;
}

/** { a: fn } members of an object literal; shorthand and identifier values resolve to same-file functions. */
function objectMembers(objectNode, functions) {
    const members = new Map();
    for (const prop of objectNode.properties) {
        if (prop.type !== "Property") continue;
        const name = keyName(prop.key, prop.computed);
        if (!name) continue;
        if (isFunctionNode(prop.value)) members.set(name, prop.value);
        else if (prop.value.type === "Identifier" && functions.has(prop.value.name)) {
            members.set(name, functions.get(prop.value.name));
        }
    }
    return members;
}

/** Methods of a class body (static and instance), plus class fields holding arrow functions. */
function classMembers(classBody) {
    const members = new Map();
    for (const el of classBody.body) {
        const name = keyName(el.key, el.computed);
        if (!name || name === "constructor") continue;
        if (el.type === "MethodDefinition" && el.kind === "method") members.set(name, el.value);
        else if (el.type === "PropertyDefinition" && isFunctionNode(el.value)) members.set(name, el.value);
    }
    return members;
}

/**
 * @returns {{ named: Map<string, object>, defaultValue: object|null }}
 *   named: export name -> function node or Map of members; defaultValue: what module.exports / export default is.
 */
function collectExports(program) {
    const functions = collectFileFunctions(program);
    const objects = new Map(); // same-file object literals and classes: name -> Map(member -> fn)
    walk.full(program, (node) => {
        if (node.type === "VariableDeclarator" && node.id.type === "Identifier" && node.init) {
            if (node.init.type === "ObjectExpression") objects.set(node.id.name, objectMembers(node.init, functions));
            else if (node.init.type === "ClassExpression") objects.set(node.id.name, classMembers(node.init.body));
        }
        if (node.type === "ClassDeclaration" && node.id) objects.set(node.id.name, classMembers(node.body));
    });

    const valueOf = (expr) => {
        if (!expr) return null;
        if (isFunctionNode(expr)) return expr;
        if (expr.type === "Identifier") return functions.get(expr.name) || objects.get(expr.name) || null;
        if (expr.type === "ObjectExpression") return objectMembers(expr, functions);
        if (expr.type === "ClassExpression" || expr.type === "ClassDeclaration") return classMembers(expr.body);
        if (expr.type === "NewExpression" && expr.callee.type === "Identifier") return objects.get(expr.callee.name) || null;
        return null;
    };
    const isModuleExports = (node) =>
        node.type === "MemberExpression" &&
        !node.computed &&
        node.object.type === "Identifier" &&
        node.object.name === "module" &&
        node.property.name === "exports";

    const named = new Map();
    let defaultValue = null;
    walk.full(program, (node) => {
        if (node.type !== "AssignmentExpression" || node.operator !== "=") return;
        const left = node.left;
        if (isModuleExports(left)) {
            defaultValue = valueOf(node.right);
            return;
        }
        // module.exports.a = fn / exports.a = fn
        if (
            left.type === "MemberExpression" &&
            (isModuleExports(left.object) || (left.object.type === "Identifier" && left.object.name === "exports"))
        ) {
            const name = keyName(left.property, left.computed);
            const value = valueOf(node.right);
            if (name && value) named.set(name, value);
        }
    });
    for (const statement of program.body) {
        if (statement.type === "ExportNamedDeclaration") {
            const decl = statement.declaration;
            if (decl && decl.type === "FunctionDeclaration" && decl.id) named.set(decl.id.name, decl);
            else if (decl && decl.type === "ClassDeclaration" && decl.id) named.set(decl.id.name, classMembers(decl.body));
            else if (decl && decl.type === "VariableDeclaration") {
                for (const d of decl.declarations) {
                    const value = d.id.type === "Identifier" ? valueOf(d.init) : null;
                    if (value) named.set(d.id.name, value);
                }
            }
            if (!statement.source) {
                for (const spec of statement.specifiers || []) {
                    const value = valueOf(spec.local);
                    const name = keyName(spec.exported);
                    if (value && name) named.set(name, value);
                }
            }
        }
        if (statement.type === "ExportDefaultDeclaration") defaultValue = valueOf(statement.declaration);
    }
    return { named, defaultValue };
}

/**
 * What a binding refers to in its module: kind "module" (const x = require(...), import * as x), "default"
 * (import x from ...), or "named" (const { a } = require(...), import { a } from ...).
 */
function lookup(exportsInfo, binding, member) {
    if (!exportsInfo) return null;
    let value;
    if (binding.kind === "named") {
        value = exportsInfo.named.get(binding.name);
        if (!value && exportsInfo.defaultValue instanceof Map) value = exportsInfo.defaultValue.get(binding.name);
    } else if (binding.kind === "default") {
        value = exportsInfo.defaultValue;
    } else {
        // the whole module: module.exports itself, or (ESM namespace) an object of the named exports
        value = exportsInfo.defaultValue || (exportsInfo.named.size ? exportsInfo.named : null);
        if (member && !(value instanceof Map) && exportsInfo.named.size) value = exportsInfo.named;
    }
    if (member !== null && member !== undefined) {
        if (!(value instanceof Map)) return null;
        value = value.get(member);
    }
    return isFunctionNode(value) ? value : null;
}

module.exports = { collectExports, lookup };
