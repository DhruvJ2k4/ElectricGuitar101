# Real-guitar check for the listening code (W1)

Scores our pitch detectors against GuitarSet (Xi et al. 2018, CC BY 4.0): 180 solo takes by
real players, with pitch labelled per string from a hexaphonic pickup. Nothing here ships in the app.

1. Download from Zenodo record 3371780: `annotation.zip`, `audio_mono-pickup_mix.zip`, `audio_mono-mic.zip`.
   Unzip into `/tmp/gset/ann`, `/tmp/gset/audio_mono-pickup_mix`, `/tmp/gset/audio_mono-mic`.
2. `python3 scripts/audio-eval/truth.py` builds `/tmp/gset/truth.json`: 10 ms frames where exactly
   one string is sounding, away from note starts and ends.
3. `EVAL=1 npx vitest run app/lab/_dsp/realguitar.test.ts` scores ours and pitchy, writes
   `docs/audio/w1-real-guitar.json`.
4. Optional reference: `pip install librosa soundfile`, then
   `python3 scripts/audio-eval/librosa_eval.py pickup audio_mono-pickup_mix _mix.wav 24`
   (and `mic audio_mono-mic _mic.wav 24`). Re-run step 3 with `TRACKS_JSON=/tmp/gset/librosa-pickup.json OUT=...`
   to score ours on the same 24 takes.
