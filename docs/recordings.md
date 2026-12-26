# The recordings

Ten of the library's presets, and its drawers, switches and other real things, are made from recordings. The other presets use none: they're [made by code](library-sounds.md).

Every recording is in the public domain, under [CC0](https://creativecommons.org/publicdomain/zero/1.0/). Nobody has to be named, and nothing has to be paid, for any use. We name them all the same: [`library/bank/sources.json`](../library/bank/sources.json), and a `sources.json` next to each recorded preset, say who made each one, what they called it, where it is, and what we cut from it.

| From                                               | What we use                                     | Its licence                                                                             |
| -------------------------------------------------- | ----------------------------------------------- | --------------------------------------------------------------------------------------- |
| [VSCO 2 CE](https://github.com/sgossner/VSCO-2-CE) | Strings, piano, timpani, other orchestra        | CC0                                                                                     |
| [VCSL](https://github.com/sgossner/VCSL)           | Harpsichord, vibraphone, zither, wooden drums   | CC0                                                                                     |
| [FSD50K](https://zenodo.org/records/4060432)       | Doors, tills, clocks, tools, cups, steam, water | Each clip has its own. Only its CC0 ones are used, and `sources.mjs` stops at any other |
| [FoleySet](https://zenodo.org/records/20735877)    | Cloth, paper, switches, keys, zips              | Its clips are CC0. The list that comes with them is CC BY 4.0                           |

FoleySet is by the [Music Informatics Group](https://musicinformatics.gatech.edu/?p=702) at Georgia Tech. FSD50K is by Eduardo Fonseca, Xavier Favory, Jordi Pons, Frederic Font and Xavier Serra, from [Freesound](https://freesound.org), under CC BY 4.0 as a whole.

## Where things are

- `library/recordings/` has the recordings themselves. They're 0.7 GB, so git leaves them out. You only need them to cut something new.
- `library/bank/pieces.mjs` says which seconds of which recording each piece is.
- `library/bank/pieces/` has the pieces: one side, 48 kHz, 16 bits. `about.json` says when each is hit, or when what passes is closest, how loud it is, and which note it is.
- `library/recorded/` has the ten presets made from recordings, a folder each, with their own `pieces.mjs`, `pieces/`, `about.json` and `sources.json`. What they're made of stays apart from the bank, so one can change or go without touching anything else. They can use the bank's pieces too.

## Cutting a new one

1. Find out what its licence is, on its own page. CC0 or nothing: “royalty-free” isn't enough, as those can't be given to others as a library.
2. Add it to `pieces.mjs`, and run `node library/bank/cut.mjs` with its name. For a recorded preset, that's its own `pieces.mjs`, and `--of upright` before the name. It needs `ffmpeg`.
3. Use it in a recipe, by its name: see [the real things](development.md#the-real-things), or [a recorded preset](development.md#a-preset-made-from-recordings).
4. `node library/bank/tidy.mjs` leaves out every piece that no sound plays, and `node library/bank/sources.mjs` writes down where the rest are from. Both do the bank and every recorded preset.

A piece is cut close, and its hiss is taken down but not out, as taking it out is something you'd hear. Pick those that were recorded close by in a dry room. A room can be added later and never taken away.
