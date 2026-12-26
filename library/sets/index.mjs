import { bamboo } from "./bamboo.mjs";
import { bronze } from "./bronze.mjs";
import { camera } from "./camera.mjs";
import { cassette } from "./cassette.mjs";
import { denim } from "./denim.mjs";
import { ember } from "./ember.mjs";
import { frost } from "./frost.mjs";
import { grove } from "./grove.mjs";
import { halo } from "./halo.mjs";
import { kalimba } from "./kalimba.mjs";
import { latch } from "./latch.mjs";
import { marimba } from "./marimba.mjs";
import { musicBox } from "./music-box.mjs";
import { nylon } from "./nylon.mjs";
import { paper } from "./paper.mjs";
import { pebble } from "./pebble.mjs";
import { porcelain } from "./porcelain.mjs";
import { quest } from "./quest.mjs";
import { reel } from "./reel.mjs";
import { tabla } from "./tabla.mjs";
import { vault } from "./vault.mjs";
import { water } from "./water.mjs";
import { wren } from "./wren.mjs";
import { presets } from "../presets.mjs";
import { recorded } from "../recorded/index.mjs";

/** In the order they're shown. Their ids and those of the sounds never change. */
export const sets = [
  halo,
  marimba,
  kalimba,
  musicBox,
  nylon,
  tabla,
  bronze,
  camera,
  paper,
  porcelain,
  latch,
  denim,
  water,
  wren,
  grove,
  frost,
  ember,
  pebble,
  bamboo,
  vault,
  cassette,
  reel,
  quest,
  ...recorded,
  ...presets,
];
