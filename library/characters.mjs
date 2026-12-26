// What each preset feels like and which apps it goes with, for agents to choose
// by and for the search on the page. The most fitting comes first, as that
// counts most. They're judgements, so change them when an ear says otherwise.

/** Words for how something sounds, few enough that each says something. */
export const feels = {
  calm: "unhurried, with nothing sudden in it",
  quiet: "small, and easy to forget about",
  warm: "soft and close, without sharp highs",
  clean: "simple, one thing at a time",
  precise: "short, exact and even",
  tactile: "like touching something",
  natural: "like something that isn't a machine",
  bright: "high and clear",
  deep: "low, with some weight",
  bold: "heavy, and hard to miss",
  lively: "quick, with rhythm",
  playful: "made to raise a smile",
  elegant: "fine, and a little formal",
  modern: "of now, and a little ahead",
  retro: "of another time",
  musical: "plays notes and small melodies",
  cinematic: "wide, like in a film",
};

export const apps = {
  ai: "assistants and AI products",
  finance: "banking, payments, accounts and crypto",
  work: "dashboards, admin, planning and business software",
  editor: "tools to design, write code or build with",
  writing: "notes, documents, journals and newsletters",
  reading: "books, articles, news and stories",
  chat: "messages, communities and social apps",
  shop: "stores, bookings and marketplaces",
  food: "restaurants, recipes and orders",
  travel: "trips, stays, maps and transport",
  health: "medicine, fitness records and care",
  wellbeing: "meditation, sleep, habits and rest",
  learning: "courses, languages and practice",
  kids: "children and families",
  games: "games, streaks and rewards",
  music: "players, instruments and events",
  media: "photos, video, podcasts and recording",
  home: "smart homes and devices",
  security: "passwords, locks and access",
  portfolio: "personal sites and studios",
  culture: "museums, galleries and collections",
  sport: "training, scores and dance",
  nature: "weather, gardens and the outdoors",
  reminders: "calendars, timers and tasks",
  video: "launch videos and product films",
};

const about = {
  halo: ["modern clean bright calm", "ai finance work editor"],
  marimba: ["warm playful musical natural", "learning health kids chat"],
  kalimba: ["warm calm musical natural", "wellbeing learning kids reminders"],
  "music-box": ["playful musical quiet retro", "kids shop portfolio"],
  nylon: ["warm musical natural calm", "music portfolio food"],
  tabla: ["lively natural deep musical", "music sport games"],
  bronze: ["deep calm elegant musical", "wellbeing culture reminders"],
  camera: ["precise clean tactile", "media work editor"],
  paper: ["quiet natural tactile warm", "writing reading work"],
  porcelain: ["elegant clean bright quiet", "shop food travel"],
  latch: ["tactile bold precise", "security finance home work"],
  denim: ["tactile warm natural", "shop travel portfolio"],
  water: ["playful natural calm bright", "wellbeing nature music kids"],
  wren: ["natural playful bright lively", "nature kids learning"],
  grove: ["natural quiet tactile", "writing reading nature"],
  frost: ["bright clean natural calm", "nature travel work"],
  ember: ["warm natural deep quiet", "reading home food"],
  pebble: ["calm natural quiet tactile", "writing travel nature work"],
  bamboo: ["natural calm tactile", "wellbeing travel food"],
  vault: ["deep bold precise tactile", "finance security"],
  cassette: ["retro warm tactile", "music media portfolio"],
  reel: ["cinematic bold modern deep", "video games media"],
  quest: ["playful lively musical bold", "games learning"],
  upright: [
    "warm quiet calm musical elegant",
    "writing wellbeing reading portfolio",
  ],
  typewriter: ["retro tactile precise lively", "writing editor portfolio"],
  lounge: ["warm elegant musical calm retro", "music food travel"],
  cafe: ["lively bright natural playful", "food shop"],
  baroque: ["elegant musical lively bright", "culture reading shop"],
  watchmaker: ["precise quiet elegant tactile", "reminders finance shop work"],
  teahouse: ["calm natural elegant musical", "wellbeing food travel"],
  storybook: ["playful musical warm", "kids learning reading games"],
  workshop: ["bold tactile lively", "home work editor shop"],
  carnival: ["lively bold playful", "sport music travel games"],
  wood: ["clean precise natural quiet", "editor work"],
  glass: ["clean bright elegant", "finance health shop"],
  bubble: ["playful bright lively", "chat kids"],
  soft: ["quiet calm warm deep", "reading wellbeing health"],
  bell: ["bright musical clean", "reminders learning"],
  arcade: ["retro playful lively musical", "games learning"],
  switch: ["precise clean tactile", "work editor home"],
  air: ["quiet modern calm clean", "media travel nature ai"],
  keys: ["tactile precise retro", "writing editor chat"],
};

/** `{ feels: ["calm", …], fits: ["ai", …] }` for each set, by its id. */
export const characters = Object.fromEntries(
  Object.entries(about).map(([id, [how, where]]) => {
    const one = { feels: how.split(" "), fits: where.split(" ") };
    for (const word of one.feels)
      if (!feels[word]) throw new Error(`${id}: no such feel, ${word}`);
    for (const app of one.fits)
      if (!apps[app]) throw new Error(`${id}: no such app, ${app}`);
    return [id, one];
  }),
);
