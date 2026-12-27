import {
  accessSync,
  chmodSync,
  constants,
  existsSync,
  readFileSync,
  realpathSync,
  renameSync,
  rmSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { randomUUID } from "node:crypto";
import { dirname, join } from "node:path";
import type * as Tree from "@babel/types";
import { packageName } from "@/lib/site";
import {
  lineStart,
  read,
  styleOf,
  Unclear,
  withEdits,
  within,
  type Edit,
  type Node,
} from "./code";
import {
  isTyped,
  type File,
  type Project,
  type Start,
  type TagStart,
} from "./find";
import { templateOf } from "./template";
import { asProp, putIn } from "./vue";
import { remember } from "./written";

// Changes to someone's files: what they'd be, and then all of them or none.

export class Different extends Error {}
export class Locked extends Error {}

/** What to do to the project's files, before any of it is done. */
export class Plan {
  constructor(private readonly project?: Project) {}
  private templates = new Set<File>();
  private edits = new Map<File, Edit[]>();
  private made = new Map<string, string>();

  edit(file: File, edits: Edit[]) {
    if (edits.length)
      this.edits.set(file, [...(this.edits.get(file) ?? []), ...edits]);
  }
  /** The same in the template of a .vue file. */
  editTemplate(file: File, edits: Edit[]) {
    this.templates.add(file);
    this.edit(file, edits);
  }
  make(path: string, text: string) {
    this.made.set(path, text);
  }

  /** Tells which of them weren't there before. */
  isNew() {
    const all = new Set(this.made.keys());
    return (path: string) => all.has(path);
  }

  /** The files as they'd be, all of which have to still make sense. */
  private results() {
    return [...this.edits].map(([file, edits]) => {
      const text = withEdits(file.text, edits);
      read(file.path, text);
      if (this.project && this.templates.has(file))
        templateOf(this.project, file.path, text);
      return { path: realpathSync(file.path), was: file.text, text, edits };
    });
  }

  /** All of it or nothing. */
  carryOut() {
    const files = this.results();
    for (const { path } of files)
      try {
        accessSync(path, constants.W_OK);
      } catch {
        throw new Locked(path);
      }
    // Beside the file first, so that a full disk can't leave half of one.
    const ready: { path: string; from: string; was?: string }[] = [];
    const done: typeof ready = [];
    try {
      const add = (path: string, text: string, was?: string) => {
        const from = join(dirname(path), `.${packageName}-${randomUUID()}`);
        ready.push({ path, from, was });
        writeFileSync(from, text, { flag: "wx" });
        if (was !== undefined) chmodSync(from, statSync(path).mode);
      };
      for (const [path, text] of this.made) add(path, text);
      for (const { path, text, was } of files) add(path, text, was);
      for (const { path, was } of files)
        if (readFileSync(path, "utf8") !== was) throw new Different(path);
      const since = files.map(({ path }) => statSync(path).mtimeMs);
      for (const each of ready) {
        if (each.was === undefined && existsSync(each.path))
          throw new Different(each.path);
        renameSync(each.from, each.path);
        done.push(each);
      }
      for (const [i, { path, ...file }] of files.entries())
        remember(path, {
          ...file,
          since: since[i],
          at: statSync(path).mtimeMs,
        });
    } catch (error) {
      for (const { path, was } of done)
        if (was === undefined) rmSync(path, { force: true });
        else writeFileSync(path, was);
      if (error instanceof Different) throw error;
      throw new Locked(String(error));
    } finally {
      for (const { from } of ready) rmSync(from, { force: true });
    }
    return [...this.made.keys(), ...files.map(({ path }) => path)];
  }
}

// ---- The changes ----

/** Something to give it: a name alone where that's enough, or with a value. */
export type Added = [name: string, value: string];

/** What's between two things in a tag or an object: a line of its own, or not. */
function gapIn({ text }: File, start: number, next: Tree.Node | undefined) {
  const gap = next ? text.slice(start, next.start!) : "";
  return /^\s*\n\s*$/.test(gap) ? gap : " ";
}

/** Puts these in the tag, or in the options of `start()`. */
export function add(where: Start | TagStart, added: Added[], plan: Plan) {
  if (!added.length) return;
  if ("tag" in where)
    return plan.editTemplate(where.file, [
      putIn(where.file, where.tag, added.map(asProp)),
    ]);
  const { file, node } = where;
  if (node.type === "JSXOpeningElement") {
    const at = node.typeParameters?.end ?? node.name.end!;
    const gap = gapIn(file, at, node.attributes[0]);
    const text = added
      .map(([name, value]) => (value === "true" ? name : `${name}={${value}}`))
      .map((each) => gap + each)
      .join("");
    return plan.edit(file, [{ start: at, end: at, text }]);
  }
  const said = added.map(([name, value]) =>
    name === value ? name : `${name}: ${value}`,
  );
  const options = node.arguments[0] as Tree.ObjectExpression | undefined;
  const last = options?.properties.at(-1);
  if (options && last) {
    const gap = gapIn(file, options.start! + 1, options.properties[0]);
    const text = said.map((each) => `,${gap}${each}`).join("");
    return plan.edit(file, [{ start: last.end!, end: last.end!, text }]);
  }
  const [start, end] = options
    ? [options.start!, options.end!]
    : [node.end - 1, node.end - 1];
  plan.edit(file, [{ start, end, text: `{ ${said.join(", ")} }` }]);
}

// ---- Imports ----

const importsOf = (file: File) =>
  file.tree.body.filter(
    (each) => each.type === "ImportDeclaration",
  ) as (Tree.ImportDeclaration & Node)[];

/** What to call it in a file: this, or the other if that's something there. */
export function nameFor(file: File, name: string, other: string) {
  const isTaken = [...within(file.tree as unknown as Node)].some(
    ({ node }) =>
      (node.type === "Identifier" || node.type === "JSXIdentifier") &&
      node.name === name,
  );
  return isTaken ? other : name;
}

/** The same for where it starts, once what's imported can be had there. */
export function nameIn(
  start: Start | TagStart,
  name: string,
  other: string,
): string {
  const { file } = start;
  if (!("tag" in start)) return nameFor(file, name, other);
  // What's imported is only there in the template with `setup`.
  if (!start.isSetup) throw new Unclear("No way to give it.");
  // A template can have a name that isn't in the script, like a prop.
  const isTaken = (it: string) =>
    new RegExp(`(?<![\\w$-])${it}(?![\\w$-])`).test(file.text);
  if (!isTaken(name)) return name;
  if (isTaken(other)) throw new Unclear("Both names are taken.");
  return other;
}

/** How this file asks for one beside it, with or without the ending. */
export function besideFile(file: File, name: string, up = "./") {
  const ending = importsOf(file)
    .map(({ source }) => source.value.match(/^[.@~$].*\.([cm]?[jt]sx?)$/)?.[1])
    .find(Boolean);
  if (!ending) return `${up}${name}`;
  return `${up}${name}.${isTyped(file) && ending.includes("t") ? "ts" : "js"}`;
}

/** Imports something, after what the file imports already. */
export function bringIn(
  file: File,
  what: string,
  name: string,
  from: string,
  plan: Plan,
) {
  const { quote, semi } = styleOf(file.text);
  const said = what === name ? what : `${what} as ${name}`;
  const imports = importsOf(file);
  const same = imports.find(
    ({ source, importKind, specifiers }) =>
      source.value === from &&
      importKind !== "type" &&
      specifiers.at(-1)?.type === "ImportSpecifier",
  );
  if (same) {
    const { end } = same.specifiers.at(-1) as Tree.ImportSpecifier & Node;
    return plan.edit(file, [{ start: end, end, text: `, ${said}` }]);
  }
  const line = `import { ${said} } from ${quote}${from}${quote}${semi}`;
  const last =
    imports.at(-1) ?? (file.tree.directives.at(-1) as Node | undefined);
  // Before everything else, if there's nothing to come after.
  if (!last)
    return plan.edit(file, [{ start: 0, end: 0, text: `${line}\n\n` }]);
  const [before] = file.text
    .slice(lineStart(file.text, last.start))
    .match(/^[ \t]*/)!;
  const gap = last.type === "ImportDeclaration" ? "\n" : "\n\n";
  plan.edit(file, [
    { start: last.end, end: last.end, text: `${gap}${before}${line}` },
  ]);
}
