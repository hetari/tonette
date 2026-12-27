import type { SoundId } from "./sounds";

// What a set is worked out from besides its settings. An app needs this in
// production as well, so there are no words for people in it: those are in
// about.ts.

interface Traits {
  /** How often it plays, which decides how long and loud it can be. */
  often: "constant" | "frequent" | "rare";
  /** It plays many times a second, so it stays one note whatever the preset. */
  quick?: true;
  /**
   * Its slide says which way something went, so it keeps that unless the
   * preset has one of its own.
   */
  slides?: true;
}

export const traits: Record<SoundId, Traits> = {
  tap: { often: "frequent" },
  toggle: { often: "frequent" },
  select: { often: "frequent" },
  tick: { often: "constant", quick: true },
  type: { often: "constant", quick: true },
  check: { often: "frequent" },
  open: { often: "frequent", slides: true },
  notify: { often: "rare" },
  success: { often: "rare" },
  error: { often: "rare" },
  step: { often: "constant", quick: true },
  like: { often: "frequent", slides: true },
  rate: { often: "rare" },
  delete: { often: "rare", slides: true },
  shutter: { often: "rare" },
  digit: { often: "constant", quick: true },
  unlock: { often: "rare" },
  copy: { often: "frequent" },
  undo: { often: "frequent" },
  lift: { often: "frequent", slides: true },
  drop: { often: "frequent", slides: true },
  swipe: { often: "frequent" },
  add: { often: "rare" },
  expand: { often: "frequent", slides: true },
  dialog: { often: "rare", slides: true },
  failure: { often: "rare" },
  warning: { often: "rare" },
  info: { often: "rare" },
  accept: { often: "rare" },
  achievement: { often: "rare" },
  progress: { often: "constant", quick: true },
  complete: { often: "rare" },
  count: { often: "frequent", quick: true },
  alarm: { often: "rare" },
  refresh: { often: "rare", slides: true },
  record: { often: "rare" },
  stop: { often: "rare" },
  send: { often: "frequent", slides: true },
  receive: { often: "rare" },
  ring: { often: "rare" },
  answer: { often: "rare", slides: true },
  hangup: { often: "rare" },
  connect: { often: "rare" },
  disconnect: { often: "rare" },
};
