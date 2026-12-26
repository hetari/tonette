import { realpathSync } from "node:fs";
import { movedTo, withoutPreset, type SaveRequest } from "@/lib/saving";
import { bring } from "./add";
import { libraryUrl, Stop } from "./library";
import { reasonFor, save as put, type Answer } from "./save";

export { asked } from "./save";

/**
 * Saves what someone made in the panel. With a preset of the library that the
 * app doesn't have, that goes first, as the rest is about its sounds: its files
 * beside the app's own, and the line that plays them.
 */
export async function save(
  root: string,
  { preset: id, ...request }: SaveRequest,
): Promise<Answer> {
  if (!id) return put(root, request);
  let came: Awaited<ReturnType<typeof bring>>;
  try {
    came = await bring(root, id);
  } catch (error) {
    const why =
      error instanceof Stop
        ? ({ why: "away" } as const)
        : reasonFor(error, realpathSync(root));
    return { changes: false, wrote: false, marks: [], files: [], ...why };
  }
  const { preset, files } = came;
  const answer = put(root, {
    ...request,
    given: withoutPreset(request.given),
    next: movedTo(request.next, `${libraryUrl}/${id}`, preset.folder),
  });
  return {
    ...answer,
    wrote: true,
    preset,
    files: [...new Set([...files, ...answer.files])],
  };
}
