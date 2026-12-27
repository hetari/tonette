// `pnpm build:package`: makes the npm package in `dist`, from the same engine,
// sounds, sliders and undo as the site. `index.js` is for React, `vue.js` for
// Vue, `vanilla.js` works without either, and `panel.js` is only ever loaded in
// development.
import {
  copyFileSync,
  mkdirSync,
  readFileSync,
  rmSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { createRequire } from "node:module";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { build, transform } from "esbuild";
import ts from "typescript";
import { check, saying } from "./pinned.mjs";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const out = join(root, "dist");
const read = (file) => readFileSync(join(root, file), "utf8");

// Tailwind's compiler comes with the plugin the site uses.
const require = createRequire(import.meta.url);
const tailwind = createRequire(require.resolve("@tailwindcss/postcss"));
const { compile, optimize } = await import(
  tailwind.resolve("@tailwindcss/node")
);
const { Scanner } = await import(tailwind.resolve("@tailwindcss/oxide"));

const postcss = tailwind("postcss");

const { packageName, packageVersion, homeUrl } = await (async () => {
  const js = ts.transpileModule(read("src/lib/site/site.ts"), {
    compilerOptions: { module: ts.ModuleKind.ESNext },
  }).outputText;
  return import(`data:text/javascript,${encodeURIComponent(js)}`);
})();

// The same few words in an app's code have to give the same sounds for good, or
// an update would change them.
const { ids, differences, added } = await check(root);
if (differences.length) throw new Error(saying(differences));

// What people read about it has to be about this version.
for (const id of ids)
  if (!read("package/README.md").includes(`\`${id}\``))
    throw new Error(`package/README.md doesn't mention the sound "${id}".`);
if (!read("CHANGELOG.md").includes(`## ${packageVersion}`))
  throw new Error(`CHANGELOG.md has nothing about ${packageVersion}.`);

/**
 * An app with React lends the panel its own, and any other gets one that comes
 * along, so what the panel imports from it is read from there (package/react.ts).
 */
const REACT = {
  react: "react",
  "react/jsx-runtime": "jsx",
  "react-dom": "dom",
  "react-dom/client": "client",
};
const lentReact = {
  name: "lent-react",
  setup(build) {
    const filter = /^react(-dom)?(\/(jsx-runtime|client))?$/;
    build.onResolve({ filter }, ({ path, importer }) => {
      if (/[\\/](package[\\/]own-react\.ts$|node_modules[\\/])/.test(importer))
        return undefined;
      return /[\\/]package[\\/](index\.tsx|app-react\.ts)$/.test(importer)
        ? { path, external: true }
        : { path, namespace: "lent" };
    });
    build.onLoad({ filter: /.*/, namespace: "lent" }, ({ path }) => ({
      resolveDir: root,
      contents: `import { held } from "./package/react.ts";\n${Object.keys(
        require(path),
      )
        .filter((name) => !name.startsWith("__"))
        .map((name) => `export const ${name} = held.${REACT[path]}.${name};`)
        .join("\n")}`,
    }));
    // The one that comes along is the short one, whatever the app is built for.
    build.onLoad(
      { filter: /node_modules[\\/](react|react-dom|scheduler)[\\/].*\.js$/ },
      ({ path }) => ({
        contents: readFileSync(path, "utf8").replaceAll(
          "process.env.NODE_ENV",
          '"production"',
        ),
      }),
    );
  },
};

const result = await build({
  absWorkingDir: root,
  entryPoints: [
    "package/index.tsx",
    "package/vue.ts",
    "package/vanilla.ts",
    "package/plain.ts",
    "package/own-react.ts",
    "toolbar/panel.tsx",
  ],
  outdir: out,
  entryNames: "[name]",
  bundle: true,
  splitting: true,
  write: false,
  metafile: true,
  format: "esm",
  target: "es2022",
  jsx: "automatic",
  chunkNames: "shared-[hash]",
  plugins: [lentReact],
  // The app's own.
  external: ["vue"],
  // Left for the app's own build to fill in. That's what drops the panel.
  define: { "process.env.NODE_ENV": "process.env.NODE_ENV" },
  alias: { "@/components/icons": "./toolbar/icons.tsx" },
  legalComments: "none",
});

// Lint keeps these out of runtime/, toolbar/ and package/, but not out of what they use
// from src/.
for (const file of Object.keys(result.metafile.inputs))
  if (/^src\/lib\/site\/track\.ts$|node_modules\/three\//.test(file))
    throw new Error(`${file} is only for the site, and got into the package.`);

// The panel and its words are only for development, so what an app loads in
// production can't have any of them. Its own chunks do, and it's asked for by name.
const { outputs } = result.metafile;
const loaded = ["index.js", "vue.js", "vanilla.js", "plain.js"].map(
  (name) => `dist/${name}`,
);
for (const path of loaded) {
  const { imports, inputs } = outputs[path];
  for (const file of Object.keys(inputs))
    if (/^toolbar\/|^src\/lib\/sound\/about\.ts$/.test(file))
      throw new Error(`${file} is for the panel, and got into ${path}.`);
  for (const next of imports)
    if (
      !next.external &&
      !loaded.includes(next.path) &&
      !/\/(panel|own-react)\.js$/.test(next.path)
    )
      loaded.push(next.path);
}

/** Only the classes used by what went into the panel. */
async function styles() {
  const files = Object.keys(result.metafile.inputs).filter((file) =>
    /^(src|package|runtime|toolbar)\/.*\.tsx?$/.test(file),
  );
  const scanner = new Scanner({});
  const classes = scanner.scanFiles(
    files.map((file) => ({
      content: read(file),
      extension: file.split(".").pop(),
    })),
  );
  const compiler = await compile(read("src/app/globals.css"), {
    base: join(root, "src/app"),
    onDependency() {},
  });
  const modules = result.outputFiles.find(({ path }) => path.endsWith(".css"));
  let css = compiler.build(classes);
  // @property does nothing in a shadow root. Tailwind has a fallback for
  // browsers without it, which is what's needed here.
  css = css
    .replace(/@supports \(\(-webkit-hyphens[^{]*\{/, "@media all {")
    .replace(/@property [^{]+\{[^}]*\}/g, "");
  css = `${css}\n${modules.text}\n:host { --font-allo: ui-sans-serif; --font-geist-mono: ui-monospace; }`;
  const sheet = postcss.parse(optimize(css).code);
  sheet.walkRules((rule) => {
    rule.selector = rule.selector.replaceAll(":root", ":host");
  });
  // A rem is as big as the app says, and this has a size of its own.
  sheet.walkDecls((declaration) => {
    declaration.value = declaration.value.replace(
      /(\d*\.?\d+)rem\b/g,
      (_, size) => `${Number(size) * 16}px`,
    );
  });
  return optimize(sheet.toString(), { minify: true }).code;
}

const declarationsOf = (file) =>
  ts.transpileDeclaration(read(file), { compilerOptions: {} }).outputText;

/** How an app says what's different, which the panel's words are for. */
const [, changeTypes] = declarationsOf("src/lib/studio/changes.ts")
  .replaceAll("SoundId", "SoundName")
  .match(/(export type PresetName[^]*?)\/\*\* What an app gives/);

const vanillaTypes = `${declarationsOf("src/lib/sound/engine.ts")
  .match(/export interface (Sound|PlayOptions) \{[^]*?\n\}/g)
  .join("\n\n")
  .replace("export interface PlayOptions", "interface EngineOptions")}

export type SoundName =
  | ${ids.map((id) => `"${id}"`).join("\n  | ")};

/** The sounds that differ, and any under a name of your own. */
export type SoundSet = { [K in SoundName]?: Partial<Sound> } & {
  [name: string]: Partial<Sound> | undefined;
};

export interface PlayOptions extends EngineOptions {
  /** An element to move with the sound. */
  on?: Element | null;
}

export interface Options {
  /** Plain links sound like buttons. Off unless asked for. */
  links?: boolean;
  /** Typing in a field sounds. Off unless asked for. */
  typing?: boolean;
  /**
   * Pointing at a button, a link, a tab or a menu item sounds, very quietly.
   * Off unless asked for. A sound of your own called \`hover\` replaces it.
   * \`{ tap: false }\` turns it on, but not for what plays Tap. One element has
   * \`data-hover-sound="off"\`, or "on".
   */
  hover?: boolean | { [sound: string]: boolean };
}

/** The package's own sounds, by name. */
export declare const sounds: Record<SoundName, Sound>;
/** Plays a sound, for what can't be seen from outside, like a finished save. */
export declare function play(
  sound: SoundName | (string & {}) | Partial<Sound>,
  options?: PlayOptions,
): () => void;
/**
 * Plays these from now on, and the package's own for what they leave out.
 * With React, give them to \`<Sounds />\` instead.
 */
export declare function setSounds(sounds?: SoundSet): void;
/**
 * Has buttons, switches, menus and the like sound by themselves, and gives a
 * function that stops it. With React, \`<Sounds />\` does this.
 */
export declare function listen(options?: Options): () => void;
export interface StartOptions extends Options {
  /** The files that \`tonette add\` put in your app, in place of its sounds. */
  preset?: FilePreset;
  /** The sounds that differ, and any under a name of your own. */
  sounds?: SoundSet;
  /**
   * What's different about the sounds, on top of \`sounds\`. The panel says it
   * in the same words, and saves it here.
   */
  changes?: Changes;
}

/**
 * Has the app sound by itself, with a panel in development, and gives a
 * function that stops it. With React, \`<Sounds />\` does this.
 */
export declare function start(options?: StartOptions): () => void;
/** Mutes the app in this browser until it's turned back on. */
export declare function setMuted(muted: boolean): void;
/** Whether this browser is muted. */
export declare function isMuted(): boolean;
/** Turns the app down in this browser. 1 is as loud as it was made, 0 silent. */
export declare function setVolume(volume: number): void;
/** How loud this browser wants the app, from 0 to 1. */
export declare function getVolume(): number;

export interface SettingsLabels {
  /** For the switch. "Sounds" unless you say so. */
  sounds?: string;
  /** For the slider. "Volume" unless you say so. */
  volume?: string;
}
/**
 * Puts a switch and a volume slider for your app's sounds in an element, for
 * the people who use it. Gives a function that takes them away. With React,
 * \`<SoundSettings />\` does this.
 */
export declare function soundSettings(
  into: Element,
  options?: { labels?: SettingsLabels },
): () => void;

${declarationsOf("src/lib/sound/motion.ts")
  .replace(/^import .*\n/m, "")
  .trim()}

${changeTypes.trim()}
`;

/** What both `tonette` and `tonette/vue` have from the rest. */
const shared = `export {
  animate,
  motion,
  motionCss,
  play,
  setMuted,
  setVolume,
  sounds,
} from "./vanilla.js";
export type {
  Changes,
  FilePreset,
  Motion,
  PlayOptions,
  PresetName,
  SettingsLabels,
  Sound,
  SoundChange,
  SoundName,
  SoundSet,
  WholeChange,
} from "./vanilla.js";

export interface SoundsProps extends Options {
  /** The files that \`tonette add\` put in your app, in place of its sounds. */
  preset?: FilePreset;
  /**
   * The sounds that differ, and any under a name of your own. An element with
   * data-sound="name" plays that one instead of its usual sound, and with
   * data-sound="none" it's silent.
   */
  sounds?: SoundSet;
  /**
   * What's different about the sounds, on top of \`sounds\`. The panel's
   * "Copy prompt" says it in the same words.
   */
  changes?: Changes;
}`;

const types = `import type { ReactNode } from "react";
import type {
  Changes,
  FilePreset,
  Options,
  SettingsLabels,
  SoundSet,
  setMuted,
  setVolume,
} from "./vanilla.js";

${shared}

/** Put it in the layout once. The app then sounds, with a panel in development. */
export declare function Sounds(props: SoundsProps): ReactNode;
/** Whether the app is muted in this browser, and a function to change it. */
export declare function useMuted(): readonly [boolean, typeof setMuted];
/** How loud this browser wants the app, from 0 to 1, and a function to change it. */
export declare function useVolume(): readonly [number, typeof setVolume];

export interface SoundSettingsProps {
  /** What it says, in another language or other words. */
  labels?: SettingsLabels;
  className?: string;
}
/**
 * A switch and a volume slider for your app's settings page, for the people who
 * use it. It has your app's font and colour, and \`--tonette-accent\` gives it
 * another. What they choose stays in their browser.
 */
export declare function SoundSettings(props: SoundSettingsProps): ReactNode;
`;

const vueTypes = `import type { DefineComponent, WritableComputedRef } from "vue";
import type {
  Changes,
  FilePreset,
  Options,
  SettingsLabels,
  SoundSet,
} from "./vanilla.js";

${shared}

/** Put it in App.vue once. The app then sounds, with a panel in development. */
export declare const Sounds: DefineComponent<SoundsProps>;
/** Whether the app is muted in this browser. Set it to change that. */
export declare function useMuted(): WritableComputedRef<boolean>;
/** How loud this browser wants the app, from 0 to 1. Set it to change that. */
export declare function useVolume(): WritableComputedRef<number>;

export interface SoundSettingsProps {
  /** What it says, in another language or other words. */
  labels?: SettingsLabels;
}
/**
 * A switch and a volume slider for your app's settings page, for the people who
 * use it. It has your app's font and colour, and \`--tonette-accent\` gives it
 * another. What they choose stays in their browser.
 */
export declare const SoundSettings: DefineComponent<SoundSettingsProps>;
`;

/** The licences of what's built into the panel, which ask to come along. */
function notices() {
  const names = new Map([
    ["tailwindcss", join(root, "node_modules/tailwindcss")],
  ]);
  const files = [result, saver].flatMap(({ metafile }) =>
    Object.keys(metafile.inputs),
  );
  for (const file of files) {
    const [folder, name] =
      file.match(/.*node_modules\/((?:@[^/]+\/)?[^/]+)/) ?? [];
    if (name) names.set(name, join(root, folder));
  }
  const texts = [...names].sort().map(([name, folder]) => {
    const file = ["LICENSE", "LICENSE.md", "license"].find((file) =>
      statSync(join(folder, file), { throwIfNoEntry: false }),
    );
    if (!file) throw new Error(`${name} has no licence to bring along.`);
    return `${name}\n\n${readFileSync(join(folder, file), "utf8").trim()}\n`;
  });
  return `The panel and the helper, which only run in development, have parts of these in them.\n\n${texts.join(`\n${"-".repeat(72)}\n\n`)}`;
}

// What runs in the app's dev server, so none of it is in the browser.
// Each asks for the next one only once it's needed.
const [helper, saver] = await Promise.all(
  [
    {
      next: "helper/next.ts",
      vite: "helper/vite.ts",
      nuxt: "helper/nuxt.ts",
      helper: "helper/answer.ts",
    },
    { save: "helper/bring.ts", cli: "helper/cli.ts" },
  ].map((entryPoints) =>
    build({
      absWorkingDir: root,
      entryPoints,
      outdir: out,
      bundle: true,
      write: false,
      metafile: true,
      // They have all of a parser in them, which is there once.
      minify: "save" in entryPoints,
      splitting: "save" in entryPoints,
      chunkNames: "parser-[hash]",
      format: "esm",
      platform: "node",
      target: "node20",
      legalComments: "none",
    }),
  ),
);

rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });
const css = await styles();
for (const { path, text } of result.outputFiles) {
  if (path.endsWith(".css")) continue;
  // What's bundled loses the marks that say it runs in the browser.
  let code = text
    .replace(/^\s*"use client";\n/gm, "")
    .replace(/\bPANEL_CSS\b/, () => JSON.stringify(css));
  // Nobody reads React in there.
  if (path.endsWith("own-react.js"))
    ({ code } = await transform(code, { minify: true, target: "es2022" }));
  writeFileSync(
    path,
    path.endsWith("index.js") ? `"use client";\n${code}` : code,
  );
}
for (const { path, text } of [...helper.outputFiles, ...saver.outputFiles])
  writeFileSync(path, text);
writeFileSync(join(out, "index.d.ts"), types);
writeFileSync(join(out, "vue.d.ts"), vueTypes);
writeFileSync(
  join(out, "next.d.ts"),
  `/** Goes around the Next.js config, so that Save and Update work in the panel. */
export declare function withTonette<T>(config: T): T;
`,
);
writeFileSync(
  join(out, "vite.d.ts"),
  `/** For \`plugins\` in the Vite config, so that Save and Update work in the panel. */
export declare function tonette(): { name: string };
`,
);
writeFileSync(
  join(out, "nuxt.d.ts"),
  `/** For \`modules\` in the Nuxt config, so that Save and Update work in the panel. */
export default function tonette(options: unknown, nuxt: any): void;
`,
);
writeFileSync(join(out, "vanilla.d.ts"), vanillaTypes);
writeFileSync(
  join(out, "plain.d.ts"),
  `/** The same for a page without a bundler: the panel is there on localhost. */
export * from "./vanilla.js";
`,
);
writeFileSync(join(out, "THIRD-PARTY-LICENSES.txt"), notices());
copyFileSync(join(root, "package/README.md"), join(out, "README.md"));
for (const file of ["LICENSE", "CHANGELOG.md"])
  copyFileSync(join(root, file), join(out, file));

const github = "https://github.com/maybepratikk/tonette";
writeFileSync(
  join(out, "package.json"),
  `${JSON.stringify(
    {
      name: packageName,
      version: packageVersion,
      description: `Interface sounds for the web, made by code. ${ids.length} sounds, no audio files, and a panel on localhost to tune them in your own app.`,
      keywords: [
        "sound",
        "sounds",
        "ui",
        "ui-sounds",
        "sound-effects",
        "audio",
        "web-audio",
        "web-audio-api",
        "synthesizer",
        "react",
        "nextjs",
        "vue",
        "nuxt",
        "typescript",
        "micro-interactions",
        "design-engineering",
        "zero-dependencies",
      ],
      license: "MIT",
      author: "Pratik (https://github.com/maybepratikk)",
      homepage: homeUrl,
      repository: { type: "git", url: `git+${github}.git` },
      bugs: `${github}/issues`,
      type: "module",
      bin: { tonette: "cli.js" },
      sideEffects: false,
      main: "./index.js",
      types: "./index.d.ts",
      exports: {
        ".": { types: "./index.d.ts", default: "./index.js" },
        "./vue": { types: "./vue.d.ts", default: "./vue.js" },
        "./vanilla": { types: "./vanilla.d.ts", default: "./vanilla.js" },
        "./plain": { types: "./plain.d.ts", default: "./plain.js" },
        "./next": { types: "./next.d.ts", default: "./next.js" },
        "./vite": { types: "./vite.d.ts", default: "./vite.js" },
        "./nuxt": { types: "./nuxt.d.ts", default: "./nuxt.js" },
        "./package.json": "./package.json",
      },
      files: ["*.js", "*.d.ts", "CHANGELOG.md", "THIRD-PARTY-LICENSES.txt"],
      peerDependencies: { react: ">=18", "react-dom": ">=18", vue: "*" },
      // Each app has one of them, and `tonette/vanilla` has no use for any.
      peerDependenciesMeta: {
        react: { optional: true },
        "react-dom": { optional: true },
        vue: { optional: true },
      },
    },
    null,
    2,
  )}\n`,
);

console.log(`${packageName} ${packageVersion} is ready in:\n${out}`);
if (added.length)
  console.log(
    `Not pinned yet: ${added.join(", ")}. When you publish it, run \`node package/pin.mjs\` first.`,
  );
