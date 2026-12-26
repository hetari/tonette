// How to put the sounds in an app, in the words that people, the downloads and
// the MCP link all give. Said once, so that they never say different things.

/**
 * Where things go in each kind of app, and what starts the sounds. `files` is
 * what the browser gets at /sounds, and `code` is the player without its ending.
 */
export const frameworks = {
  next: {
    name: "Next.js",
    files: "public/sounds",
    code: "lib/tonette",
    start: `// components/sounds.tsx, and <Sounds /> at the end of <body> in app/layout.tsx
"use client";

import { useEffect } from "react";
import { startSounds } from "@/lib/tonette";

export function Sounds() {
  useEffect(() => startSounds(), []);
  return null;
}`,
  },
  react: {
    name: "React",
    files: "public/sounds",
    code: "src/lib/tonette",
    start: `// src/main.tsx, before the app is rendered
import { startSounds } from "./lib/tonette";

startSounds();`,
  },
  vue: {
    name: "Vue",
    files: "public/sounds",
    code: "src/lib/tonette",
    start: `// src/main.ts. In Nuxt, inside defineNuxtPlugin in plugins/sounds.client.ts
import { startSounds } from "./lib/tonette";

startSounds();`,
  },
  svelte: {
    name: "SvelteKit",
    files: "static/sounds",
    code: "src/lib/tonette",
    start: `<!-- src/routes/+layout.svelte -->
<script>
  import { onMount } from "svelte";
  import { startSounds } from "$lib/tonette";

  onMount(() => startSounds());
</script>`,
  },
  other: {
    name: "anything else",
    files: "sounds",
    code: "sounds/tonette",
    start: `<!-- At the end of the page's body, with tonette.js in the same folder as the sounds -->
<script type="module">
  import { startSounds } from "/sounds/tonette.js";

  startSounds();
</script>
<!-- A script that calls playSound imports it in the same way, so it needs type="module" too -->`,
  },
};

/** What the player does by itself, by the names of the sounds. */
export const automatic =
  "click toggle-on toggle-off check uncheck select tab open close expand collapse dialog slide".split(
    " ",
  );

/** The first of these that's there. */
const firstOf = (names, wanted) =>
  wanted.split(" ").find((id) => names.includes(id));

/** For a button that does the same whenever it's pressed. */
const ownSound = (id) =>
  `A button that always does the same thing gets that sound in place of the click: \`<button data-sound="${id}">\`. \`data-sound="none"\` keeps an element silent.`;
/** For one that may not, which is easy to get wrong with `data-sound`. */
const unsure = (play) =>
  `So does a button that can fail or do nothing, such as copying, or adding from an empty field: leave its sound out of \`data-sound\`, and have \`${play}\` say what happened. If the answer comes a blink later, as with copying, \`data-sound="none"\` keeps the click from going first. If it takes a moment, the click is right.`;

/**
 * What to do with them once they're there, for whoever writes the code. The
 * examples are from the sounds that they have.
 * @param {string[]} names
 */
export function rules(names) {
  const byCode = names.filter((id) => !automatic.includes(id));
  const good =
    firstOf(names, "success paid complete verified goal answer notify") ??
    byCode[0] ??
    names[0];
  const own =
    firstOf(names, "delete like next send add copy page-turn") ?? good;
  const isAny = names.some((id) => automatic.includes(id));
  return [
    isAny &&
      `\`startSounds()\` has real controls sound by themselves: buttons, switches, checkboxes, tabs, menus, accordions, dialogs and sliders, in plain HTML or with the right \`role\`. The code does nothing for those.`,
    ownSound(own),
    `What only the code knows, it plays: \`playSound("${good}")\`, at the moment it's true. Take the most exact sound there is, so \`paid\` for a payment rather than \`success\`.`,
    unsure("playSound"),
    "Each thing that happens has one sound. What `playSound` plays while a button is being pressed takes the place of the button's own. A result that comes later is a second thing: the button clicks, and then the result sounds.",
    names.length > 24 &&
      'The sounds that nearly every app has are loaded ahead, and the others when they\'re first played. One that comes too late isn\'t heard, so `prepareSounds(["add", "copy"])` loads more of them ahead. With 24 or fewer, all of them are.',
    "Nothing plays as a page loads or scrolls. Links, typing and hover are silent, and only sound for those who ask for it: `startSounds({ links: true, typing: true, hover: true })`.",
    "They're already as loud as they should be next to each other, so leave their volume alone.",
    "People need a way to turn them off: a switch that calls `setMuted(true)` and `setMuted(false)`, in the settings if the app has any, or else somewhere quiet. `isMuted()` says how it is, and the browser remembers it.",
  ].filter(Boolean);
}

/** What they may be used for. */
export const licence =
  "Free for any work, paid or not, under the MIT licence: the sounds and the code.";

/** The command that puts a preset in a web app. */
export const commandFor = (preset) => `npx tonette@latest add ${preset}`;

/** What someone has with the files alone, for those who look for the panel. */
export const onlyFiles = (preset) =>
  "These are only the files, for anything that plays MP3s. In a web app with a package.json, `" +
  commandFor(preset) +
  "` puts the same sounds in with Tonette's panel, a sidebar on localhost that changes any of them.";

/**
 * The same as `rules`, for an app that has them from that command. The package
 * plays them there, so what's called is the package's.
 * @param {string[]} names
 * @param {{ react?: boolean }} [app]
 */
export function packageRules(names, { react = true } = {}) {
  const good =
    firstOf(names, "success paid complete verified goal answer notify") ??
    names[0];
  const own =
    firstOf(names, "delete like next send add copy page-turn") ?? good;
  const bad = firstOf(names, "error declined not-verified refuse");
  const results = [good, bad].filter(Boolean).join(" ");
  return [
    names.some((id) => automatic.includes(id)) &&
      "Buttons, switches, checkboxes, tabs, menus, accordions, dialogs and sliders sound by themselves, in plain HTML or with the right `role`. The code does nothing for those.",
    ownSound(own),
    `What only the code knows, it plays: \`play("${good}")\`, from \`import { play } from "tonette${react ? "" : "/vanilla"}"\`, at the moment it's true. Take the most exact sound there is, so \`paid\` for a payment rather than \`success\`.`,
    unsure("play"),
    `The button that starts it says so with \`data-plays="${results}"\`. That makes no sound: it's how the panel shows those sounds for that button.`,
    "Each thing that happens has one sound. What `play` plays while a button is being pressed takes the place of the button's own. A result that comes later is a second thing: the button clicks, and then the result sounds.",
    `Nothing plays as a page loads or scrolls. Links, typing and hover are silent, and only sound for those who ask for it: ${react ? "`links`, `typing` and `hover` on `<Sounds>`" : "`start({ preset, links: true, typing: true, hover: true })`"}.`,
    "They're already as loud as they should be next to each other, so leave their volume alone.",
    `People need a way to turn them off: ${react ? "`<SoundSettings />` from `tonette` is a switch and a volume slider for the settings page, and `useMuted()` is for a control of your own" : "`soundSettings(element)` from `tonette/vanilla` puts a switch and a volume slider in an element, and `setMuted(true)` is for a control of your own"}. The browser remembers it.`,
  ].filter(Boolean);
}

const TAKES = "const takes = ";

/**
 * The player for these sounds. `takes` is how many there are of each, by name.
 * @param {{ js: string, types: string }} code
 * @param {{ name: string, takes: Record<string, number>, from: string, folder?: string }} what
 */
export function codeFor(code, { name, takes, from, folder = "/sounds" }) {
  const list = Object.entries(takes)
    .map(([id, many]) => `  ${/^\w+$/.test(id) ? id : `"${id}"`}: ${many},`)
    .join("\n");
  return {
    js: `// ${name}, UI sounds from Tonette: ${from}
// startSounds() has ${takes.click ? "buttons, switches, menus and the like sound by themselves" : "every element with a data-sound play that one"}.
// playSound("${takes.success ? "success" : Object.keys(takes)[0]}") plays one for what only your code knows.
// Copyright (c) 2026 Pratik. MIT licence, the sounds too:
// https://github.com/maybepratikk/tonette/blob/main/LICENSE
// This file is yours to change.

/** Where the sounds are on your site. */
const folder = ${JSON.stringify(folder)};
/** Every sound that's there, and how many takes of it. They take turns. */
${TAKES}{
${list}
};

${code.js}`,
    types: code.types.replace(
      "NAMES;",
      `${Object.keys(takes)
        .map((id) => `  | "${id}"`)
        .join("\n")};`,
    ),
  };
}
