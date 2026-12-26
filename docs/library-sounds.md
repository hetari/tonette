# How the library's sounds are made

Most presets at [/library](https://tonette.maybepratik.com/library) are made by code, without a recording or a sample. Ten presets and the real things are [made from recordings](recordings.md), which is another matter. For the others, a few small models of how things sound do it all, in [`library/studio.mjs`](../library/studio.mjs). A preset only says what happens: what touches what, how hard, how long, and where.

This page says what each model does and where it comes from. "Measured" was measured by someone else, in the paper that's linked. "Ours" is a choice, made because nobody seems to have measured it, or because a small sound in an app needs something else than the real thing.

## Things that are hit

`strike` is most of the library: wood, glass, steel, stone, strings, bars, bells and skins.

- **The push.** Two hard things touch for 10 to 100 millionths of a second, and the push goes up and down like half a sine. A shorter push makes a brighter sound. Measured by [Chadwick, Zheng and James](https://research.cs.cornell.edu/Sound/impact), and people judge hardness by exactly that, as [Avanzini and Rocchesso](https://air.unimi.it/retrieve/dfa8b99e-f744-748b-e053-3a05fe0a3a96/avanzini_smc04_finalsub.pdf) found. A harder hit is also a shorter one, so force changes the colour as well as the level.
- **The click of small things.** A pebble or a coffee bean rings far too high to hear. What you hear is the air it pushes aside as it's knocked, so its size is its pitch: about 5,500 a second for something 2 cm across, half of that at 4 cm. From the same paper.
- **The ring.** Every body has its own row of pitches, and the high ones fade first. Bars are 1 : 2.76 : 5.4. A marimba's are cut away underneath, so the second is close to 1 : 4. Kalimba tines have their overtone 5.3 to 5.9 times up, measured by [Chapman](https://jcaa.caa-aca.ca/index.php/jcaa/article/view/1805). The rows for bells and [singing bowls](https://arxiv.org/abs/1106.6348) come in pairs a hair apart, which is why they beat.
- **Strings.** A string has every whole multiple of its pitch, apart from those that stand still where it's plucked, and its high ones go first, because [bending costs more](https://euphonics.org/5-4-4-energy-loss-in-a-string-internal-damping/) the tighter the curve.
- **Ours:** how much each material loses. Measured numbers exist for metals, glass and some woods, and we stay close to those. For stone, porcelain, ice and cloth we set them by their neighbours.

## Things that rub, fold and burn

- **Scraping** (`scrape`). A surface is a row of bumps of many sizes. A faster hand goes over more of them each second, so it's higher and louder at the same time, and what it's drawn over rings along. After [Agarwal and others](https://arxiv.org/abs/2112.08984), whose listeners found that more real than earlier ways.
- **Crackling** (`crackle`): paper, leaves, snow, embers, cloth. It's thousands of small breaks, most of them tiny and a few loud, by a power law with an exponent of 1.3 to 1.6. [Houle and Sethna](https://arxiv.org/abs/cond-mat/9512055) measured that on crumpled paper, with pulses of about a millisecond, mostly between 1,000 and 2,000 a second high. Without the few loud ones it's only hiss.
- **Zips, dials and ratchets** (`teeth`). The teeth are evenly apart, so the hand alone decides the rhythm.
- **Bouncing** (`bounces`). Each bounce comes sooner than the last by the same share. People hear it as a real thing only [when that share is under 1](https://pmc.ncbi.nlm.nih.gov/articles/PMC10437946/).
- **Ours:** how rough things are, and how fast the hand is. Zips and cloth have no source at all.

## Water

`bubble`. The plink of a drop is the bubble it pulls under. Its pitch is about 3.3 divided by its radius in metres, and it loses its sound to heat and to the water at a rate that follows from its size, and rises a little as it goes. From [Moss and others](https://techreports.cs.unc.edu/papers/09-012.pdf). **Ours:** where a drop has to be a note, it falls into a glass that keeps it for longer.

## Air

`whoosh`. Air that goes past something sheds whirls, 0.2 times its speed divided by the thickness of the thing, and their loudness goes with the third power of the speed. So a swing gets higher and louder as one movement, not as two faders. After [Selfridge, Moffat and Reiss](https://mdpi.com/2076-3417/7/11/1177).

## Birds and ice

- **A throat** (`sing`). Breath starts a bird's call and the tension of a muscle sets its pitch, each going round once for every syllable, so a rise, a fall and a trill are one movement begun at another point. [Lower calls have more overtones](https://pmc.ncbi.nlm.nih.gov/articles/PMC3263773/) than high ones, and [a dove has next to none](https://pmc.ncbi.nlm.nih.gov/articles/PMC2607454/).
- **A frozen lake** (`sheet`). High waves run through a plate of ice faster than low ones, so a knock far away [arrives as a falling whistle](https://arxiv.org/abs/2007.12687). **Ours:** the lake is much closer than a real one, or it would take too long for an app.

## The room

Every preset is in a place: on a desk, in a tiled room, between trees. The first echoes are worked out from where the walls are, and the rest blurs together after about 30 to 50 thousandths of a second. What's between 200 and 2,000 a second lasts longest. [Traer and McDermott](https://pmc.ncbi.nlm.nih.gov/articles/PMC5137703/) measured both in 271 real places, and people notice when a room breaks those rules. The blur is made of [about two thousand clicks a second at random places](https://research.aalto.fi/en/publications/how-smooth-do-you-think-i-am-an-analysis-on-the-frequency-depende/), which is where it becomes smooth.

The presets of the panel are played by the package's engine, and put in a room afterwards. In an app they have none, as a click can't wait for that.

## What makes it a sound for an interface

- What happens all the time is quiet and short, and only what's rare may ring: four levels, from −33 to −17 dB, measured as broadcasters do (ITU-R BS.1770) over the loudest 50 ms.
- What annoys most is [between 2,000 and 5,000 a second, wavering slowly](https://pmc.ncbi.nlm.nih.gov/articles/PMC3505833/), so what lasts is lower than that, or steady.
- Sounds of things are [easier to understand and remember than abstract melodies](https://researchportal.bath.ac.uk/en/publications/auditory-icon-and-earcon-mobile-service-notifications-intuitivene/), so a bin sounds like something thrown away.
- As a rule on, open and next go up, and off, close and back go down. A success rises. An error is low, and stops. Things that have no pitch, like the keys of a typewriter, say it with another touch instead.
- Each still has to work on a phone, which plays next to nothing under 400 a second, and where both sides come out of one speaker.

`node library/check.mjs` measures all of that for every sound, and names those that are too much alike. It can't hear whether a sound is any good. That takes a person.
