import { existsSync, realpathSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import type * as Tree from "@babel/types";
import type { Hover } from "@/lib/changes";
import {
  savedChanges,
  type Mark,
  type Reason,
  type SaveAnswer,
  type SaveRequest,
  type Tag,
} from "@/lib/saving";
import { site } from "@/lib/site";
import {
  Broken,
  print,
  read,
  same,
  styleOf,
  tall,
  toBecome,
  Unclear,
  valueOf,
  withEdits,
  within,
  type Edit,
  type Node,
} from "./code";
import {
  givenTo,
  isTyped,
  objectFor,
  Project,
  startsIn,
  type Aliases,
  type File,
  type Start,
  type TagStart,
} from "./find";
import {
  isRepeatedTag,
  startOf,
  tagsIn,
  templateOf,
  wordsOnTag,
  type Tag as Written,
} from "./template";
import {
  givenInTag,
  fitsTag,
  hoverEdit,
  hoverOf,
  isElement,
  isHandedOn,
  soundEdits,
  styleIn,
} from "./vue";
import {
  add,
  besideFile,
  bringIn,
  Different,
  Locked,
  nameIn,
  Plan,
  type Added,
} from "./plan";
import { isName as isPreset } from "./library";
import { codeFrom } from "./written";

// Puts what someone changed in the panel in their app's code. Whatever it
// isn't certain about it leaves alone, and says so.

/** Whether pointing at something sounds, and where that's written. */
function hoverIn({ node }: Start): { now: Hover; at?: Node; value?: Node } {
  const isTag = node.type === "JSXOpeningElement";
  const all = isTag
    ? node.attributes
    : ((node.arguments[0] as Tree.ObjectExpression | undefined)?.properties ??
      []);
  // Whether there's anything else than names in there has been looked at.
  const found = all.filter(
    (each) =>
      (each.type === "JSXAttribute" && each.name.name === "hover") ||
      (each.type === "ObjectProperty" &&
        (each.key.type === "StringLiteral"
          ? each.key.value
          : (each.key as Tree.Identifier).name) === "hover"),
  ) as (Node & (Tree.JSXAttribute | Tree.ObjectProperty))[];
  if (!found.length) return { now: false };
  const [at] = found;
  if (found.length > 1) throw new Unclear("It's there twice.");
  if (at.type === "JSXAttribute" && !at.value) return { now: true, at };
  const value =
    at.type === "JSXAttribute"
      ? at.value?.type === "JSXExpressionContainer" && at.value.expression
      : at.value;
  if (!value) throw new Unclear("It's worked out there.");
  const now: unknown = valueOf(value);
  if (!isHover(now)) throw new Unclear("It's something else.");
  return { now, at, value: value as Node };
}

/** On, off, or on with some that differ, which none do in an empty one. */
const isHover = (value: unknown): value is Hover =>
  typeof value === "boolean" ||
  (!!value &&
    typeof value === "object" &&
    !Array.isArray(value) &&
    Object.entries(value).every(
      ([name, on]) => isName(name) && typeof on === "boolean",
    ));
const simply = (hover: Hover) =>
  typeof hover === "object" && !Object.keys(hover).length ? true : hover;

/** Turns that on or off. Gives what's still to be put in, if it isn't there. */
function turnHover(
  start: Start | TagStart,
  { given, next }: NonNullable<SaveRequest["hover"]>,
  plan: Plan,
): Added[] {
  /** Whether it has to change, once the code has what the page does. */
  const isNews = (now: Hover) => {
    if (!same(simply(now) as never, simply(given) as never))
      throw new Different();
    return !same(simply(now) as never, simply(next) as never);
  };
  const { file } = start;
  if ("tag" in start) {
    const found = hoverOf(start);
    const now: unknown = found?.value ? valueOf(found.value) : !!found;
    if (!isHover(now)) throw new Unclear("It's something else.");
    if (!isNews(now)) return [];
    if (!found) return [["hover", print(next as never, styleIn(file.text))]];
    plan.editTemplate(file, [hoverEdit(file, found, next)]);
    return [];
  }
  const { now, at, value } = hoverIn(start);
  if (!isNews(now)) return [];
  const said = print(next as never, styleOf(file.text));
  if (!at) return [["hover", said]];
  const isTag = at.type === "JSXAttribute";
  if (value && !(isTag && next === true && typeof now === "object"))
    plan.edit(file, [{ start: value.start, end: value.end, text: said }]);
  else if (next)
    plan.edit(file, [
      {
        start: at.start,
        end: at.end,
        text: next === true ? "hover" : `hover={${said}}`,
      },
    ]);
  else {
    const [gap] = file.text.slice(0, at.start).match(/\s*$/)!;
    plan.edit(file, [{ start: at.start - gap.length, end: at.end, text: "" }]);
  }
  return [];
}

/** Makes `changes` for it in a new file beside it, and gives what to add. */
function begin(
  start: Start | TagStart,
  next: SaveRequest["next"],
  plan: Plan,
): Added {
  const { file, from } = start;
  const name = nameIn(start, "changes", "soundChanges");
  const typed = isTyped(file);
  const style = styleOf(file.text);
  const { quote, semi } = style;
  const path = join(dirname(file.path), `sound-changes.${typed ? "ts" : "js"}`);
  if (existsSync(path)) throw new Unclear("There's a file already.");
  const values = tall(next as Parameters<typeof tall>[0], style);
  const about = `// From ${site.name}'s panel. Its README says what else can go here.\n`;
  plan.make(
    path,
    typed
      ? `import type { Changes } from ${quote}${from}${quote}${semi}\n\n${about}export const changes: Changes = ${values}${semi}\n`
      : `${about}/** @type {import(${quote}${from}${quote}).Changes} */\nexport const changes = ${values}${semi}\n`,
  );

  bringIn(file, "changes", name, besideFile(file, "sound-changes"), plan);
  return ["changes", name];
}

function putChanges(
  project: Project,
  { given, next, hover }: SaveRequest,
  plan: Plan,
) {
  const isSame = same(given as never, next as never);
  if (isSame && !hover) return;
  const starts = startsIn(project).map((start) => {
    const from = "tag" in start ? givenInTag(start) : givenTo(start);
    const object = from && objectFor(project, start.file, from);
    /** Whether it's written right there, in a template. */
    const isInTag = "tag" in start && !!object && object.node === from;
    return { start, object, isInTag, now: object ? valueOf(object.node) : {} };
  });
  if (!starts.length) throw new Unclear("It isn't there.");
  // What the file says has to be what the app plays, or this isn't the one.
  const right = starts.filter(({ now }) => same(now, given as never));
  if (!right.length) throw new Different();
  const objects = new Set(right.map(({ object }) => object?.node));
  if (objects.size > 1 || (right.length > 1 && (hover || !right[0].object)))
    throw new Unclear("There are several.");
  const [{ start, object, isInTag }] = right;
  const added = hover ? turnHover(start, hover, plan) : [];
  if (!isSame && !object) added.push(begin(start, next, plan));
  add(start, added, plan);
  if (isSame || !object) return;

  const { file, node } = object;
  const edits = toBecome(
    file.text,
    node,
    next as never,
    isInTag ? styleIn(file.text, node.start) : styleOf(file.text),
  );
  if (isInTag && "tag" in start) {
    const text = withEdits(file.text, edits);
    const { children } = templateOf(project, file.path, text);
    const again = [...tagsIn(children)].find(
      ({ tag }) => startOf(tag) === startOf(start.tag),
    );
    const made =
      again && givenInTag({ ...start, ...again, file: { ...file, text } });
    if (!made || !same(valueOf(made), next as never))
      throw new Unclear("It came out as something else.");
    return plan.editTemplate(file, edits);
  }
  // Reads it back, in case any of that went wrong.
  let made;
  try {
    made = read(file.path, withEdits(file.text, edits));
  } catch {
    throw new Unclear("It can't be read back.");
  }
  const again = [...within(made as unknown as Node)].find(
    (each) =>
      each.node.start === node.start && each.node.type === "ObjectExpression",
  );
  if (!again || !same(valueOf(again.node), next as never))
    throw new Unclear("It came out as something else.");
  plan.edit(file, edits);
}

// ---- The elements ----

const PLACE = /^(.+):(\d+)$/;

type Opening = Tree.JSXOpeningElement & Node;

/** What a file calls Next.js's own link. */
const nextLinksIn = (file: File) =>
  file.tree.body.flatMap((each) =>
    each.type === "ImportDeclaration" && each.source.value === "next/link"
      ? each.specifiers
          .filter(({ type }) => type === "ImportDefaultSpecifier")
          .map(({ local }) => local.name)
      : [],
  );

/** The one tag of this name that starts on that line. */
function tagAt(
  project: Project,
  { place, made, code }: Pick<Mark, "place" | "made" | "code">,
  name?: string,
) {
  const [, path, line] = place.match(PLACE) ?? [];
  if (!path) throw new Unclear("No place.");
  const full = join(project.root, path);
  if (!existsSync(full)) throw new Unclear("No such file.");
  const file = project.open(full);
  const tagsIn = (file: File, isThere: (node: Node) => boolean) => {
    // Next.js's link is a link too, and hands on what's put on it.
    const links = name === "a" ? nextLinksIn(file) : [];
    const found = [...within(file.tree as unknown as Node)].filter(
      ({ node }) =>
        node.type === "JSXOpeningElement" &&
        isThere(node) &&
        (name === undefined ||
          (node.name.type === "JSXIdentifier" &&
            (node.name.name === name || links.includes(node.name.name)))),
    ) as { node: Opening & Node; around: Node[] }[];
    if (found.length !== 1) throw new Unclear("Not one tag there.");
    return found[0];
  };
  const isOnLine = (node: Node) => node.loc?.start.line === Number(line);
  // A line only says something about the code it was in. That can be older, if
  // nothing but this has changed it since.
  const its = codeFrom(realpathSync(full), { made, code }, file.text);
  if (!its) throw new Unclear("The page has other code.");
  if (its.text === file.text) return { file, ...tagsIn(file, isOnLine) };
  const tree = read(full, its.text);
  const { node } = tagsIn({ path: full, text: its.text, tree }, isOnLine);
  const now = its.now(node.start!);
  return { file, ...tagsIn(file, ({ start }) => start === now) };
}

const squeezed = (text: string) => text.replace(/\s+/g, " ").trim();

/** Whether something on a tag can put words in it. */
const hasOwnWords = ({ openingElement }: Tree.JSXElement) =>
  openingElement.attributes.some(
    (each) =>
      each.type === "JSXSpreadAttribute" ||
      /^(children|dangerouslySetInnerHTML)$/.test(String(each.name.name)),
  );

/** The words on it, if all of them are written right there. */
function wordsOn(element: Tree.JSXElement): string | undefined {
  for (const each of element.openingElement.attributes)
    if (each.type === "JSXAttribute" && each.name.name === "aria-label")
      return each.value?.type === "StringLiteral"
        ? squeezed(each.value.value)
        : undefined;
  let words = "";
  for (const child of element.children) {
    if (child.type === "JSXText") words += ` ${child.value}`;
    else if (
      child.type === "JSXExpressionContainer" &&
      child.expression.type === "JSXEmptyExpression"
    )
      continue;
    else if (
      child.type === "JSXExpressionContainer" &&
      child.expression.type === "StringLiteral"
    )
      words += ` ${child.expression.value}`;
    else if (child.type === "JSXElement" && !hasOwnWords(child)) {
      const inner = wordsOn(child);
      if (inner === undefined) return undefined;
      // An icon has none, and says nothing about the rest.
      if (inner) words += ` ${inner}`;
    } else return undefined;
  }
  return squeezed(words);
}

/** Whether what's in a function can be there more than once. */
function isRepeated(around: Node[]) {
  return around.some((node, i) => {
    if (/^(For|While|DoWhile)/.test(node.type)) return true;
    if (!/^(Arrow)?FunctionExpression$/.test(node.type)) return false;
    const call = around[i - 1];
    // Given to a component that calls it with each of what it has.
    if (call?.type === "JSXExpressionContainer")
      return (node as Tree.ArrowFunctionExpression).params.length > 0;
    if (call?.type !== "CallExpression" || call.callee === node) return false;
    const { callee } = call;
    const name =
      callee.type === "Identifier"
        ? callee.name
        : callee.type === "MemberExpression" &&
            callee.property.type === "Identifier"
          ? callee.property.name
          : "";
    return !/^(memo|forwardRef|observer|useMemo|useCallback)$/.test(name);
  });
}

const isFunction = (node: Node): node is Node & Tree.Function =>
  /^(Arrow)?Function(Declaration|Expression)$/.test(node.type);

/** Whether a component got this from whoever uses it: `props`, or `...rest`. */
function isGiven(name: string, around: Node[], attributes: string[]) {
  const [props] = (around.findLast(isFunction) as Tree.Function | undefined)
    ?.params ?? [undefined];
  if (props?.type === "Identifier") return props.name === name;
  if (props?.type !== "ObjectPattern") return false;
  const rest = props.properties.at(-1);
  return (
    rest?.type === "RestElement" &&
    rest.argument.type === "Identifier" &&
    rest.argument.name === name &&
    // Otherwise it stops there.
    !props.properties.some(
      (each) =>
        each.type === "ObjectProperty" &&
        each.key.type === "StringLiteral" &&
        attributes.includes(each.key.value),
    )
  );
}

/** Whether something else that's there with a tag gets the same as it. */
function isShared(file: File, tag: Opening, around: Node[], name: string) {
  const inside = around.findLast(isFunction);
  return [...within(file.tree as unknown as Node)].some((other) => {
    const { node } = other;
    if (
      node === tag ||
      node.type !== "JSXOpeningElement" ||
      other.around.findLast(isFunction) !== inside ||
      !node.attributes.some((each) => isSpread(each, name))
    )
      return false;
    // One or the other, if what's around both of them is a choice.
    const both = around.findLast((each) => other.around.includes(each))!;
    return /^JSX(Element|Fragment)$/.test(both.type);
  });
}

const isSpread = (each: Tree.Node, name: string) =>
  each.type === "JSXSpreadAttribute" &&
  each.argument.type === "Identifier" &&
  each.argument.name === name;

/** Whether a tag is that element: itself, or by `asChild ? Slot : "button"`. */
function isTag({ name }: Opening, around: Node[], tag: string, file: File) {
  if (name.type !== "JSXIdentifier") return false;
  if (tag === "a" && nextLinksIn(file).includes(name.name)) return true;
  if (/^[a-z]/.test(name.name)) return name.name === tag;
  const inside = around.findLast(isFunction);
  if (!inside) return false;
  for (const { node } of within(inside)) {
    if (
      node.type !== "VariableDeclarator" ||
      node.id.type !== "Identifier" ||
      node.id.name !== name.name ||
      !node.init
    )
      continue;
    const { init } = node;
    const either =
      init.type === "ConditionalExpression"
        ? [init.consequent, init.alternate]
        : [init];
    return either.some(
      (each) => each.type === "StringLiteral" && each.value === tag,
    );
  }
  return false;
}

const SAME = /^(id|type|role|title|name|href|alt|placeholder|(aria|data)-.+)$/;

/** Whether an element on the page can be from a tag, by what's written on it. */
function fits(tag: Opening, attributes: Mark["attributes"]) {
  return tag.attributes.every((each) => {
    if (
      each.type !== "JSXAttribute" ||
      each.name.type !== "JSXIdentifier" ||
      each.value?.type !== "StringLiteral"
    )
      return true;
    const { name } = each.name;
    const { value } = each.value;
    if (name === "className") {
      const has = (attributes.class ?? "").split(/\s+/);
      return value.split(/\s+/).every((one) => !one || has.includes(one));
    }
    return (
      name === "data-sound" ||
      name === "data-hover-sound" ||
      !SAME.test(name) ||
      attributes[name] === value
    );
  });
}

/** Whether code is in the component that made the element. */
function isWithin(around: Node[], component: string | undefined) {
  const names = around.flatMap((node) =>
    (node.type === "FunctionDeclaration" ||
      node.type === "ClassDeclaration" ||
      node.type === "VariableDeclarator") &&
    node.id?.type === "Identifier"
      ? [node.id.name]
      : [],
  );
  return !component || !names.length || names.includes(component);
}

/** The one tag that starts at that place in a .vue file. */
function vueTagAt(project: Project, { place, column, made, code }: Tag) {
  const [, path, line] = place.match(PLACE) ?? [];
  // Only the helper's own marks say it all.
  if (!path?.endsWith(".vue") || !column || !code)
    throw new Unclear("No place.");
  const full = join(project.root, path);
  if (!existsSync(full)) throw new Unclear("No such file.");
  const file = project.open(full);
  const its = codeFrom(realpathSync(full), { made, code }, file.text);
  if (!its) throw new Unclear("The page has other code.");
  const tagIn = (text: string, isIt: (tag: Written) => boolean) => {
    const { children } = templateOf(project, full, text);
    const found = [...tagsIn(children)].filter(({ tag }) => isIt(tag));
    if (found.length !== 1) throw new Unclear("Not one tag there.");
    return found[0];
  };
  const { tag } = tagIn(
    its.text,
    ({ loc: { start } }) =>
      start.line === Number(line) && start.column === column,
  );
  const now = its.now(startOf(tag));
  return { file, ...tagIn(file.text, (tag) => startOf(tag) === now) };
}

/** The same as below for an element in a template. */
function vueMark(project: Project, mark: Mark, wanted: Wanted): [File, Edit[]] {
  const { file, tag, around } = vueTagAt(project, mark);
  const { attributes, only, through } = mark;
  const said = wordsOnTag(tag);
  const words = said && squeezed(said);
  if (words && words !== squeezed(mark.text))
    throw new Unclear("It says something else.");
  if (only) {
    if (isRepeatedTag(tag, around))
      throw new Unclear("There can be more of it.");
    if (!words) throw new Unclear("Its words come from somewhere else.");
  }
  if (/^[A-Z]/.test(mark.tag)) {
    if (!through) throw new Unclear("No way to tell what it does.");
    const inner = vueTagAt(project, through);
    const names = wanted.map(([name]) => name);
    if (
      !isElement(inner.file, inner.tag, through.tag, attributes) ||
      !isHandedOn(project, inner.file, inner.tag, inner.around, names)
    )
      throw new Unclear("It may not be handed on.");
  } else if (
    !isElement(file, tag, mark.tag, attributes) ||
    !fitsTag(tag, attributes)
  )
    throw new Unclear("It isn't the one.");
  return [file, soundEdits(file, tag, wanted)];
}

type Wanted = [name: string, value: string | undefined][];

function putMark(project: Project, mark: Mark, plan: Plan) {
  const wanted: Wanted = [];
  if (mark.name !== undefined)
    wanted.push(["data-sound", mark.name ?? undefined]);
  if (mark.hover)
    wanted.push([
      "data-hover-sound",
      mark.hover === "none" ? undefined : mark.hover,
    ]);
  if (/\.vue:\d+$/.test(mark.place))
    return plan.editTemplate(...vueMark(project, mark, wanted));
  const names = wanted.map(([name]) => name);
  const isWanted = (each: Tree.Node) =>
    each.type === "JSXAttribute" && names.includes(String(each.name.name));
  const { file, node, around } = tagAt(project, mark, mark.tag);
  const element = around.at(-1) as Tree.JSXElement & Node;
  if (!isWithin(around, mark.within)) throw new Unclear("It's another one.");
  const words = wordsOn(element);
  if (words && words !== squeezed(mark.text))
    throw new Unclear("It says something else.");
  if (mark.only) {
    // One of a list, or of something used in several places, is a guess.
    if (isRepeated(around)) throw new Unclear("There can be more of it.");
    if (!words) throw new Unclear("Its words come from somewhere else.");
  }
  if (!/^[A-Z]/.test(mark.tag) && !fits(node, mark.attributes))
    throw new Unclear("It isn't the one.");
  if (/^[A-Z]/.test(mark.tag)) {
    // A component has to hand it on to its element.
    if (!mark.through) throw new Unclear("No way to tell what it does.");
    const { tag } = mark.through;
    const { node: inner, around, file } = tagAt(project, mark.through);
    const isPassed =
      isWithin(around, mark.tag) &&
      isTag(inner, around, tag, file) &&
      inner.attributes.some(
        (each) =>
          each.type === "JSXSpreadAttribute" &&
          each.argument.type === "Identifier" &&
          isGiven(each.argument.name, around, names) &&
          !isShared(file, inner, around, each.argument.name),
      );
    const isSet = inner.attributes.some(isWanted);
    if (!isPassed || isSet) throw new Unclear("It may not be handed on.");
  }

  const edits = wanted.map(([name, value]): Edit => {
    const all = node.attributes.filter(
      (each) => each.type === "JSXAttribute" && each.name.name === name,
    ) as (Tree.JSXAttribute & Node)[];
    if (all.length > 1) throw new Unclear("It's there twice.");
    const [there] = all;
    // The page has what comes from elsewhere, which goes before this one.
    if (
      node.attributes.some(({ type }) => type === "JSXSpreadAttribute") &&
      mark.attributes[name] !==
        (there?.value as Tree.StringLiteral | undefined)?.value
    )
      throw new Unclear("Its props come from somewhere else.");
    if (there) {
      if (there.value?.type !== "StringLiteral")
        throw new Unclear("It's worked out there.");
      // The page would have it, so something keeps it from getting there.
      if (there.value.value === value) throw new Unclear("It's there.");
      if (value !== undefined)
        return {
          start: there.value.start!,
          end: there.value.end!,
          text: JSON.stringify(value),
        };
      const [gap] = file.text.slice(0, there.start).match(/\s*$/)!;
      return { start: there.start - gap.length, end: there.end, text: "" };
    }
    // It comes from somewhere else.
    if (value === undefined) throw new Unclear("It isn't there.");
    const at = node.typeParameters?.end ?? node.name.end!;
    const first = node.attributes[0] as Node | undefined;
    const gap = first ? file.text.slice(at, first.start) : "";
    return {
      start: at,
      end: at,
      text: `${/^\s*\n\s*$/.test(gap) ? gap : " "}${name}=${JSON.stringify(value)}`,
    };
  });
  plan.edit(file, edits);
}

// ---- All of it ----

/** Why something wasn't written, or the error itself if it's another one. */
export function reasonFor(error: unknown, root: string) {
  const why: Reason | undefined =
    error instanceof Broken
      ? "broken"
      : error instanceof Unclear
        ? "unclear"
        : error instanceof Different
          ? "different"
          : error instanceof Locked
            ? "locked"
            : undefined;
  if (!why) throw error;
  return {
    why,
    ...(error instanceof Broken && { file: relative(root, error.file) }),
  };
}

/** An answer, with the files that are different for it. */
export type Answer = SaveAnswer & { files: string[] };

/** Saves what it can, and says what's left. */
export function save(
  root: string,
  request: SaveRequest,
  aliases?: Aliases,
): Answer {
  const project = new Project(realpathSync(root), aliases);
  const plan = new Plan(project);
  const answer: Answer = {
    changes: false,
    wrote: false,
    marks: [],
    files: [],
  };
  const whyOf = (error: unknown) => reasonFor(error, project.root);
  const left: string[] = [];
  for (const mark of request.marks)
    try {
      putMark(project, mark, plan);
      answer.marks.push(mark.key);
    } catch (error) {
      Object.assign(answer, whyOf(error));
      left.push(mark.key);
    }
  try {
    const next = savedChanges(request, left);
    putChanges(project, { ...request, next }, plan);
    answer.changes = true;
    answer.files = plan.carryOut().map((path) => relative(project.root, path));
    answer.wrote = answer.files.length > 0;
  } catch (error) {
    return {
      changes: false,
      wrote: false,
      marks: [],
      files: [],
      ...whyOf(error),
    };
  }
  return answer;
}

// ---- What may be asked ----

const isName = (name: unknown): name is string =>
  typeof name === "string" && /^[\w$-]{1,60}$/.test(name);

/** Where a file is, as an app or the library has it. */
const isFile = (path: unknown) =>
  typeof path === "string" &&
  path.length < 200 &&
  /^(https?:\/\/[\w.:[\]-]+)?(\/[\w-][\w.-]*)+$/.test(path);

/** Only names, numbers, plain words and yes or no, a few levels deep. */
function areValues(value: unknown, depth = 0): boolean {
  if (typeof value === "number") return Number.isFinite(value);
  if (typeof value === "boolean") return true;
  if (typeof value === "string") return /^[\w -]{0,60}$/.test(value);
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  return (
    depth < 4 &&
    Object.entries(value).every(
      ([key, value]) =>
        isName(key) &&
        key !== "__proto__" &&
        // Which file a sound is, where no other sound has it.
        ((key === "real" && isFile(value)) || areValues(value, depth + 1)),
    )
  );
}

const isTagName = (tag: unknown) =>
  typeof tag === "string" && /^[A-Za-z][\w-]{0,80}$/.test(tag);

const isPlace = (place: unknown): place is string =>
  typeof place === "string" && PLACE.test(place) && !place.includes("..");

const isMade = ({
  made,
  code,
  column,
}: {
  made?: unknown;
  code?: unknown;
  column?: unknown;
}) =>
  (made === undefined || typeof made === "number") &&
  (column === undefined || (Number.isInteger(column) && Number(column) > 0)) &&
  (code === undefined || (typeof code === "string" && code.length < 20));

/** The request, if that's all it is. */
export function asked(from: unknown): SaveRequest | undefined {
  const { given, next, marks, hover, preset } = (from ??
    {}) as Partial<SaveRequest>;
  const isObject = (value: unknown) => typeof value === "object" && !!value;
  if (
    !isObject(given) ||
    !isObject(next) ||
    !areValues(given) ||
    !areValues(next) ||
    !Array.isArray(marks) ||
    marks.length > 200 ||
    (preset !== undefined && !isPreset(preset)) ||
    (hover !== undefined && (!isHover(hover?.given) || !isHover(hover.next)))
  )
    return undefined;
  const isRight = marks.every(
    (mark: Partial<Mark> | null) =>
      isName(mark?.key) &&
      (mark.name === undefined
        ? mark.hover !== undefined
        : mark.name === null || isName(mark.name)) &&
      (mark.hover === undefined || /^(on|off|none)$/.test(mark.hover)) &&
      isPlace(mark.place) &&
      isMade(mark) &&
      isTagName(mark.tag) &&
      (mark.within === undefined || typeof mark.within === "string") &&
      (mark.through === undefined ||
        (isPlace(mark.through?.place) &&
          isMade(mark.through) &&
          isTagName(mark.through.tag))) &&
      typeof mark.text === "string" &&
      !!mark.attributes &&
      typeof mark.attributes === "object",
  );
  return isRight
    ? {
        given: given!,
        next: next!,
        marks,
        ...(hover && { hover: { given: hover.given, next: hover.next } }),
        ...(preset && { preset }),
      }
    : undefined;
}
