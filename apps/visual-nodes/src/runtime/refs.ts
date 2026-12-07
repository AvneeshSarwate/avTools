// Which names an expression reads that it does not define itself: its free
// identifiers. The runtime matches those against node ids, so `lfo1.rise` in
// an expression is a reference to node lfo1. Done with a real parser (acorn),
// so a property (`a.lfo1`), an object key (`{ lfo1: 2 }`), a string or a local
// of the same name is never mistaken for a reference.
import { parse, type Node } from "acorn";

export interface Occurrence {
  start: number;
  end: number;
  /** `{ name }` in an object literal: renaming it has to keep the key. */
  shorthand: boolean;
}

export interface ExprAnalysis {
  /** Free identifiers and where they occur in the source. */
  free: Map<string, Occurrence[]>;
}

type AnyNode = Node & Record<string, unknown>;

const isNode = (value: unknown): value is AnyNode => typeof value === "object" && value !== null && typeof (value as { type?: unknown }).type === "string";

/** Names a declaration introduces (a param, a destructuring pattern, ...). */
function bind(pattern: AnyNode | null | undefined, declared: Set<string>): void {
  if (!pattern) return;
  switch (pattern.type) {
    case "Identifier":
      declared.add(pattern.name as string);
      break;
    case "ObjectPattern":
      for (const property of pattern.properties as AnyNode[]) bind(property.type === "RestElement" ? (property.argument as AnyNode) : (property.value as AnyNode), declared);
      break;
    case "ArrayPattern":
      for (const element of pattern.elements as (AnyNode | null)[]) bind(element, declared);
      break;
    case "RestElement":
      bind(pattern.argument as AnyNode, declared);
      break;
    case "AssignmentPattern":
      bind(pattern.left as AnyNode, declared);
      break;
    default:
      break;
  }
}

function walk(node: AnyNode, declared: Set<string>, found: { name: string; at: Occurrence }[]): void {
  const each = (value: unknown) => {
    if (Array.isArray(value)) for (const item of value) if (isNode(item)) walk(item, declared, found);
    if (isNode(value)) walk(value, declared, found);
  };
  switch (node.type) {
    case "Identifier":
      found.push({ name: node.name as string, at: { start: node.start, end: node.end, shorthand: false } });
      return;
    case "MemberExpression":
      each(node.object);
      if (node.computed) each(node.property);
      return;
    case "Property": {
      if (node.computed) each(node.key);
      const value = node.value as AnyNode;
      if (node.shorthand && value.type === "Identifier") found.push({ name: value.name as string, at: { start: value.start, end: value.end, shorthand: true } });
      else each(value);
      return;
    }
    case "MethodDefinition":
    case "PropertyDefinition":
      if (node.computed) each(node.key);
      each(node.value);
      return;
    case "LabeledStatement":
      each(node.body);
      return;
    case "BreakStatement":
    case "ContinueStatement":
    case "MetaProperty":
      return;
    case "VariableDeclarator":
      bind(node.id as AnyNode, declared);
      break;
    case "FunctionDeclaration":
    case "FunctionExpression":
    case "ArrowFunctionExpression":
      bind(node.id as AnyNode | null, declared);
      for (const param of node.params as AnyNode[]) bind(param, declared);
      break;
    case "ClassDeclaration":
    case "ClassExpression":
      bind(node.id as AnyNode | null, declared);
      break;
    case "CatchClause":
      bind(node.param as AnyNode | null, declared);
      break;
    default:
      break;
  }
  for (const [key, value] of Object.entries(node)) {
    if (key === "type" || key === "start" || key === "end" || key === "loc" || key === "range") continue;
    each(value);
  }
}

const cache = new Map<string, ExprAnalysis | SyntaxError>();

/**
 * Parse an expression and list its free identifiers. A name declared anywhere
 * in the expression (an arrow function's param, say) counts as local
 * everywhere in it. Throws a SyntaxError for source that is not one expression.
 */
export function analyzeExpr(source: string): ExprAnalysis {
  const known = cache.get(source);
  if (known) {
    if (known instanceof Error) throw known;
    return known;
  }
  if (cache.size > 2000) cache.clear();
  let result: ExprAnalysis | SyntaxError;
  try {
    // Wrapped the way it is compiled (see expr.ts), so offsets are one more than the source's.
    const program = parse(`(${source}\n)`, { ecmaVersion: "latest", sourceType: "script" }) as unknown as AnyNode;
    const body = program.body as AnyNode[];
    if (body.length !== 1 || body[0].type !== "ExpressionStatement") throw new SyntaxError("expected one expression");
    const declared = new Set<string>();
    const found: { name: string; at: Occurrence }[] = [];
    walk(body[0], declared, found);
    const free = new Map<string, Occurrence[]>();
    for (const { name, at } of found) {
      if (declared.has(name)) continue;
      const list = free.get(name) ?? [];
      list.push({ start: at.start - 1, end: at.end - 1, shorthand: at.shorthand });
      free.set(name, list);
    }
    result = { free };
  } catch (error) {
    // acorn's message ends with its own "(line:column)".
    result = new SyntaxError((error as Error).message.replace(/\s*\(\d+:\d+\)$/, ""));
  }
  cache.set(source, result);
  if (result instanceof Error) throw result;
  return result;
}

/** The expression with every free `from` written as `to`. The same string when there is none. */
export function renameFree(source: string, from: string, to: string): string {
  const places = analyzeExpr(source).free.get(from);
  if (!places) return source;
  let out = source;
  for (const place of [...places].sort((a, b) => b.start - a.start)) out = `${out.slice(0, place.start)}${place.shorthand ? `${from}: ${to}` : to}${out.slice(place.end)}`;
  return out;
}
