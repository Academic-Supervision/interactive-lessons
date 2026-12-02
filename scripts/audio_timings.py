"""Generate res/js/audio-timings.js for a lesson: the data that lights up words as they are spoken.

Usage:
  python scripts/audio_timings.py lessons/<lesson>/res              # every clip in res/audio/*.mp3
  python scripts/audio_timings.py lessons/<lesson>/res --no-words   # loudness envelope only (no Parakeet)
  python scripts/audio_timings.py lessons/<lesson>/res --clips ccq_1 ccq_2   # re-align only these clips, keep the rest

Writes two maps (the player reads both; see wordStartTimes in lesson-player.js):
  window.AUDIO_ENV   {clip: "..."}  one char per 20 ms frame, value = charCode-48 = dB below full scale (0 loud … 70 silent).
                                    16 kHz mono RMS, identical to the v2 file.
  window.AUDIO_WORDS {clip: [{w, s, e}, ...]}  spoken words with start/end seconds, from Parakeet
                                    (`hyperframes transcribe --engine parakeet`, the aligner used by the video-explainer skill).
The player uses AUDIO_WORDS only when its word count equals the words shown on screen; otherwise it falls back to AUDIO_ENV.
If Parakeet is not installed or fails, the script keeps the clip's earlier AUDIO_WORDS entry (if any) and still writes AUDIO_ENV.

Needs: ffmpeg on PATH, numpy. For word alignment: Node 22+ and `npx -y hyperframes@0.9.79 models install parakeet` once.
"""
import argparse, glob, json, math, os, re, shutil, subprocess, sys, tempfile

HF = "hyperframes@0.9.79"  # same version the video-explainer skill pins
HOP = 0.02
SR = 16000

try:
    import numpy as np
except ImportError:
    sys.exit("numpy is missing: pip install numpy")


def envelope(path):
    pcm = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"],
                         capture_output=True, check=True).stdout
    x = np.frombuffer(pcm, dtype=np.float32)
    hop = int(SR * HOP)
    out = []
    for i in range(len(x) // hop):
        f = x[i * hop:(i + 1) * hop]
        rms = float(np.sqrt(np.mean(f * f))) if len(f) else 0.0
        db = -20 * math.log10(max(rms, 1e-9))
        out.append(chr(48 + int(min(70, max(0, round(db))))))
    return "".join(out)


def _json_tail(text):
    dec = json.JSONDecoder()
    for m in reversed(list(re.finditer(r"(?m)^\s*([\{\[])", text or ""))):
        try:
            obj, _ = dec.raw_decode(text, m.start(1))
            return obj
        except json.JSONDecodeError:
            continue
    return None


def _npx():
    exe = shutil.which("npx") or shutil.which("npx.cmd")
    if not exe:
        raise RuntimeError("npx not found (install Node 22+)")
    return exe


def align(path):
    with tempfile.TemporaryDirectory() as tmp:
        p = subprocess.run([_npx(), "-y", HF, "transcribe", os.path.abspath(path), "--engine", "parakeet", "--json", "-d", tmp],
                           capture_output=True, text=True, encoding="utf-8", errors="replace")
        if p.returncode:
            raise RuntimeError((p.stdout + p.stderr)[-400:])
        info = _json_tail(p.stdout)
        if not isinstance(info, dict) or "transcriptPath" not in info:
            raise RuntimeError("no transcriptPath in hyperframes output")
        raw = json.load(open(info["transcriptPath"], encoding="utf-8"))
    return [{"w": w["text"].strip(), "s": round(float(w["start"]), 3), "e": round(float(w["end"]), 3)}
            for w in raw if w.get("text", "").strip()]


def read_existing(js_path):
    env, words = {}, {}
    if os.path.isfile(js_path):
        src = open(js_path, encoding="utf-8").read()
        for name, target in (("AUDIO_ENV", env), ("AUDIO_WORDS", words)):
            m = re.search(r"window\." + name + r"\s*=\s*(\{.*?\});\s*$", src, re.S | re.M)
            if m:
                target.update(json.loads(m.group(1)))
    return env, words


def main():
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("res", help="lesson res/ folder (contains audio/ and js/)")
    ap.add_argument("--clips", nargs="*", help="only these clip ids (others are kept from the existing file)")
    ap.add_argument("--no-words", action="store_true", help="skip Parakeet word alignment")
    a = ap.parse_args()

    audio_dir = os.path.join(a.res, "audio")
    js_path = os.path.join(a.res, "js", "audio-timings.js")
    clips = sorted(os.path.splitext(os.path.basename(p))[0] for p in glob.glob(os.path.join(audio_dir, "*.mp3")))
    if not clips:
        sys.exit(f"no mp3 clips in {audio_dir}")
    env, words = read_existing(js_path)
    todo = a.clips if a.clips else clips
    missing = [c for c in todo if c not in clips]
    if missing:
        sys.exit("unknown clip ids: " + ", ".join(missing))

    words_ok, words_failed = 0, []
    for c in todo:
        path = os.path.join(audio_dir, c + ".mp3")
        env[c] = envelope(path)
        if a.no_words:
            continue
        try:
            words[c] = align(path)
            words_ok += 1
        except Exception as err:  # keep going; the envelope still works
            words_failed.append(c)
            if len(words_failed) == 1:
                print(f"word alignment failed ({c}): {str(err).strip()[:300]}", file=sys.stderr)
    env = {k: env[k] for k in sorted(env) if k in clips}
    words = {k: words[k] for k in sorted(words) if k in clips}

    head = ("/* v3: generated by scripts/audio_timings.py — do not edit by hand; re-run after any clip changes.\n"
            "   AUDIO_ENV: loudness envelope, one char per 20 ms frame, value = charCode-48 = dB below full scale (0 loud … 70 silent).\n"
            "   AUDIO_WORDS: spoken words with start/end seconds (Parakeet). The player uses them only when the word count\n"
            "   matches the words on screen; otherwise it snaps to quiet gaps in AUDIO_ENV. */\n")
    body = (f"window.AUDIO_ENV_HOP = {HOP};\n"
            f"window.AUDIO_ENV = {json.dumps(env, separators=(',', ':'))};\n"
            f"window.AUDIO_WORDS = {json.dumps(words, separators=(',', ':'), ensure_ascii=False)};\n")
    os.makedirs(os.path.dirname(js_path), exist_ok=True)
    with open(js_path, "w", encoding="utf-8", newline="\n") as fh:
        fh.write(head + body)
    print(f"{js_path}: {len(env)} envelopes, {len(words)} word lists "
          f"(aligned now: {words_ok}, failed: {len(words_failed)}{', skipped' if a.no_words else ''})")
    if words_failed:
        print("not aligned: " + ", ".join(words_failed), file=sys.stderr)


if __name__ == "__main__":
    main()
