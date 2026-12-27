import type { Changes, FilePreset } from "@/lib/studio/changes";
import { listen, type Options } from "../runtime/listen";
import type { mount as Mount } from "../toolbar/panel";
import type { SoundSet } from "../runtime/sounds";
import { give } from "./give";

export interface StartOptions extends Options {
  /** A preset of the library, as `npx tonette add` puts it in the app. */
  preset?: FilePreset;
  /** The sounds that differ, and any under a name of your own. */
  sounds?: SoundSet;
  /** What's changed about the sounds, as the panel says it. */
  changes?: Changes;
}

let stop: (() => void) | undefined;

/**
 * What `<Sounds />` does, for an app without React. `panel` gets the panel,
 * and is left out where nobody works on the app.
 */
export function begin(
  { preset, sounds, changes, links, typing, hover }: StartOptions,
  panel?: () => Promise<{ mount: typeof Mount }>,
) {
  // An app can be drawn on a server first.
  if (typeof window === "undefined") return () => {};
  // Its code can run again when someone changes it.
  stop?.();
  let gone = false;
  let remove: (() => void) | undefined;
  const deaf = listen({ links, typing, hover });
  const given = give({ preset, sounds, changes });
  void panel?.().then(({ mount }) => {
    if (!gone)
      remove = mount({ preset, sounds, changes, hover }, { links, typing });
  });
  const mine = () => {
    if (gone) return;
    gone = true;
    deaf();
    given?.();
    remove?.();
    if (stop === mine) stop = undefined;
  };
  return (stop = mine);
}
