# Sound Colour Mood

*Music you can watch. Colours you can hear.*

Press **Play** to hear a small virtual band and see each instrument move the artwork. Pick a mood in Settings or try **Surprise me**. Tap the scene to interact with it, then swipe or use the arrows to change worlds while the band keeps playing.

Six moods draw on eleven styles and ten scenes. Use **Another like this** for a fresh melody in the same mood, style and scene. It starts playback and returns the melody to Auto. Use **More** for Melody, Pattern, screen wake when supported, help and resetting preferences. A favourite remembers the mix. The musicians can still play it differently next time.

## Play a written song

Choose a style and then a title under Song. Each written piece has its own score and loops after the ending. **Next song** goes through the full collection in the order below. Switching styles while a song is selected opens the first song in the new style. Return to **Original jam** for the generator, Melody, Pattern and Another like this.

| Style | Song | Listen for |
|---|---|---|
| Reggae | Lantern Yard | One-drop rhythm, trumpet answer and a dub break |
| Hip-hop | Underpass | Low piano chops and a heavy backbeat |
| Jazz | Last Tram Out | Trumpet calls and stop-time breaks |
| Jazz | The Brass Balcony | Piano and trumpet trading a B-flat theme |
| Funk | Loose Hinge | A clipped E9 riff and horn punches |
| Soul | Unsent Letters | Descending bass, clarinet and electric piano |
| Bossa nova | Salt on the Steps | A slower nylon guitar tune that slips into minor |
| Blues | Hot Solder | Twelve-bar guitar and piano exchanges |
| Swing | Hat Check | A fast head with a clarinet bridge |
| Disco | Chrome Carousel | Octave bass and a brass refrain |
| Jungle | Switchyard | Broken drums and a low F minor call |
| Drum & bass | Below the Buoys | Sustained sub notes with a high answering line |

Older favourites can still play Rain on the Quay. Songs use the existing instrument banks. No additional downloads are required.

## Hear a different performance

**Another like this** also changes the band's playing profile. It shapes attack, note length, accompaniment, hi-hats and stereo width. The profile stays with the mix through scene and melody changes. Favourites list the profile and restore it along with the saved melody and progression. They do not replay exact drum hits or the Auto rotation.

In a full-band performance, listen for a brief keyboard answer to the lead, followed by bass and a drum accent. The players leave space for these exchanges only when the lead has just given them a phrase to answer.

## Compare drum kits

In Settings → More → Drums, switch between Synthesised and Recorded while Jazz plays. The groove keeps going. Recorded starts each visit with acoustic drums in all styles. Hybrid uses recordings for Jazz, Swing, Blues, Bossa nova, Soul and Funk and synthesis for the other styles. This comparison setting lasts for the page session.

The 14 individual hits come from [Virtuosity Drums](https://github.com/sfzinstruments/virtuosity_drums/tree/9f04cf9a734527edfbb0a4eee1f674e45bbf71bc) by Versilian Studios and Karoryfer Samples, performed by Austin McMahon ([CC0](https://creativecommons.org/publicdomain/zero/1.0/)). The build includes the trimmed and levelled mono recordings. Only run pack-kit.py to regenerate them from the upstream library.

## Compare upright bass

In Jazz, Swing or Bossa nova, use Settings → More → Upright bass to switch between Recorded and Synthesised without restarting the song. Other styles retain their original bass.

Eight quiet pizzicato takes from [Sneakybass](https://github.com/sfzinstruments/karoryfer.sneakybass/tree/cc1a67e5c913678b85eaad1a3b5cb180d3be3e2d) by Drogomir Smolken, Karoryfer Samples ([CC0](https://creativecommons.org/publicdomain/zero/1.0/)), are embedded in the page. The optional pack-bass.py rebuild trims, filters and levels them. Playback follows the measured tuning of each take.

## Compare piano sounds

In Jazz, open Settings → More → Piano. Start with Synthesised, switch to Recorded chords only, then try Recorded to hear piano on the melody too. Blues and Swing keep their distinct lead sounds in both recorded modes. All other styles are unchanged.

The 15 soft piano notes come from [FreePats Upright Piano KW](https://github.com/freepats/upright-piano-KW/tree/570f6c60ed2eff67accad3b85d5b452e57a3ad28) ([CC0](https://creativecommons.org/publicdomain/zero/1.0/)). The optional pack-piano.py rebuild trims and levels the recordings and measures pitch for transposition. The player generates the musical phrases locally.

## Compare nylon guitar

Select Bossa nova and open Settings → More → Nylon guitar. Recorded plays both chords and melody. Recorded chords only keeps the synthesised melody. Synthesised restores the 2.6.0 guitar.

The 13 fingerpicked notes come from [Meta Open Sound](https://github.com/facebookincubator/Meta-open-sound/tree/a35af6ccc89efbb119778d41d12db03ecafb3889/systems/instruments/meta-nylon-guitar) ([CC0](https://creativecommons.org/publicdomain/zero/1.0/)). The optional pack-guitar.py rebuild measures pitch, trims starts and levels the notes. No external files are required at playback.

## Compare the 2.8 instruments

Under Settings → More, change one instrument between Recorded and Synthesised. The selectors show only instruments used by the current style. Each choice follows the instrument across styles until reload.

| Style | New recordings |
|---|---|
| Reggae | Electric guitar chords and electric bass |
| Hip-hop | Electric piano chords and melody, electric bass |
| Funk and Disco | Electric guitar chords and melody, electric bass |
| Soul | Electric piano chords, clarinet melody, electric bass |
| Blues | Electric guitar melody and electric bass |
| Swing | Trumpet melody |

Jazz, Bossa nova, Jungle and Drum & bass keep their 2.7 voices. The band still generates the performance locally. Each recording is a single note. If a bank fails to load, its 2.7 voice stays available.

The 52 new recordings are CC0. To regenerate the banks, run pack-band.py with local copies of these repositories in order. Only the optional packing script needs Python, NumPy and ffmpeg. It trims, levels, fades and measures the pitch of each selected note.

1. Jeff Learman, [jRhodes GM edition](https://github.com/sfzinstruments/Discord-SFZ-GM-Bank/blob/7a9c478fe331f94f246d33332f0adedb25bbbe27/Discord%20GM/Melodic/005-Electric%20Piano%201.sfz) from the Discord SFZ GM Bank.
2. Karoryfer Samples, [Shinyguitar](https://github.com/sfzinstruments/karoryfer.shinyguitar/tree/57243cca85277dbcc120ce17c6178032f93c80f3), electric pickup.
3. Versilian Studios / Sam Gossner and Ivy Audio / Simon Dalzell, [VSCO Community Edition](https://versilian-studios.com/vsco-community/), [trumpet and clarinet](https://github.com/sgossner/VSCO-2-CE/tree/52ceb8232052f43e60090dbdccc6eff7d0252ac2).
4. [Meta Open Sound electric bass](https://github.com/facebookincubator/Meta-open-sound/tree/a35af6ccc89efbb119778d41d12db03ecafb3889/systems/instruments/meta-electric-bass), fingerstyle.

## Watch a musical cycle

Leave **Melody** on **Auto · 16 bars**. New mixes use the full band and alternate rhythms every four bars. The scenes follow the rhythm section over 96 bars. Three rings appear during the first four bars and return at bar 81 if the same melody comes back. With Jazz at 112 BPM and a fixed progression, look for them again around 2:51. Reduced motion disables these effects.

## Run or publish

Open `index.html` in a modern browser. For hosting, serve just that file over HTTPS. No install, server code, build on the host or external assets are needed. Fullscreen and keeping the display awake depend on the browser and device. Double-tap or press Escape to leave the immersive view.

The player generates sound and graphics locally. It stores favourites in this browser under `scm.favourites.v1`. Volume and the screen wake choice use `scm.preferences.v1`. Reset preferences leaves favourites intact. There are no accounts, analytics or uploads in the player. Clearing site data removes favourites.

## Develop

Read [HANDOVER.md](HANDOVER.md) before changing the experience. Edit files in `src/`, then run these commands from the repository root with Node.js 22 or newer.

```sh
node build.mjs
node --test
node build.mjs --check
```

Commit the sources and rebuilt `index.html` together. The check fails if they differ. No npm dependencies are required. The archived experiments are independent of this build.

[Roadmap](ROADMAP.md) · [Release history](CHANGELOG.md)
