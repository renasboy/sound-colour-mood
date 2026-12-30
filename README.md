# Sound Colour Mood

*Music you can watch. Colours you can hear.*

Press **Play** to hear a small virtual band and see each instrument move the artwork. Pick a mood in Settings or try **Surprise me**. Tap the scene to interact with it, then swipe or use the arrows to change worlds while the band keeps playing.

Six moods draw on eleven styles and ten scenes. Open Settings to explore the chords, melodies and rhythms or save a favourite. A favourite remembers the mix. The musicians can still play it differently next time.

## Run or publish

Open `index.html` in a modern browser. For hosting, serve just that file over HTTPS. No install, server code, build on the host or external assets are needed. Fullscreen and keeping the display awake depend on the browser and device. Double-tap or press Escape to leave the immersive view.

The player generates sound and graphics locally. It stores favourites in this browser under `scm.favourites.v1`. There are no accounts, analytics or uploads in the player. Clearing site data removes favourites.

## Develop

Read [HANDOVER.md](HANDOVER.md) before changing the experience. Edit files in `src/`, then run these commands from the repository root with Node.js 22 or newer.

```sh
node build.mjs
node --test
node build.mjs --check
```

Commit the sources and rebuilt `index.html` together. The check fails if they differ. No npm dependencies are required. The archived experiments are independent of this build.

[Roadmap](ROADMAP.md) · [Release history](CHANGELOG.md)
