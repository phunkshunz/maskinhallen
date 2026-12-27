# FUKT 2.5.0 · MASKINHALLEN

**Insert FUKT on a stereo loop, instrument, or mix bus.** It is an audio effect, not a synth. Begin at a conservative monitoring level; use Mix, Bass Lock and Bass Guard to keep the kick and sub stable. The 4× filtered processing path reports 8 samples of latency to the host, so the dry path is sample-exact after delay compensation. Existing preset indices and parameter IDs are retained; the corrected signal path may sound slightly different from 2.4.0.

## First movement

1. Choose a Factory category or Classic Circuits and browse using the arrows.
2. Switch Filter 1 and Filter 2 on/off, select Ladder, Diode, Scream, Sweep, Comb, Vocal or Ring, and adjust Cutoff, Resonance, Morph.
3. Choose Series, Parallel, Stereo or Split. The central lines separately measure the current filters' small-signal impulse responses at the actual sample rate; they are not a spectrum or a complete feedback/mix transfer curve. Ring is time-varying. Drag a modulation source onto the response display to modulate both cutoffs.
4. Raise Grit gradually. Before/Loop/After chooses its position; Warm, Hard, Fold or Bit changes its character. Feedback is bounded, but high resonance and sustained feedback can still be intense. Use Bass Guard/Lock, Kick Rules, Tail and gain comparison to maintain control.
5. The right-hand Mix, Width and Output controls shape the wet result. The protected low band bypasses wet gain, width/pan and the wet ceiling. Gain Match measures input and wet levels over time and compensates within approximately ±3 dB; it is not automatic mastering.

## Rhythm and modulation

The Rhythm panel contains three Euclidean lanes. Set Steps, Hits, Rotation, Rate and Decay independently. Use Magic for deterministic small pattern changes. In Motion, LFOs can run free or sync from sixteenths to 32 bars. Select the rising Build shape and 1× for a movement that runs once from the actual transport start or seek and holds at the end. Expected DAW loop wraps do not restart a one-shot or clear the feedback tail. Free clock continues while the DAW is stopped. The stepped sequencer, kick detector and envelope follower are additional modulation sources.

Drag a source tile onto a compatible knob; the coloured arc identifies the connection. MOD MATRIX lists editable source, destination and amount slots. Use the named section dice or SPARK for variations; LOCK DICE protects selected sections. The global dice preserve output and bass safety settings. Undo restores the previous parameter and B state.

## Full edition: dub and XY glide

Dub Return routes echoes back through the filters. Choose a musical delay division and adjust tone and return amount. Freeze holds the captured echo tail; unfreeze before stopping a long experiment. The Tail grid can trim ordinary echo/feedback before a chosen beat or bar boundary; Freeze is deliberately sustained. For XY Glide, store the current sound as B, adjust the live A controls, then move horizontally to glide between A and B and vertically to change modulation depth. Swap A/B or choose New B; the section locks protect the corresponding randomization.

## Save and share

Full: 348 factory programs (300 original indices, 48 new Classic Circuits). Lite: 116 accessible programs, based on the original DJ-SVEP and PUMP categories plus the related Classic Circuits additions. SAVE writes a named local `.fuktpreset` into a user bank. BANK imports/exports a `.fuktbank` of named states. Imported folders appear as Installed, without replacing an existing bank. Presets contain only known plug-in state parameters, not activation keys. Use the same edition for compatible paid-only states. DAW sessions continue to store the complete plug-in state.

## Lite vs full

FUKT Lite is free with a distinct native plug-in identity; no license needed. The existing Lite restrictions are retained: Dub Return/Freeze and XY Glide are locked, as are four paid factory categories. The filter quality, low-end protection, rhythm, motion and modulation improvements are shared. NAV cannot re-enable paid dub processing in Lite.

Full requires a valid existing FUKT or eligible Maskinhallen bundle key. It passes audio unchanged while unlicensed. Both editions: Mac universal VST3/AU/CLAP, Windows x64 VST3/CLAP, Linux x64 VST3/CLAP. Unpack the selected format ZIP and follow its included installation instructions; restart/rescan your host. Actual DAW listening and host-specific behavior remain dependent on your setup.
