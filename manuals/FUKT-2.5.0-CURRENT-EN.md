# FUKT XL 2.5.0 — USER MANUAL

Phunkshunz Audio · Maskinhallen

FUKT XL is the full edition. Your host and the existing download files identify it as **FUKT**; the marketing label does not change the native plug-in identity. This edition requires a valid existing FUKT or eligible Maskinhallen bundle key. It passes audio unchanged while unlicensed. No activation key is included in these ZIPs.

You get 348 factory programs (300 original indices and 48 Classic Circuits), full modulation, Dub Return/Freeze and XY Glide.

## First movement

1. Insert the plugin on a stereo loop, instrument or mix bus. Start at a conservative monitoring level. It is an audio effect, not a synth.
2. Choose a Factory category or Classic Circuits and browse with the arrows. Switch Filter 1 and Filter 2 on/off; choose Ladder, Diode, Scream, Sweep, Comb, Vocal or Ring. Adjust Cutoff, Resonance and Morph.
3. Choose Series, Parallel, Stereo or Split. The central lines separately measure the current filters’ small-signal impulse responses at the actual sample rate, not a spectrum or full feedback/mix transfer curve. Ring is time-varying. Drag a modulation source onto the response display to modulate both cutoffs.
4. Raise Grit gradually. Before/Loop/After chooses its position; Warm, Hard, Fold or Bit changes its character. High resonance and sustained feedback can still be intense. Use Bass Guard/Lock, Kick Rules, Tail and gain comparison to maintain control.
5. Mix, Width and Output shape the wet result. The protected low band bypasses wet gain, width/pan and wet ceiling. Gain Match measures input and wet levels over time and compensates within approximately ±3 dB; it is not automatic mastering. The 4× filtered processing path reports 8 samples of latency to the host, so the dry path is sample-exact after delay compensation.

## Rhythm and modulation

The Rhythm panel contains three Euclidean lanes. Set Steps, Hits, Rotation, Rate and Decay independently. Use Magic for deterministic small pattern changes. In Motion, LFOs can run free or sync from sixteenths to 32 bars. Select the rising Build shape and 1× for movement once from actual transport start or seek, then hold. Expected DAW loop wraps do not restart a one-shot or clear the feedback tail. Free clock continues while the DAW is stopped. The stepped sequencer, kick detector and envelope follower are additional modulation sources.

Drag a source tile onto a compatible knob; the coloured arc identifies the connection. MOD MATRIX lists editable source, destination and amount slots. Use section dice or SPARK for variations; LOCK DICE protects selected sections. Global dice preserve output and bass safety settings. Undo restores the previous parameter and B state.

## Installation and compatibility

Choose one separate format ZIP: macOS universal (Intel and Apple Silicon) VST3, CLAP or AU; Windows x64 VST3 or CLAP; Linux x64 VST3 or CLAP. Unpack it and follow the included README/installer instructions; restart or rescan your compatible host. Respect your host’s plug-in format and system requirements. Host-specific behavior and listening depend on your setup. Existing preset indices and parameter IDs are retained; the corrected signal path may differ slightly in sound from 2.4.0.

## Dub and XY glide

Dub Return routes echoes back through the filters. Choose a musical delay division and adjust tone and return amount. Freeze holds the captured echo tail; unfreeze before stopping a long experiment. The Tail grid can trim ordinary echo/feedback before a chosen beat or bar boundary; Freeze is deliberately sustained. For XY Glide, store the current sound as B, adjust the live A controls, then move horizontally to glide between A and B and vertically to change modulation depth. Swap A/B or choose New B; section locks protect the corresponding randomization.

## Save and share

SAVE writes a named local `.fuktpreset` into a user bank. BANK imports/exports named `.fuktbank` states. Imported folders appear as Installed without replacing existing banks. Presets contain known plug-in state parameters, not activation keys. DAW sessions continue to store complete plug-in state. Use the same edition for compatible paid-only states.
