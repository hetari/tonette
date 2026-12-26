// What a list of pieces is written with: which recording each is from, and from
// which second to which. All of the recordings are in the public domain (CC0),
// and `sources.json` says who made each. Add none that isn't.

export function pieceList() {
  /** What's cut, by its name: `cup-1`, `cup-2` and so on. */
  const pieces = {};
  const counts = {};

  /** Adds spans of one recording under a name: `[from, to]` in seconds. */
  function add(name, source, spans, how = {}) {
    for (const at of spans) {
      counts[name] = (counts[name] ?? 0) + 1;
      pieces[`${name}-${counts[name]}`] = { source, at, ...how };
    }
  }

  /** The start of one whole recording after another. */
  const whole = (name, where, ids, how) =>
    ids
      .split(" ")
      .forEach((id) => add(name, `${where}:${id}`, [how?.at ?? [0, 12]], how));

  /**
   * The notes of an instrument: `{ C4: "path" }`. `octave` is how many its maker
   * counts from somewhere else, and `at` is how much of each is kept.
   */
  const notes = (name, where, paths, { at = [0, 2.4], ...how } = {}) =>
    Object.entries(paths).forEach(([tone, path]) =>
      add(name, `${where}:${path}`, [at], { octave: 0, ...how, tone }),
    );

  /** Single strikes: each starts just before it's struck, and lasts `long`. */
  const strikes = (name, source, ats, long = 0.25, how) =>
    add(
      name,
      source,
      ats.map((at) => [Math.max(0, at - 0.007), at - 0.007 + long]),
      { fade: [1, Math.min(60, long * 300)], ...how },
    );

  return { pieces, add, whole, notes, strikes };
}

/** What goes on for a while and has no strike in it: its start is its moment. */
export const flows = { tight: true, hit: 5, fade: [4, 60] };
