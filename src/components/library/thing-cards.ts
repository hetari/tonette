import type { Card } from "./cards";
import {
  Drawer,
  LightSwitch,
  Safe,
  WaitingRoom,
  ZipUp,
} from "./demos/things/locks";
import {
  Departures,
  FilmCamera,
  KitchenTimer,
  Knob,
  Radio,
  RotaryPhone,
  Till,
} from "./demos/things/machines";
import { Approval, Notebook, Pencil, Typewriter } from "./demos/things/paper";
import {
  Blocks,
  Bubbles,
  CoinToss,
  Deck,
  FrontDesk,
  Launch,
  Rating,
  Water,
} from "./demos/things/table";

// Everyday controls that sound like the real thing. The thing is only heard and
// never drawn: they look like all the others. Their sounds are in
// library/things/sounds.mjs, and don't follow the preset.

export const thingCards: Card[] = [
  {
    title: "Typewriter",
    sounds: ["type-key", "type-space", "type-bell", "type-return"],
    Demo: Typewriter,
  },
  {
    title: "Notebook",
    sounds: ["page-turn", "page-back", "page-tear"],
    Demo: Notebook,
  },
  {
    title: "Safe",
    sounds: ["safe-open", "safe-tick", "safe-stuck"],
    Demo: Safe,
  },
  {
    title: "Light switch",
    sounds: ["light-on", "light-off"],
    Demo: LightSwitch,
  },
  { title: "Approval", sounds: ["stamp", "stamp-ink"], Demo: Approval },
  { title: "Volume knob", sounds: ["knob-tick", "knob-end"], Demo: Knob },
  { title: "Drawer", sounds: ["drawer-open", "drawer-close"], Demo: Drawer },
  {
    title: "Deck of cards",
    sounds: ["card-deal", "card-flip", "card-shuffle"],
    Demo: Deck,
  },
  {
    title: "Waiting room",
    sounds: ["door-knock", "door-open", "door-close"],
    Demo: WaitingRoom,
  },
  {
    title: "Pencil",
    sounds: ["pencil-line", "pencil-tick"],
    Demo: Pencil,
  },
  { title: "Departures", sounds: ["flap-run"], Demo: Departures },
  {
    title: "Film camera",
    sounds: ["film-shutter", "film-wind"],
    Demo: FilmCamera,
  },
  { title: "Till", sounds: ["till-open", "till-key"], Demo: Till },
  { title: "Rating", sounds: ["star"], Demo: Rating },
  {
    title: "Kitchen timer",
    sounds: ["timer-ring", "timer-wind", "timer-tick"],
    Demo: KitchenTimer,
  },
  { title: "Bubbles", sounds: ["bubble-pop", "bubble-more"], Demo: Bubbles },
  {
    title: "Building blocks",
    sounds: ["block-place", "block-lift", "block-fall"],
    Demo: Blocks,
  },
  { title: "Zip file", sounds: ["zip-up", "zip-down"], Demo: ZipUp },
  {
    title: "Rotary phone",
    sounds: ["phone-dial", "phone-lift", "phone-down"],
    Demo: RotaryPhone,
  },
  {
    title: "Glass of water",
    sounds: ["water-drop", "water-full"],
    Demo: Water,
  },
  { title: "Coin toss", sounds: ["coin-toss", "coin-land"], Demo: CoinToss },
  {
    title: "Radio",
    sounds: ["radio-on", "radio-tune", "radio-off"],
    Demo: Radio,
  },
  { title: "Launch", sounds: ["cork-pop", "cork-twist"], Demo: Launch },
  { title: "Front desk", sounds: ["desk-bell"], Demo: FrontDesk },
];
