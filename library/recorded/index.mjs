// The presets that are made of recordings. Each has a folder of its own, with
// the pieces it's played on (`pieces.mjs`) and what's played (`index.mjs`).
import { baroque } from "./baroque/index.mjs";
import { cafe } from "./cafe/index.mjs";
import { carnival } from "./carnival/index.mjs";
import { lounge } from "./lounge/index.mjs";
import { storybook } from "./storybook/index.mjs";
import { teahouse } from "./teahouse/index.mjs";
import { typewriter } from "./typewriter/index.mjs";
import { upright } from "./upright/index.mjs";
import { watchmaker } from "./watchmaker/index.mjs";
import { workshop } from "./workshop/index.mjs";

export const recorded = [
  upright,
  typewriter,
  lounge,
  cafe,
  baroque,
  watchmaker,
  teahouse,
  storybook,
  workshop,
  carnival,
];
