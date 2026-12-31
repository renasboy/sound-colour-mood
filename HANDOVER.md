# Continuing Sound Colour Mood

See [the roadmap](ROADMAP.md) for current priorities and what is waiting for listener feedback.

## Start here in a new chat

Read this document and the latest commits on main. Check the working tree for local changes. Run the tests before editing. The deployed copy may lag behind GitHub. Ask which version someone heard when reporting a musical problem. The current version appears under Settings → How to play.

The owner tests by pulling main and reloading the site on their own host. Deliver related changes together as separate, reversible commits directly to main. No branches, PRs, audio previews or automatic deployment. Keep the published site a single file. Give a short listening recipe and distinguish automated checks from real listening.

## What we are making

A playful, private, mobile-first place to listen and watch for a while. The first tap should work without musical knowledge. Keep the artwork dominant, put depth in Settings, and let people change scenes independently of the music. The original three interlocking rings, full name and “Music you can watch. Colours you can hear.” are the current identity.

The owner has a domain and hosting. Leave out Pages setup, sharing prompts, timers, install prompts and personal profiles. Keep earlier experiments off the player navigation. Avoid collecting data. Favourites are local settings, not recordings or reproducible random seeds.

## Listening decisions

- The original experiment split the chromatic scale into two whole-tone parents and three diminished-seventh children. Moving one or two voices by a semitone and returning home was interesting to explore but tiring as a continuous loop. Longer sustained tones sounded mechanical. Water sounded like hiss or game effects. Keep these in the archive. Zodiac and colour-frequency ideas were symbolic inspiration, never health claims.
- The breakthrough was a band with repeating harmony and genuinely different melodic lines. Keep a recognisable groove. Vary timing and drum accents subtly. A solo every few bars made the tune lose its identity. Jam now reserves five spotlight bars per 96 bars. Variations can run without those breaks.
- Use Jazz in G as a bass and balance reference. Daylight gives a brighter I–II–IV–V movement (G, A, C, D). Compare against Original before changing voicings. The owner likes Reggae, Jazz, Blues and Disco. Keep Jungle and Drum and Bass deep. Funk aims for a late-1960s to 1970s US groove. Funk, Bossa Nova and Swing need more listening feedback.
- Rhythm A/B changes accompaniment. Progression sets harmony. Melody selects a separate line. Skipping notes from a single tune did not sound different enough. Auto ranks candidates every time the musical context changes. It chooses a melody every 16 bars and returns to the opening theme at bar 81 if still compatible. Full-band Auto with Jam or Variations also shapes the mix over 96 bars. Preserve manual locks and solo levels. Side Street was preferred in Reggae over Jazz. Avoid hand-curating a matrix for every combination.
- Warmth shapes the keys and lead with filtering, room sound and tails. Preserve the centred bass and kick. The owner liked the 1.1 sound. The owner liked the 1.2 acoustic instruments and the repetition in Drum and Bass. Favourites are references. Continue improving every style, including electronic ones. Use the full product name or the rings alone. Avoid initials. Keep scene arrows stationary across title changes. Avoid adding another effects panel.
- The disco dancers got a laugh. Keep that playfulness. Skyline windows should light independently. Visual events follow the audible clock, even though notes are scheduled ahead.

## 2.12.1 Navigation

Section is a live readout of the score section shown in the centre caption. The shared action above Scene creates another jam or names the next written song. The owner wants to keep song selection for testing.

## 2.24 Visual exchanges

Snapshot exchanges in arrangementCue. Annotate only the audible player in receive, never the entire chord. The original trade clock fixes the colour on recall. Use the existing effects queue and audio clock. Keep reduced motion and written scores free of these cues.

## 2.23 Changes of direction

Two four-bar passages per cycle use separate space from the exchanges and solos. Protect locked melodies, written songs and the final reprise. The first direction responds to recent lead density. The second contrasts with it.

## 2.22 Musical memory

One short phrase is retained in memory per 96-bar cycle. Clear it on changes of mix. The reprise in section 5 remains independent.

## 2.21 Rhythm leads

Sections 1 and 2 alternate who initiates an exchange. Keep only the previous bar of rhythm events and fall back to melodic invention on sparse bars.

## 2.20 Improvisation

The owner wants the band to invent material during a performance. Keep the interface unchanged and protect the written scores. In full-band Auto performances, planTrade schedules exchanges in sections 0–4. inventMotif borrows contour from scheduled notes and timing from the ranked pool. voiceMotif fits each response to the current chord. Melody-locked favourites retain their saved line. No microphone or persistent learning is involved.

Test Golden Hour from Song, then another style. The first call and answer occupy bars 5 and 6. The seeded session test runs five 96-bar cycles per style.

## 2.19 Section cues

Keep all 36 display titles unique. Night Current is the evolving D&B performance. Breakwater retains the drift ID. Catalogue rows carry an arc that followBand reads on the audio clock. Last Tram Out and the evolving performances retain their earlier visual timing.

## 2.18 Band exchanges

Use exchange() for a short passage with custom accompaniment. Each backing row replaces the repeating groove for one bar. An empty bass string is a deliberate rest. The previous 30 titles keep their arrangements.

## 2.17 New scores

The catalogue now has 24 public scores plus 11 evolving performances. Live Wire and Night Current intentionally enter with the rhythm section already playing.

## 2.16 Controls

Keep discovery in one row. Surprise and Similar retain their existing actions and IDs. Settings uses a labelled sliders icon. Keep both Play and Pause in the same fixed space.

## 2.15 Expression

Phrasing lives in catalogueEvents. Only recorded electric bass uses the new onset ramp on catalogue scores. Keep the two early scores and the evolving performances as references. Compare White Linen and Brass Knuckles against 2.14 at matched volume.

## 2.14 Discovery and songs

Keep both discovery actions together outside Settings. The 30 titles include 19 public scores. Use stable, unique IDs for saved favourites.

## 2.13 Stable controls and musical conversations

The owner found the changing controls confusing. Keep playback implementation details internal. The Song selector combines 11 named evolving performances with 15 public scores. Golden Hour is the original opening Jazz in G. Only the centre caption shows section names. Another like this cycles within a style. Surprise me draws from all public titles. The hidden melody and pattern values still support previous favourites and the scheduler.

New scores use duet() to give each player an independent line. Compare Across the Platform, Two Chairs on the Porch and Window Seat with Last Tram Out. Preserve the existing favourites while awaiting listening feedback.

## 2.12 Listening decisions

All current songs were well received. Preserve Last Tram Out and the quiet openings of the two breakbeat songs. The recorded instruments won. The comparison UI is retired and synthesis remains for electronic voices and fallback. Keep Song and Next song during catalogue testing. Surprise me draws from the public song list without replacement and pairs each title with a compatible mood and scene. The shuffle is session-only.

## 2.11 Songbook

Last Tram Out is the owner's strongest favourite. Preserve the 2.10 performance (1d544f6) along with the original Jazz jam. Rain on the Quay was disliked, so keep it accessible to saved favourites only. The owner wants more independent songs and welcomes experiments. No listening verdict yet on the eleven new scores.

The two original scores live in songs.js. catalogue.js registers new scores by style and stable song ID. Each chapter pairs one chord per bar with an explicit lead line. Groove rows specify percussion, accompaniment and bass. Keep sections in multiples of four bars for the chord display. Use the existing 16-step transport, with a separate legacy 12-step waltz path. Test live switching, new and legacy favourites, and song-to-jam transitions.

## 2.10 Jazz songs

The owner heard the 2.9 arrangements as the same song at different speeds. Retire that selector and preserve the original jam engine from 10fa252. A recognisable new piece needs an independent melody, harmony and form. The two trials in src/songs.js bypass the shared pool. The waltz has twelve sixteenths per bar. Both use the same instrument banks, audio clock and visual event queue as the jam. Keep their stable songId values for favourites. Older arrangements fall back to the original jam with saved tempo. Check recognition by ear before expanding the catalogue.

## 2.8 listening round

The owner preferred fully recorded nylon guitar and asked to evaluate four instrument families together. The 2.7 baseline is 69513b3. The README maps the five comparison switches to styles. Keep previous winners fixed. Test Soul for the independent piano, clarinet and bass choices, then Blues for guitar and Swing for trumpet. The Synthesised switch affects one instrument only. Check Funk chord levels, fast lead attacks, held bass notes, phone startup and switching under animation load. The owner prefers recorded Swing trumpet and Blues guitar. Recorded electric bass can sound rough. Keep the 2.8 Jazz in G and Swing arrangements as listening references.

## 2.7 nylon guitar

The owner strongly preferred the recorded piano. Keep 2.6.0 (0f4c56d) as the listening reference and try one instrument at a time. Only Bossa nova uses the recorded nylon guitar, with its comparison control shown for that style. Listen for chord balance, upper notes and whether the melody separates from the accompaniment. Check first play on phones as the embedded library grows.

## 2.6 piano comparison

The owner heard a clear improvement from recorded drums but could barely distinguish the bass versions on headphones. Both sources reached the mixer in simulation. Keep the 2.5 bass choices fixed during piano comparisons. In Jazz compare Synthesised, Recorded chords only, then Recorded. The last switch replaces the Jazz tine melody. Preserve the Blues and Swing leads. Compare at normal volume and check startup on phones. Reassess the temporary instrument controls after listening.

## 2.5 upright bass listening trial

Compare Jazz in G at matched volume with recorded drums held constant. Listen for uneven levels between strings, room noise, tuning and whether the pluck distracts from the melody. Commit be23061 is the recorded drum default with the old bass. Keep both banks independent so a failure in one never disables the other. The 12 kHz mono bass buffers are prepared once before scheduling and transposed with playbackRate. Keep electric and sub bass synthesised.

## 2.4 drum comparison

The owner clearly preferred recorded drums. Since 2.4.1 start all eleven styles with recordings and retain synthesis for comparison and fallback.

Keep [2.3.1](https://github.com/renasboy/sound-colour-mood/tree/ef49bf0529236237002bb9643fcaf544026de820) as the stable reference. To roll back the hosted player without changing Git history, run `git show ef49bf0:index.html > rollback.html` and deploy that file as index.html.

The kit is embedded as 24 kHz mono PCM. Prepare all buffers once before scheduling, with synthesis as fallback. No network or decoding in the scheduler. Compare ride balance in Jazz, cross-stick in Bossa nova and synthesised D&B at matched volume. Verify cold starts and live switching on phones before expanding the library.

## 2.3 instrument experiment

The owner found the 2.3 upright bass rough and digital. Other changes were subtle. Keep the 2.2 bass restored in 2.3.1 as the listening reference. Compare 2.2 commit 0b5d233 with 2.3 using the same saved profile and volume. The changes live in synth.js. Short cached buffers must match the start of full samples for pitched sounds. Test tuning, upper register decay and first-play cost before changing the delay line. Preserve equal temperament and avoid continuous background hiss.

## 2.2 decisions

- Choose a profile for each new performance. Another like this excludes the current profile. Keep the profile steady through pattern, scene and melody changes. The six profile IDs in score.js are persistent. Missing IDs use classic for pre-2.2 favourites. Do not repurpose these IDs.
- The profile is applied through voicing, timing, note envelopes, articulation and placement. Keep kick and bass centred. Finish the outgoing beat before changing profiles.
- During full-band Jam or Variations the scheduler tracks the last two lead notes. At bars 8, 40 and 68 of a 96-bar transport cycle, a recent call can trigger one bar of keyboard, bass and drum responses. Original and isolated parts bypass this. The events follow the same visual queue. Preserve the existing transition speed and avoid adding controls.

## 2.1 decisions

- Keep Mood, Style, Scene, Volume and Favourites up front. Another like this keeps the mood, style, scene, key and volume, starts playback and picks a different Auto lead. It changes the progression where possible and retains the special charts for Funk, Swing and Bossa Nova.
- More contains Melody, Pattern, screen wake when available, full help and a preference reset. Tour, Surprise pattern and New mix were removed. The main Surprise me action still changes moods.
- First visit uses Custom, Jazz, Musical Garden, 30% volume, G, Daylight, 112 BPM, 75% warmth, Jam and Auto. Full band and alternating grooves are fixed for new presets. Respect reduced motion. Moods select warmth, key, arrangement, pattern and the style tempo multiplier.
- Only volume and wake are remembered across visits. Reset preferences leaves favourites intact. Restore older favourites with their original hidden settings, including isolated parts. Another like this returns to the full band.
- During playback finishBeat schedules outgoing material before applyMix changes the transport. Drums turn over at the beat, while harmony overlaps briefly. No continuous tempo matching. Compare the same named melody across styles to hear the synthetic lead colours.

## Version 2.0 timing

The scheduler attaches arrangementCue to downbeats for Full band, Auto and either Jam or Variations. receive consumes it on the audio clock. followBand interpolates the existing hat dynamics, which track the rhythm section, and marks the actual opening theme on its return. Switching scenes keeps the musical position. Scene stories still run on their own visit clocks. Preserve reduced motion and single-file deployment.

## Finding things

| File in src | Responsibility |
| --- | --- |
| page.html, style.css | Template, inline favicon, accessible controls and responsive layout |
| score.js | Coefficients, harmony, charts, melodies, arrangement and drum events |
| synth.js | Procedurally generated instrument samples |
| audio.js | Transport, sample cache, room, stereo placement and event queue |
| wake.js | Optional screen wake request and visibility lifecycle |
| controls.js | Playback, selectors, scene navigation and mix changes |
| scenes.js, player.js | Canvas artwork, gestures, frame timing and synchronisation |
| moods.js | Presets, surprise mixes and local favourites |

The build concatenates scripts in a shared scope in the order in build.mjs. Preserve ordering and boundaries. Style indices are shared by HTML, score tables, audio spaces, scene choices and saved settings. Append carefully or migrate saved data. G uses a -5 semitone offset. Check special chart and automatic selection values before changing menus.

## Release checklist

1. Follow the README build and test commands. Tests cover build equality, musical combinations, finite samples, routing, spotlight spacing and wake lifecycle. They use mocks and cannot evaluate sound quality or mobile layout.
2. On a narrow phone and desktop, start playback, pause, resume, switch moods, swipe scenes and exit fullscreen. Check landscape, keyboard focus, reduced motion and blocked storage. Save a mix, reload, restore it and remove it.
3. On HTTPS, check the awake option while playing, paused and returning from another tab. A denied request should leave playback working. Verify audio after an interruption.
4. Compare a fixed Jazz/G mix with the previous release at matched volume on headphones and a phone. Check that the melody stays present in mono. Try a fast bass-heavy style and listen through a melody change and a Jam break.
5. Update the displayed version and changelog for releases. Include the rebuilt index in the same commit as its sources.

## Open questions

Android playback was reported working on 1.0. Test the latest build again. iPhone Safari remains unverified. Friends and family are trying the first release. Ask what they chose first, when they felt like stopping, and which mix they wanted to hear again. Use that feedback to prioritise the next change. Keep 1.0.1 as the listening reference via its commit in the changelog.
