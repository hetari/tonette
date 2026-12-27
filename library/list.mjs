// What the panel lists: the presets that are only files, by what they're made
// of, and which sounds are in every one. The rest of library.json is far more
// than a list needs, and the package brings this along for development.

/** The panel's own presets, which are in there without any files. */
const OWN = "panel";

/** What goes in src/lib/library/library-list.json. */
export const listFrom = ({ kinds, moments, sets }) => ({
  sounds: moments.map(({ id }) => id),
  kinds: kinds
    .filter(({ id }) => id !== OWN)
    .map(({ id, name }) => ({
      name,
      sets: sets
        .filter(({ kind }) => kind === id)
        .map(({ id, name, sounds }) => {
          // How many ways each can sound, where that's more than one.
          const takes = Object.fromEntries(
            Object.entries(sounds).flatMap(([sound, { takes = 1 }]) =>
              takes > 1 ? [[sound, takes]] : [],
            ),
          );
          return { id, name, ...(Object.keys(takes).length && { takes }) };
        }),
    })),
});
