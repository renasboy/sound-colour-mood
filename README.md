# Sound Colour Mood

*Music you can watch. Colours you can hear.*

Press **Play** to hear a small virtual band and see each instrument move the artwork. Pick a mood using the Settings sliders icon or try **Surprise**. Tap the scene to interact with it, then swipe or use the arrows to change worlds while the band keeps playing.

For a longer performance, choose Jazz and **When the Lights Return**. Watch Musical Garden, Skyline or Cosmos as the band builds and falls quiet.

Try **White Linen** for nylon guitar and clarinet, or **Brass Knuckles** for clipped trumpet calls and electric piano replies.

Listen for piano and clarinet trading phrases in **Under the Awning** or the drums taking over in **Live Wire**.

Choose a mood, style or song. **Similar** beside **Surprise** changes the title while keeping your mood, style, scene and volume. **Surprise** draws from all 36 titles without replacement, pairing music with a matching mood and scene. Reloading starts a new shuffle. The familiar opening Jazz performance is called Golden Hour.

Settings always show the same music controls. Screen wake appears below Volume on supported browsers. Open How to play below Favourites for help and Reset preferences.

## Listening guide

Each style includes a changing performance alongside the pieces below. The centre caption follows the music as it plays.

| Style | Song | Listen for |
|---|---|---|
| Reggae | Ember Bay | A one-drop groove and a trumpet beacon |
| Reggae | Lantern Yard | One-drop rhythm, trumpet answer and a dub break |
| Hip-hop | Concrete Steps | Low piano and stop-time cuts |
| Hip-hop | Underpass | Low piano chops and a heavy backbeat |
| Jazz | When the Lights Return | Piano and trumpet reunite after a blackout |
| Jazz | Under the Awning | Piano and clarinet trading twos |
| Jazz | Across the Platform | Trumpet and piano swap a question and answer |
| Jazz | Last Tram Out | Trumpet calls and stop-time breaks |
| Jazz | The Brass Balcony | Piano and trumpet trading a B-flat theme |
| Funk | Brass Knuckles | Horn riff with electric piano replies |
| Funk | Loose Hinge | A clipped E9 riff and horn punches |
| Soul | Velvet Sunday | Clarinet leaves space for electric piano |
| Soul | Window Seat | Clarinet and electric piano overlap at phrase endings |
| Soul | Unsent Letters | Descending bass, clarinet and electric piano |
| Bossa nova | White Linen | Nylon guitar and a clarinet reprise |
| Bossa nova | Salt on the Steps | A slower nylon guitar tune that slips into minor |
| Blues | Two Chairs on the Porch | A guitar turnaround answered on piano |
| Blues | Hot Solder | Twelve-bar guitar and piano exchanges |
| Swing | Hat Check | A fast head with a clarinet bridge |
| Disco | Roller Palace | Guitar and brass over a four-on-the-floor kick |
| Disco | Chrome Carousel | Octave bass and a brass refrain |
| Jungle | Live Wire | Bass hands off to a drum break |
| Jungle | Switchyard | Broken drums and a low F minor call |
| Drum & bass | Breakwater | Sub bass drops out between answering phrases |
| Drum & bass | Below the Buoys | Sustained sub notes with a high answering line |

Older favourites can still play Rain on the Quay. Songs use the existing instrument banks. No additional downloads are required.

## Hear a different performance

Try **Golden Hour** in Jazz. After four bars the lead reshapes a few notes it just played using rhythm from other melodies. The accompaniment answers over the next chord. Listen for the same idea returning later with a different ending. The first title in each style can improvise this way. Written songs keep their scores.

Watch **Musical Garden** as the flowers pass a glowing seed across the screen, or switch to **Disco** to follow the spotlight between players. In **Cosmos**, a returning phrase draws the same star pattern with a second ring.

Stay with the first title for a few minutes. The lead can borrow a bass rhythm or echo the drummer. An early phrase comes back with the players swapping roles. Listen for a few quieter bars when the chords drop out, then for a more pronounced backbeat elsewhere in the performance.

A favourite restores the title, scene and playing profile. Drum touches and later phrases can vary on each listen.

In a full-band performance, listen for a brief keyboard answer to the lead, followed by bass and a drum accent. The players leave space for these exchanges only when the lead has just given them a phrase to answer.

## Instrument sources

Recorded sounds play automatically where available. Electronic voices and automatic fallback use synthesis.

### Drums

The 14 individual hits come from [Virtuosity Drums](https://github.com/sfzinstruments/virtuosity_drums/tree/9f04cf9a734527edfbb0a4eee1f674e45bbf71bc) by Versilian Studios and Karoryfer Samples, performed by Austin McMahon ([CC0](https://creativecommons.org/publicdomain/zero/1.0/)). The build includes the trimmed and levelled mono recordings. Only run pack-kit.py to regenerate them from the upstream library.

### Upright bass

Eight quiet pizzicato takes from [Sneakybass](https://github.com/sfzinstruments/karoryfer.sneakybass/tree/cc1a67e5c913678b85eaad1a3b5cb180d3be3e2d) by Drogomir Smolken, Karoryfer Samples ([CC0](https://creativecommons.org/publicdomain/zero/1.0/)), are embedded in the page. The optional pack-bass.py rebuild trims, filters and levels them. Playback follows the measured tuning of each take.

### Piano

The 15 soft piano notes come from [FreePats Upright Piano KW](https://github.com/freepats/upright-piano-KW/tree/570f6c60ed2eff67accad3b85d5b452e57a3ad28) ([CC0](https://creativecommons.org/publicdomain/zero/1.0/)). The optional pack-piano.py rebuild trims and levels the recordings and measures pitch for transposition. The player generates the musical phrases locally.

### Nylon guitar

The 13 fingerpicked notes come from [Meta Open Sound](https://github.com/facebookincubator/Meta-open-sound/tree/a35af6ccc89efbb119778d41d12db03ecafb3889/systems/instruments/meta-nylon-guitar) ([CC0](https://creativecommons.org/publicdomain/zero/1.0/)). The optional pack-guitar.py rebuild measures pitch, trims starts and levels the notes. No external files are required at playback.

### Electric instruments, brass and woodwinds

| Style | New recordings |
|---|---|
| Reggae | Electric guitar chords and electric bass |
| Hip-hop | Electric piano chords and melody, electric bass |
| Funk and Disco | Electric guitar chords and melody, electric bass |
| Soul | Electric piano chords, clarinet melody, electric bass |
| Blues | Electric guitar melody and electric bass |
| Swing | Trumpet melody |

The table describes the jam player. Written songs can also call on these instruments for solos.

The 52 new recordings are CC0. To regenerate the banks, run pack-band.py with local copies of these repositories in order. Only the optional packing script needs Python, NumPy and ffmpeg. It trims, levels, fades and measures the pitch of each selected note.

1. Jeff Learman, [jRhodes GM edition](https://github.com/sfzinstruments/Discord-SFZ-GM-Bank/blob/7a9c478fe331f94f246d33332f0adedb25bbbe27/Discord%20GM/Melodic/005-Electric%20Piano%201.sfz) from the Discord SFZ GM Bank.
2. Karoryfer Samples, [Shinyguitar](https://github.com/sfzinstruments/karoryfer.shinyguitar/tree/57243cca85277dbcc120ce17c6178032f93c80f3), electric pickup.
3. Versilian Studios / Sam Gossner and Ivy Audio / Simon Dalzell, [VSCO Community Edition](https://versilian-studios.com/vsco-community/), [trumpet and clarinet](https://github.com/sgossner/VSCO-2-CE/tree/52ceb8232052f43e60090dbdccc6eff7d0252ac2).
4. [Meta Open Sound electric bass](https://github.com/facebookincubator/Meta-open-sound/tree/a35af6ccc89efbb119778d41d12db03ecafb3889/systems/instruments/meta-electric-bass), fingerstyle.

## Watch a musical cycle

The artwork follows the band. Look for an accent at the opening and when a theme returns. Reduced motion disables these effects.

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
