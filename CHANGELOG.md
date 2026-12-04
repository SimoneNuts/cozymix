# Changelog

This file follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and versions follow [Semantic Versioning](https://semver.org/).

## Unreleased

### Added

- **Glass.** The player, the sheets and the header are now frosted glass: the ambient glows and the pads show through them, blurred. The header stays at the top and turns to glass as soon as you scroll; at the top of the page it is clear. Pads stay solid so their text keeps its contrast, and browsers without blur get solid bars.
- **Car ride**: the inside of a car on Danish roads, by priesjensen (CC0, via Freesound).
- **Spaceship**: a low, rumbling spaceship interior, by nick121087 (CC0, via Freesound).
- **Smoother motion everywhere.** Switching theme grows the new colours as a circle from the button (or cross-fades them in browsers without view transitions), instead of flipping at once. Sheets slide in and out, pads and scenes sink on press and spring back, a sound's icon pops when it turns on, the toast settles in, the background glows fade in, and the page settles in at start. Everything stays still with reduced motion.
- **Light and dark theme button** in the header. CozyMix follows the system until you pick one, then remembers it, with no flash of the wrong theme on the next visit.
- **Typing**: someone typing on a computer keyboard, by Dustin Davis (CC0, via Wikimedia Commons from Freesound), two minutes picked from a 13-minute recording. *Deep focus* now starts with it.
- **Heater**: 90 seconds of steady warm-air noise from a 10-minute recording by u_sqbdol9i82 on Pixabay (Pixabay Content License).
- **Four new scenes**: *Night drive* (car and rain), *Deep space* (spaceship and brown noise), *Forest dawn* (birdsong, stream and wind) and *Winter night* (heater, wind and a little rain). Birdsong and the heater now have a scene.

### Changed

- **The theme button shows the theme you are in**: a moon in the dark theme, a sun in the light one, turning into each other. Its label still says what a press does.
- **Every sound at the same level.** Recordings differed by up to 26 dB, so rain, the stream or the fire got lost next to the train or the cricket. Each sound now records its measured loudness and the player brings them all to the same level, leaving thunder, birdsong, the cricket and the fire a little lower as accents. The files are unchanged. Every sound starts at 50%, the scenes were rebalanced, and a limiter keeps loud moments from distorting. `npm run loudness` re-measures every sound.
- **Summer night** replaces *Fan night*: the mine fan with the cricket. In Italian the mine fan is now called *Ventilatore*.
- **Full rows with 18 sounds.** Pads use 2, 3 or 6 columns. Scenes form four rows of three on wide screens.

### Fixed

- **On phones, tapped buttons no longer stay highlighted.** Hover styles now apply only where there is a mouse; iOS kept them on the last button tapped, such as the theme button.
- **The title clears the iPhone status bar.** iOS blurs a band just below the status bar, which grazed the app name; the header now leaves room for it on phones with a status bar over the page.
- **Play and Pause no longer flip the background.** The glows faded in from scratch and their drift jumped back to the start on every press; now they fade out over a second and a half on Pause, hold still where they are, and drift on from there on Play. The Play button's halo eases away instead of vanishing, and its play and pause icons turn into each other.
- **Smoother on slow phones.** The level meters on pads animate without relaying out the page every frame, and the Play button's level loop stops once it is quiet instead of running forever.
- **The glass no longer flashes clear when the theme switches.** Safari leaves backdrop blur out of the snapshots a theme switch animates, so the player and the header showed the page sharp behind them for a moment. They are now solid while the switch runs and ease back to glass after it.
- **Reloading keeps your place.** The page came back 16 px lower after every reload on desktop, because the browser's scroll anchoring followed the sections as they rose in. On slow devices it could also jump back to the top, because the browser restored the position while the page was still a short splash; the app now restores it itself once it has rendered.
- **No more smudge above the player.** The player's shadow was a dark 32 px blur over the pads, which looked dirty in the light theme; it is now a short, soft edge, lighter in the light theme.

### Removed

- **Nebulizer**, and its scene *Nebulizer night*: the synthesized hum sounded artificial and was not relaxing. Saved mixes and shared links that used it still open, without it.

## 1.2.0 — 2026-11-17

### Added

- **Birdsong**: two minutes of a spring dawn chorus in Bourne, England, by Robert EA Harvey (CC BY-SA 4.0, via Wikimedia Commons), picked from a 38-minute recording where no cars pass.
- **Cricket**: a cricket singing on a night in the hills of central Taiwan, by Jidanni (CC BY-SA 4.0, via Wikimedia Commons).

### Changed

- **Full rows everywhere.** With 15 sounds, pads use 3 columns on tablets and laptops and 5 on wide screens, and on phones the last pad spans the whole row. Scenes form three rows of three on wide screens. A test keeps it that way.
- The *About* text mentions birdsong.

## 1.1.0 — 2026-11-17

Real recordings instead of synthesis, new sounds, and a much lighter first visit.

### Added

- **Download all sounds.** The About sheet shows how many sounds are saved for offline use, with a button that saves the rest and shows its progress. An installed app saves every sound by itself.
- **Fan night**, a new scene: the mine fan with a little brown noise.
- **Three fans** for steady, sleep-friendly noise, all from the Work With Sounds archive (CC BY 4.0, via Wikimedia Commons): a ventilation fan in a Slovenian coal mine, a vacuum fan in a Swedish paper mill, and the cooker hood of a Brussels chip shop. Each is trimmed to its steady part and levelled with the other sounds.
- **Stream.** A small brook trickling through a wood, recorded by FractalStudios (CC0, via Wikimedia Commons).

### Changed

- **A much lighter first visit.** The app no longer downloads every recording (about 17 MB) on the first visit. The app itself still opens offline, and each sound is saved for offline use the first time it plays.
- **Cabin** now has the stream in it.
- **Credits** mark edited recordings as *modified* and link the full list of sources, licenses and changes.
- **Smaller nebulizer file**: the same sound as an MP3 (0.27 MB instead of a 2.3 MB WAV).
- **Real waves.** Waves are now a recording of a fjord shore in Denmark by Luftrum (CC BY 3.0, via Wikimedia Commons) instead of synthesis. Brown noise is the only sound still made in the browser.
- **Real wind.** Wind is now a recording of a storm in a Swedish pine forest by W.carter (CC BY-SA 4.0, Wikimedia Commons) instead of synthesis. The *About* sheet links licenses that require it.
- **Softer brown noise.** It is now deeper and calmer: a two-pole low-pass removes the hiss above a few hundred hertz, a gentle high-pass trims sub-bass that small speakers cannot play, and the tone drifts slowly so it breathes. The loop is 36 s instead of 24 s.

### Removed

- **Pink noise.** The deeper brown noise covers the same need. Saved mixes and share links that include pink noise still open, without it, and *Deep focus* is now brown noise with a little rain.

## 1.0.0 — 2026-11-17

The first public release. CozyMix was rewritten from scratch: code, interface, art direction, audio engine, tests and documentation.

### The idea

One sound is one pad, with its volume always visible. There are no panels to open, and no illustration that could contradict what you hear. A pad takes on its sound's colour when it is on, and its little bars move only while you can actually hear it.

### Features

- **Sound pads.** A tap turns a sound on or off, and the slider sets its volume. Moving the slider of a sound that is off turns it on; moving it to zero turns it off. Each pad shows its percentage, a loading state, and any error with a *Try again* button.
- **An always-visible player** at the bottom of the screen. It has play/pause, which glows with the real audio level, plus the mix name, the overall volume, the sleep timer, Save and Share.
- **Eight ready-made scenes**, including *Nebulizer night*, with *Undo* after every change.
- **Your mixes:** save one under a name, load it, or delete it with *Undo*. Empty and duplicate names are refused.
- **Readable share links** such as `#mix=rain.65,wind.15`. They never start playing on their own.
- **A sleep timer** that follows the wall clock and fades out over the last 30 seconds.
- **A "lantern" look**: plum night, amber light and serif headings, on a background tinted by the sounds that are on. A warm paper theme follows the system's light mode.
- **Hand-drawn icons** for every sound, and a crescent-moon app icon generated by a script.
- **English and Italian**, with no flash of the wrong language: the app renders in the browser, already in the right language.
- **Offline use** through a network-first service worker. While online you always get the latest version.

### Audio engine

- **Declarative.** The interface says what it wants to hear; the engine loads, starts, fades and stops sounds to match.
- **Seamless loops.** An equal-power crossfade is baked into each buffer.
- **Synthesized sounds.** Waves, wind, and brown and pink noise are made in the browser, in stereo. Their envelopes repeat exactly once per loop, so there is no seam.
- **Thunder** rolls in shortly after you turn it on, then at random intervals.
- **Volume and Safari.** The volume curve is more natural, and on Safari sound keeps playing when the ringer switch is on silent (`navigator.audioSession`).

### Publishing

- **Static export to GitHub Pages.** The site is deployed on every push to `main`, but only after lint, typecheck, the Node tests and the browser tests pass.
- **Works under a sub-path** such as `/cozymix/`. The browser tests run against exactly that build.
- **Polite caching.** The service worker deletes only its own caches, never those of other sites on `github.io`.
- **Local preview.** `npm run preview` serves the exported site the way Pages does.
- **No stale builds in development.** `npm run dev` removes any service worker and cache left by an earlier production build.

### Tests

- **30 Node tests** for the models and the DSP. They check the loops for seams, and check that the service worker and the catalog list the same audio files.
- **17 Playwright tests with real audio**, which measure the engine's output level. They cover:
  - accessibility with axe, in both themes;
  - layouts from 320 to 1440 px;
  - offline use;
  - the sleep timer, with a simulated clock.
