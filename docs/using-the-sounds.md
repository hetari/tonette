# Using the sounds

[Tonette](../README.md) / Using the sounds

For what `<Sounds />` can't do by itself: playing from your code, moving things with a sound, and sounds of your own. [Install it first](getting-started.md#1-install-it).

- [Play a sound](#play-a-sound)
- [Options](#options)
- [Move with the sound](#move-with-the-sound)
- [Change a sound in code](#change-a-sound-in-code)
- [Keep the sounds as they are](#keep-the-sounds-as-they-are)
- [Without React](#without-react)
- [As a sound file](#as-a-sound-file)
- [Good to know](#good-to-know)

In Vue and Nuxt, import all of this from `tonette/vue`, from version 0.1.7.

## Play a sound

```ts
import { play } from "tonette";

play("success");
```

The names are typed, so your editor suggests them. [The sounds](sounds.md) lists all 44.

`play` returns a function that stops the sound early, which suits one that repeats:

```ts
const stop = play("ring");

// When the call is answered:
stop();
play("answer");
```

## Options

```ts
play("tap", { transpose: -5, gain: 0.5 });
```

| Option      | Type      | What it does                                             |
| ----------- | --------- | -------------------------------------------------------- |
| `on`        | `Element` | Moves this element with the sound                        |
| `transpose` | `number`  | Moves the whole sound up or down, in semitones           |
| `gain`      | `number`  | Multiplies the volume: `0.5` is half, `1` is as designed |

Playing a sound a little lower is an easy way to say "off", "closed" or "back". On the site it's `transpose: -5` for most sounds, and `-7` where that keeps it on [the scale](designing-a-sound.md#one-scale-and-one-beat):

```ts
function onToggle(isOn: boolean) {
  play("toggle", isOn ? undefined : { transpose: -5 });
}
```

## Move with the sound

Every sound comes with a movement made from the same settings. A longer fade settles more slowly, a rising note lifts, and each extra note is another beat.

```tsx
<button onClick={(e) => play("tap", { on: e.currentTarget })}>Save</button>
```

The movement is also there without the sound:

| Function                  | What it gives you                                                |
| ------------------------- | ---------------------------------------------------------------- |
| `animate(element, sound)` | Moves the element now, and returns its `Animation`               |
| `motion(sound)`           | The duration and keyframes, for an animation library             |
| `motionCss(name, sound)`  | The same movement as CSS: `@keyframes` and a class with the name |

```ts
import { animate, motionCss, sounds } from "tonette";

const badge = document.querySelector(".badge");
if (badge) animate(badge, sounds.notify);

const css = motionCss("notify", sounds.notify);
```

All of them respect reduced motion except `motion`, which only hands you numbers. If you use it, check `prefers-reduced-motion` yourself.

## Change a sound in code

`sounds` holds the settings of every sound, and `play` takes settings as well as a name:

```ts
import { play, sounds, type Sound } from "tonette";

const softTap: Partial<Sound> = { ...sounds.tap, volume: 0.3, click: 0 };

play(softTap);
```

Anything you leave out uses its default. [Designing a sound](designing-a-sound.md#every-setting) has all the settings, with their ranges and defaults.

## Keep the sounds as they are

`<Sounds />` plays the package's own, and a later version with a new middle number may improve those. What you [saved from the toolbar](toolbar.md#keep-your-changes) keeps its values. To keep a sound exactly as it is, put all of its settings in `sounds`.

## A preset from the library

The [library](https://tonette.maybepratik.com/library) has 42 presets, recorded or made by code, with the same 90 sounds in each. Listen there, or in [the panel's list](toolbar.md#presets), where **Save** does all of this for you. Or run the command of the one you like in your project:

```bash
npx tonette@latest add upright
```

It installs the package if it isn't there, saves the sounds as MP3s where your app keeps its static files, and writes `sound-preset.ts`, which says what each is for. Then it has your app play them:

```tsx
import { preset } from "./sound-preset";

<Sounds preset={preset} />;
```

It knows Next.js, React Router and Vite, and says which files it changed. It puts [the helper](toolbar.md#update-it) in your config too, for **Save** and **Update** in the panel. Where it can't be certain, it leaves your code alone and says which lines to add. Without React, that's `start({ preset })`. In Vue and Nuxt, from version 0.1.7, it's `<Sounds :preset="preset" />`, and the command puts it there if `<Sounds />` is in a `.vue` file already.

| To                                  | Add this                              |
| ----------------------------------- | ------------------------------------- |
| Have only some of the sounds        | `--only click,success`                |
| Have real things too, like a drawer | `--things drawer-open`                |
| Change to another preset            | Nothing: run it with the other's name |
| See all of them                     | `npx tonette@latest list`             |

- **The 44 names still work.** `play("tap")` plays the preset's `click`. The preset has more, such as `paid`, `mention` and `zoom-in`, for `play` and `data-sound`.
- **The panel works as before.** Pitch, length, brightness, room and the rest change a file as they change any other sound, and **Save** puts that in your code.
- **The files are yours.** They're fetched once, by the command or by **Save**. After that your app plays its own copies. They're free for any project.
- **It loads as it's needed.** What plays the files is only in an app that has a preset, and each sound is a file of a few kilobytes.

This needs version 0.1.6 or later.

## Without React

`tonette/vanilla` needs no React and no Vue. In a Svelte app, or any other that Vite builds, add this to the file that starts it, like `src/main.ts`:

```ts
import { start } from "tonette/vanilla";

start();
```

That does what `<Sounds />` does: buttons, switches and menus sound by themselves, and [the panel](toolbar.md) is there on localhost. It takes `changes`, `sounds`, `links`, `typing` and `hover`, and gives you a function that stops it. Add [the helper](toolbar.md#update-it) to your Vite config for **Save** and **Update**.

A page that nothing builds can take it from a CDN:

```html
<script type="module">
  import { start } from "https://unpkg.com/tonette@0.1.6/plain.js";

  start();
</script>
```

Your panel is there on localhost, and nobody else gets it. There's no dev server to save with, so it has **Copy prompt**.

`tonette/vanilla` also has `play`, `isMuted`, `setMuted`, `getVolume`, `setVolume`, [`soundSettings`](toolbar.md#let-people-mute-it), `animate`, `motion`, `motionCss` and `sounds`. For the sounds without the panel, `setSounds` takes your settings and `listen` has controls sound by themselves. Leave `listen` out if you only want `play`.

The panel without React needs version 0.1.5 or later. It works in Vue as well, though [`tonette/vue`](getting-started.md#vue-and-nuxt) fits better there. SvelteKit and Astro haven't been tried yet, and [the README](../README.md#project-status) says what has.

In a React server component, read `sounds` or call `motionCss` from here as well. What comes from `tonette` itself only works in the browser.

## As a sound file

For video, prototypes and native apps, open a sound in the panel on the site and press **WAV**. It has what you changed there.

## Good to know

- **The first sound needs an action.** Browsers block audio until someone clicks, taps or presses a key. Until then, `play` does nothing.
- **It runs in the browser.** Importing the package on a server is fine, but call `play` and `animate` from events or effects.
- **It's small.** The sounds and what plays them add about 12 KB zipped to your app, and the package has no dependencies.

---

Next: [Troubleshooting](troubleshooting.md)
