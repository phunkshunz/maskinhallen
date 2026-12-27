# MASKINHALLEN: STÄLLVERKET 1.1.6
Phunkshunz Audio | Arrangement engine

STÄLLVERKET links instances on your DAW tracks through one central arrangement engine. It shapes already-looping source tracks into intro, groove, break, build, drop and outro sections. Your source clips are not moved or restarted, and the engine follows your DAW tempo.

## Install
Extract this package and read the enclosed INSTALL.txt before proceeding. This download contains the selected plug-in for the platform named on the download. Choose the matching package for your system and host; a host must support the supplied plug-in format. Rescan your plug-ins if necessary. Test in your own host before relying on it in an important project. Keep the included third-party notices and license terms.

## License and formats
Use your valid existing STÄLLVERKET license or eligible Maskinhallen bundle key. No keys are included in these downloads. The supplied separate format ZIPs are macOS VST3, CLAP and AU, Windows VST3 and CLAP, and Linux VST3 and CLAP.

## Connect your tracks
1. Place STÄLLVERKET at the end of each channel that should participate (kick, bass, hats, synth, percussion, atmosphere or loops).
2. Keep the linked instances in the **same plug-in process**. In Bitwig, use Settings > Plug-ins > Plug-in hosting mode: Together or By manufacturer. Other hosts may behave differently.
3. The first instance becomes CENTRAL; other instances take the next free channel slot (up to 16 channel positions total). Use one CENTRAL per project.
4. Choose a channel role manually or use AUTO, which listens for four bars and assigns a role. ORÖRD (untouched) passes the channel through. When using CENTRAL on the master, select ORÖRD.
5. Start your DAW transport with source clips looping. The engine alters participation and selected effects while the source clips remain in place.

## CENTRAL arrangement
The timeline shows upcoming sections and each channel's activity. ARRANGE builds a form using the selected source channels; ARRANGE LOOP repeats the chosen form. Without loop mode, the arrangement ends after the outro. Choose a template or custom section lengths, and use energy, variation, break depth and build length to shape the arrangement. Use the channel depth control to determine how strongly the engine affects that channel.

BREAK NOW, BUILD NOW and DROP NOW request a change at the next bar; HOLD keeps the current section until RELEASE. Randomize a seed for a different arrangement within the selected template. Switch modes while the transport is stopped if possible.

## Movement, performance and channel effects
The controls include filter movement, variation, transition smoothness, breathing before a drop, dub throws, pump timing and pressure. CLEAN is the default for new instances; ARRANGE uses its clean mode. Select which effects are allowed per channel in the FX menu, and choose a suitable depth. Reveal lets selected non-kick/bass/untouched channels progressively open fragments of the existing loop; choose a source loop length and rhythmic order. Listen and check output levels in your own project.

## Advanced workflow
- The curve can shape energy across a longer arrangement.
- Reference analysis is intended for steady 4/4: it estimates phrase and section structure, storing the resulting form rather than copying the reference audio or changing project tempo. Uncertain references leave the selected form unchanged.
- MIDI OUT sends section markers on MIDI channel 16; the MIDI export can represent sections and per-channel activity. Host MIDI routing differs.
- Custom arrangement templates may be saved and recalled. Use copy template to start from an existing form.
- Older projects may retain older modes; avoid changing existing projects without a backup.

## Support
Product information and contact: https://phunkshunzaudio.se/
Installation instructions and third-party notices are included in this package.
