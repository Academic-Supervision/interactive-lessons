"""Generate res/js/audio-timings.js for a lesson: loudness envelopes and word timings.

Usage:
  python scripts/audio_timings.py subjects/<subject>/lessons/<lesson>/res                 # all clips (Parakeet + DP script align + 10ms snap)
  python scripts/audio_timings.py subjects/<subject>/lessons/<lesson>/res --refine        # re-align/snap using existing AUDIO_WORDS (fast)
  python scripts/audio_timings.py subjects/<subject>/lessons/<lesson>/res --no-words      # loudness envelope only (no Parakeet)
  python scripts/audio_timings.py subjects/<subject>/lessons/<lesson>/res --clips id1 ... # re-align only these clips, keep the rest

Writes three globals (read by GuideSpark, AjyalReader, and lesson-player.js):
  window.AUDIO_ENV_HOP = 0.02
  window.AUDIO_ENV     {clip: "..."}          20 ms RMS frames encoded as charCode-48 dBFS (0 loud .. 70 silent).
  window.AUDIO_WORDS   {clip: [{w, s, e}, ...]} spoken words aligned to on-screen tokens (when script exists) and
                                                refined against the 10 ms RMS waveform to trim pause bleed.
"""
import argparse
import difflib
import glob
import json
import math
import os
import re
import shutil
import subprocess
import sys
import tempfile

HF = "hyperframes@0.9.79"
HOP = 0.02
FINE_HOP = 0.01
SR = 16000

try:
    import numpy as np
except ImportError:
    sys.exit("numpy is missing: pip install numpy")

_ONES = ("zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine",
         "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen",
         "eighteen", "nineteen")
_TENS = ("", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety")
_SPELLING_MAP = {
    "metre": "meter", "metres": "meters",
    "kilometre": "kilometer", "kilometres": "kilometers",
    "traveller": "traveler", "travellers": "travelers",
    "colour": "color", "colours": "colors",
    "centre": "center", "centres": "centers",
    "practise": "practice", "favourite": "favorite",
}


def _runtime_env():
    """Return process env with ffmpeg and Windows Node TLS CA configured."""
    env = os.environ.copy()
    if not shutil.which("ffmpeg", path=env.get("PATH")):
        for cand_dir in (
            r"C:\Program Files\ShareX",
            r"C:\ffmpeg\bin",
            r"C:\ProgramData\chocolatey\bin",
            os.path.join(env.get("USERPROFILE", ""), "scoop", "shims"),
        ):
            if os.path.isfile(os.path.join(cand_dir, "ffmpeg.exe")):
                env["PATH"] = cand_dir + os.pathsep + env.get("PATH", "")
                break
    if os.name == "nt":
        opts = env.get("NODE_OPTIONS", "").split()
        if "--use-system-ca" not in opts:
            env["NODE_OPTIONS"] = " ".join([*opts, "--use-system-ca"]).strip()
        env.setdefault("NO_UPDATE_NOTIFIER", "1")
        env.setdefault("npm_config_update_notifier", "false")
    return env


def _ffmpeg_exe(env):
    """Return full path to ffmpeg executable, checking env PATH."""
    return shutil.which("ffmpeg", path=env.get("PATH")) or "ffmpeg"


def decode_pcm(path, env):
    """Decode audio file to 16 kHz mono float32 numpy array."""
    pcm = subprocess.run(
        [_ffmpeg_exe(env), "-v", "error", "-i", path, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"],
        capture_output=True, check=True, env=env,
    ).stdout
    return np.frombuffer(pcm, dtype=np.float32)


def compute_envelopes(x):
    """Return (20ms char-encoded AUDIO_ENV string, 10ms RMS numpy array)."""
    hop20 = int(SR * HOP)
    out = []
    for i in range(len(x) // hop20):
        f = x[i * hop20:(i + 1) * hop20]
        rms = float(np.sqrt(np.mean(f * f))) if len(f) else 0.0
        db = -20 * math.log10(max(rms, 1e-9))
        out.append(chr(48 + int(min(70, max(0, round(db))))))

    hop10 = int(SR * FINE_HOP)
    win = int(SR * HOP)
    n10 = max(1, len(x) // hop10)
    rms10 = np.zeros(n10, dtype=np.float32)
    for i in range(n10):
        lo = max(0, i * hop10 - hop10 // 2)
        hi = min(len(x), lo + win)
        f = x[lo:hi]
        rms10[i] = math.sqrt(float(np.mean(f * f))) if len(f) else 0.0
    return "".join(out), rms10


def _json_tail(text):
    dec = json.JSONDecoder()
    for m in reversed(list(re.finditer(r"(?m)^\s*([\{\[])", text or ""))):
        try:
            obj, _ = dec.raw_decode(text, m.start(1))
            return obj
        except json.JSONDecodeError:
            continue
    return None


def _find_hyperframes_cmd(env):
    """Prefer cached hyperframes.mjs via node.exe (avoids npx overhead), else npx."""
    version = HF.split("@", 1)[1] if "@" in HF else ""
    node_exe = shutil.which("node", path=env.get("PATH"))
    if node_exe:
        roots = []
        if env.get("LOCALAPPDATA"):
            roots.append(os.path.join(env["LOCALAPPDATA"], "npm-cache", "_npx", "*", "node_modules", "hyperframes", "package.json"))
        roots.append(os.path.expanduser("~/.npm/_npx/*/node_modules/hyperframes/package.json"))
        for pat in roots:
            for pkg in glob.glob(pat):
                try:
                    if version and json.load(open(pkg, encoding="utf-8")).get("version") != version:
                        continue
                    mjs = os.path.join(os.path.dirname(pkg), "bin", "hyperframes.mjs")
                    if os.path.isfile(mjs):
                        return [node_exe, mjs]
                except OSError:
                    continue
    exe = shutil.which("npx.cmd", path=env.get("PATH")) or shutil.which("npx", path=env.get("PATH"))
    if not exe:
        raise RuntimeError("npx not found (install Node 22+)")
    return [exe, "-y", HF]


def align_parakeet(path, hf_cmd, env):
    """Run HyperFrames Parakeet ASR on one clip and return raw [{w, s, e}, ...]."""
    with tempfile.TemporaryDirectory() as tmp:
        p = subprocess.run(
            [*hf_cmd, "transcribe", os.path.abspath(path), "--engine", "parakeet", "--json", "-d", tmp],
            capture_output=True, text=True, encoding="utf-8", errors="replace", env=env,
        )
        if p.returncode:
            raise RuntimeError((p.stdout + p.stderr)[-400:])
        info = _json_tail(p.stdout)
        if not isinstance(info, dict) or "transcriptPath" not in info:
            raise RuntimeError("no transcriptPath in hyperframes output")
        raw = json.load(open(info["transcriptPath"], encoding="utf-8"))
    return [
        {"w": w["text"].strip(), "s": round(float(w["start"]), 3), "e": round(float(w["end"]), 3)}
        for w in raw if w.get("text", "").strip()
    ]


def _int_to_words(n):
    if n < 20:
        return [_ONES[n]]
    if n < 100:
        t, r = divmod(n, 10)
        return [_TENS[t]] + ([_ONES[r]] if r else [])
    if n < 1000:
        h, r = divmod(n, 100)
        return [_ONES[h], "hundred"] + (_int_to_words(r) if r else [])
    th, r = divmod(n, 1000)
    return _int_to_words(th) + ["thousand"] + (_int_to_words(r) if r else [])


def _num_to_words(tok):
    if re.fullmatch(r"\d+", tok):
        val = int(tok)
        return _int_to_words(val) if val < 100000 else [tok]
    if re.fullmatch(r"\d+\.\d+", tok):
        a, b = tok.split(".", 1)
        return _num_to_words(a) + ["point"] + [_ONES[int(d)] for d in b]
    return None


def _canon_word(w):
    c = re.sub(r"[^a-z0-9]", "", w.lower())
    return _SPELLING_MAP.get(c, c)


def _expand_token(tok):
    """Expand one display token into normalized spoken word forms."""
    core = tok.strip(".,!?;:\"'()[]{}«»“”‘’")
    if not core:
        return []
    m_range = re.fullmatch(r"(\d+(?:\.\d+)?)\s*[–—-]\s*(\d+(?:\.\d+)?)", core)
    if m_range:
        return (_num_to_words(m_range.group(1)) or [m_range.group(1)]) + ["to"] + (
            _num_to_words(m_range.group(2)) or [m_range.group(2)]
        )
    parts = [p for p in re.split(r"[-–—/]+", core) if p]
    out = []
    for p in parts:
        nw = _num_to_words(p)
        if nw:
            out.extend(nw)
        else:
            cw = _canon_word(p)
            if cw:
                out.append(cw)
    return out or [_canon_word(core)]


def _word_similarity(a, b):
    if a == b:
        return 2.0
    if not a or not b:
        return -2.0
    ratio = difflib.SequenceMatcher(None, a, b).ratio()
    if a.startswith(b) or b.startswith(a):
        ratio = max(ratio, min(len(a), len(b)) / max(len(a), len(b)) + 0.15)
    return (2.2 * ratio - 0.55) if ratio >= 0.55 else -2.0


def align_to_script(asr_words, script_text):
    """Align raw ASR word timings onto exact DOM whitespace tokens via Needleman-Wunsch DP."""
    dom_tokens = [t for t in re.split(r"\s+", script_text.strip()) if t]
    if not dom_tokens or not asr_words:
        return asr_words

    # Expand DOM tokens into spoken sub-words while keeping parent dom_idx
    exp_script = []
    for di, dt in enumerate(dom_tokens):
        subs = _expand_token(dt) or [""]
        for sw in subs:
            exp_script.append((di, sw))

    # Expand ASR tokens similarly (splitting any hyphenated ASR output proportionally)
    exp_asr = []
    for aw in asr_words:
        subs = _expand_token(aw["w"]) or [_canon_word(aw["w"])]
        dur = max(0.0, float(aw["e"]) - float(aw["s"]))
        step = dur / len(subs)
        for k, sw in enumerate(subs):
            exp_asr.append((sw, float(aw["s"]) + k * step, float(aw["s"]) + (k + 1) * step))

    n, m = len(exp_script), len(exp_asr)
    skip_script, skip_asr = -0.8, -0.5
    dp = [[0.0] * (m + 1) for _ in range(n + 1)]
    bt = [[0] * (m + 1) for _ in range(n + 1)]
    for i in range(1, n + 1):
        dp[i][0] = dp[i - 1][0] + skip_script
        bt[i][0] = 1
    for j in range(1, m + 1):
        dp[0][j] = dp[0][j - 1] + skip_asr
        bt[0][j] = 2

    for i in range(1, n + 1):
        sw = exp_script[i - 1][1]
        for j in range(1, m + 1):
            best = dp[i - 1][j - 1] + _word_similarity(sw, exp_asr[j - 1][0])
            op = 0
            u = dp[i - 1][j] + skip_script
            if u > best:
                best, op = u, 1
            l = dp[i][j - 1] + skip_asr
            if l > best:
                best, op = l, 2
            dp[i][j] = best
            bt[i][j] = op

    # Backtrack matched ASR spans per dom_idx
    spans = [[] for _ in dom_tokens]
    i, j = n, m
    while i > 0 or j > 0:
        op = bt[i][j]
        if op == 0:
            di = exp_script[i - 1][0]
            spans[di].append((exp_asr[j - 1][1], exp_asr[j - 1][2]))
            i -= 1
            j -= 1
        elif op == 1:
            i -= 1
        else:
            j -= 1

    # Build aligned word list, interpolating any dropped DOM token smoothly
    aligned = []
    for di, dt in enumerate(dom_tokens):
        if spans[di]:
            s = min(x[0] for x in spans[di])
            e = max(x[1] for x in spans[di])
            aligned.append({"w": dt, "s": s, "e": e, "_matched": True})
        else:
            aligned.append({"w": dt, "s": None, "e": None, "_matched": False})

    max_end = max((float(a["e"]) for a in asr_words), default=0.0)
    idx = 0
    while idx < len(aligned):
        if aligned[idx]["_matched"]:
            idx += 1
            continue
        run_end = idx
        while run_end < len(aligned) and not aligned[run_end]["_matched"]:
            run_end += 1
        t0 = aligned[idx - 1]["e"] if idx > 0 else 0.0
        t1 = aligned[run_end]["s"] if run_end < len(aligned) else max_end
        if t1 < t0:
            t1 = t0
        weights = [max(1, len(aligned[k]["w"])) for k in range(idx, run_end)]
        tot = sum(weights)
        cur = t0
        for k, wt in zip(range(idx, run_end), weights):
            seg = (t1 - t0) * (wt / tot)
            aligned[k]["s"] = cur
            aligned[k]["e"] = cur + seg
            cur += seg
        idx = run_end

    return [{"w": w["w"], "s": round(w["s"], 3), "e": round(w["e"], 3)} for w in aligned]


def refine_words_with_pcm(words, rms10, total_dur):
    """Fix TDT overlaps and snap word [s, e] boundaries to the 10 ms RMS speech envelope."""
    if not words or len(rms10) == 0:
        return words

    # 1) Enforce monotonic non-overlapping ordering before acoustic trimming
    cleaned = [{"w": w["w"], "s": max(0.0, float(w["s"])), "e": max(0.0, float(w["e"]))} for w in words]
    for i, w in enumerate(cleaned):
        if w["e"] < w["s"]:
            w["e"] = w["s"]
        if i + 1 < len(cleaned) and w["e"] > cleaned[i + 1]["s"] and w["s"] < cleaned[i + 1]["s"]:
            w["e"] = cleaned[i + 1]["s"]

    noise_floor = min(float(np.percentile(rms10, 10)), 0.003)
    thr = max(0.0045, noise_floor * 2.5)
    n_frames = len(rms10)
    raw_starts = [w["s"] for w in cleaned]

    CORE_THR = 0.018

    # 2) Pass 1: Trim trailing silence/breath off word ends.
    #    Start at the word's first real speech core (>= CORE_THR, skipping pre-word stop closures
    #    or breaths) and cut at the first >=120 ms silent pause (< thr), or trim trailing < thr tail.
    for i, w in enumerate(cleaned):
        next_s = raw_starts[i + 1] if i + 1 < len(cleaned) else total_dur
        hi = min(w["e"], next_s, total_dur)
        f_start = min(n_frames - 1, max(0, int(w["s"] / FINE_HOP)))
        f_hi = min(n_frames - 1, max(f_start, int(hi / FINE_HOP)))
        safe_hi = max(f_start, f_hi - (3 if i + 1 < len(cleaned) and hi == next_s else 0))

        first_core = None
        for k in range(f_start, safe_hi + 1):
            if rms10[k] >= CORE_THR:
                first_core = k
                break
        if first_core is None:
            for k in range(f_start, safe_hi + 1):
                if rms10[k] >= thr:
                    first_core = k
                    break

        if first_core is not None:
            gap_cut = None
            silent_run = 0
            span = max(1, safe_hi - f_start)
            for k in range(first_core + 1, safe_hi + 1):
                if rms10[k] < thr:
                    silent_run += 1
                    # Cut at a real trailing pause (>=220 ms anywhere after 60 ms of speech,
                    # or >=120 ms once past the first 40% of the word's span).
                    past_onset = (k - silent_run - first_core) >= 6
                    if past_onset and (silent_run >= 22 or (silent_run >= 12 and (k - f_start) >= 0.4 * span)):
                        gap_cut = k - silent_run
                        break
                else:
                    silent_run = 0
            if gap_cut is not None:
                # Only apply a <220 ms internal cut if no strong speech follows inside the word
                if silent_run < 22 and any(rms10[m] >= CORE_THR for m in range(gap_cut + silent_run + 1, safe_hi + 1)):
                    gap_cut = None
            if gap_cut is not None:
                w["e"] = min(hi, max(w["s"] + 0.04, (gap_cut + 1) * FINE_HOP + 0.025))
            else:
                last_voiced = first_core
                for k in range(safe_hi, first_core - 1, -1):
                    if rms10[k] >= thr:
                        last_voiced = k
                        break
                w["e"] = min(hi, max(w["s"] + 0.04, (last_voiced + 1) * FINE_HOP + 0.025))
        else:
            w["e"] = hi

    # 3) Pass 2: Snap quantized 80 ms onsets without jumping across silence into prior speech/breaths
    for i, w in enumerate(cleaned):
        prev_e = cleaned[i - 1]["e"] if i > 0 else 0.0
        gap = w["s"] - prev_e
        f_cur = min(n_frames - 1, max(0, int(w["s"] / FINE_HOP)))
        f_end = min(n_frames - 1, max(f_cur, int(w["e"] / FINE_HOP)))

        if i == 0 or gap >= 0.05 or rms10[f_cur] < thr:
            lo = max(prev_e + (0.015 if i > 0 and gap >= 0.05 else 0.0), w["s"] - 0.20)
            hi = min(w["e"] - 0.04, w["s"] + 0.25)
            f_lo = max(0, int(lo / FINE_HOP))
            f_hi = min(n_frames - 1, max(f_lo, int(hi / FINE_HOP)))

            if rms10[f_cur] >= thr:
                k = f_cur
                while k > f_lo and rms10[k - 1] >= thr:
                    k -= 1
                w["s"] = max(prev_e, k * FINE_HOP - 0.02)
            else:
                # Advance past silence/quiet breath to real speech (>= CORE_THR), then walk back through onset
                first_core = None
                for k in range(f_cur, f_hi + 1):
                    if rms10[k] >= CORE_THR:
                        first_core = k
                        break
                if first_core is not None:
                    k = first_core
                    while k > max(f_lo, f_cur) and rms10[k - 1] >= thr:
                        k -= 1
                    w["s"] = max(prev_e, k * FINE_HOP - 0.02)
                else:
                    for k in range(f_cur, f_hi + 1):
                        if rms10[k] >= thr:
                            w["s"] = max(prev_e, k * FINE_HOP - 0.02)
                            break
        else:
            # Connected speech: nudge only if a clear energy dip (<45% of start frame) lies within +-50 ms
            lo = max(cleaned[i - 1]["s"] + 0.04, w["s"] - 0.05)
            hi = min(w["e"] - 0.04, w["s"] + 0.05)
            f_lo = max(0, int(lo / FINE_HOP))
            f_hi = min(n_frames - 1, max(f_lo, int(hi / FINE_HOP)))
            if f_hi > f_lo and rms10[f_cur] >= thr * 2.0:
                seg = rms10[f_lo:f_hi + 1]
                k_min = f_lo + int(np.argmin(seg))
                if rms10[k_min] < 0.45 * rms10[f_cur]:
                    w["s"] = max(cleaned[i - 1]["s"] + 0.04, k_min * FINE_HOP)
                    if cleaned[i - 1]["e"] > w["s"]:
                        cleaned[i - 1]["e"] = w["s"]

        if w["s"] < prev_e:
            w["s"] = prev_e
        if w["e"] < w["s"] + 0.03:
            w["e"] = min(total_dur, w["s"] + 0.03)

    return [{"w": w["w"], "s": round(w["s"], 3), "e": round(w["e"], 3)} for w in cleaned]


def extract_lesson_scripts(res_dir, env):
    """Extract canonical AjyalReader section scripts from res/js/lesson-data.js when Node is present."""
    data_js = os.path.join(res_dir, "js", "lesson-data.js")
    node_exe = shutil.which("node", path=env.get("PATH"))
    if not os.path.isfile(data_js) or not node_exe:
        return {}
    js = (
        "const fs=require('fs'),vm=require('vm'),c={window:{}};"
        "vm.runInNewContext(fs.readFileSync(process.argv[1],'utf8'),c);"
        "const o={};"
        "for(const s of (c.window.LESSON_DATA?.screens||[])){"
        "for(const sec of (s.readerConfig?.sections||[])){"
        "if(sec.audioId&&Array.isArray(sec.sentences))o[sec.audioId]=sec.sentences.map(x=>x.text).join(' ');"
        "}}console.log(JSON.stringify(o));"
    )
    p = subprocess.run([node_exe, "-e", js, data_js], capture_output=True, text=True, encoding="utf-8", env=env)
    if p.returncode != 0:
        return {}
    try:
        obj = json.loads(p.stdout.strip() or "{}")
        return obj if isinstance(obj, dict) else {}
    except json.JSONDecodeError:
        return {}


def read_existing(js_path):
    env, words = {}, {}
    if os.path.isfile(js_path):
        src = open(js_path, encoding="utf-8").read()
        for name, target in (("AUDIO_ENV", env), ("AUDIO_WORDS", words)):
            m = re.search(r"(?:window|global)\." + name + r"\s*=\s*(\{.*?\});", src, re.S)
            if m:
                target.update(json.loads(m.group(1)))
    return env, words


def main():
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("res", help="lesson res/ folder (contains audio/ and js/)")
    ap.add_argument("--clips", nargs="*", help="only these clip ids (others are kept from the existing file)")
    ap.add_argument("--no-words", action="store_true", help="skip Parakeet word alignment")
    ap.add_argument("--refine", action="store_true", help="re-align/snap using existing AUDIO_WORDS when available")
    ap.add_argument("--scripts", help="optional JSON map of {clipId: canonicalText} for forced script alignment")
    a = ap.parse_args()

    run_env = _runtime_env()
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

    scripts = extract_lesson_scripts(a.res, run_env)
    if a.scripts:
        scripts.update(json.load(open(a.scripts, encoding="utf-8")))

    hf_cmd = None
    words_ok, words_failed = 0, []
    for c in todo:
        path = os.path.join(audio_dir, c + ".mp3")
        pcm = decode_pcm(path, run_env)
        env[c], rms10 = compute_envelopes(pcm)
        total_dur = len(pcm) / SR
        if a.no_words:
            continue
        try:
            raw_words = words.get(c) if (a.refine and isinstance(words.get(c), list)) else None
            if raw_words is None:
                if hf_cmd is None:
                    hf_cmd = _find_hyperframes_cmd(run_env)
                raw_words = align_parakeet(path, hf_cmd, run_env)
            if c in scripts and raw_words:
                raw_words = align_to_script(raw_words, scripts[c])
            words[c] = refine_words_with_pcm(raw_words, rms10, total_dur)
            words_ok += 1
        except Exception as err:  # keep going; the envelope still works
            words_failed.append(c)
            if len(words_failed) == 1:
                print(f"word alignment failed ({c}): {str(err).strip()[:300]}", file=sys.stderr)

    env = {k: env[k] for k in sorted(env) if k in clips}
    words = {k: words[k] for k in sorted(words) if k in clips}

    head = (
        "/* v3: generated by scripts/audio_timings.py — do not edit by hand; re-run after any clip changes.\n"
        "   AUDIO_ENV: loudness envelope, one char per 20 ms frame, value = charCode-48 = dB below full scale (0 loud … 70 silent).\n"
        "   AUDIO_WORDS: spoken words with start/end seconds (Parakeet + DP script align + 10 ms RMS snap). The player uses\n"
        "   them only when the word count matches the words on screen; otherwise it snaps to quiet gaps in AUDIO_ENV. */\n"
    )
    body = (
        f"window.AUDIO_ENV_HOP = {HOP};\n"
        f"window.AUDIO_ENV = {json.dumps(env, separators=(',', ':'))};\n"
        f"window.AUDIO_WORDS = {json.dumps(words, separators=(',', ':'), ensure_ascii=False)};\n"
    )
    os.makedirs(os.path.dirname(js_path), exist_ok=True)
    with open(js_path, "w", encoding="utf-8", newline="\n") as fh:
        fh.write(head + body)
    print(
        f"{js_path}: {len(env)} envelopes, {len(words)} word lists "
        f"(aligned now: {words_ok}, failed: {len(words_failed)}{', skipped' if a.no_words else ''})"
    )
    if words_failed:
        print("not aligned: " + ", ".join(words_failed), file=sys.stderr)


if __name__ == "__main__":
    main()
