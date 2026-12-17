#!/usr/bin/env bash
set -euo pipefail

# Inspect a rendered video for review: contact sheet, cuts and shot lengths, a frame strip around
# every cut and every given beat boundary, and a report of format and loudness.
# Usage: inspect.sh <video> <out-dir> [beat-times]
# beat-times: the boundaries between beats as comma-separated seconds, e.g. 2,4,6.5, each strictly
# between 0 and the video's duration.
# Writes sheet.jpg, cuts.txt, transitions/cut-NN_<time>s.jpg, transitions/beat-NN_<time>s.jpg and
# report.txt; prints the report. Scratch files live in <out-dir>/.work, removed on exit.

fail() {
  printf 'inspect: %s\n' "${1}" >&2
  exit 1
}

# Scene score above which a frame counts as a cut. Cross-dissolves and morphs stay below it, so
# the shot lengths are minimums.
scene_threshold=0.2
# Cuts closer than this merge into one, so a flash or a two-step change reads as one cut.
merge_gap=0.15
# Seconds of frames on each side of a cut or beat boundary in its strip.
strip_side=0.3

[[ "${#}" -eq 2 || "${#}" -eq 3 ]] || fail 'usage: inspect.sh <video> <out-dir> [beat-times]'
video="${1}"
out_dir="${2}"
beat_times="${3-}"
number='[0-9]+(\.[0-9]+)?'
if [[ "${#}" -eq 3 ]] && ! [[ "${beat_times}" =~ ^${number}(,${number})*$ ]]; then
  fail "beat times must be comma-separated seconds, e.g. 2,4,6.5 (got '${beat_times}')"
fi

for tool in ffmpeg ffprobe python3; do
  command -v "${tool}" >/dev/null 2>&1 || fail "${tool} is not installed"
done
[[ -f "${video}" ]] || fail "video ${video} not found"

mkdir -p "${out_dir}/transitions"
work="${out_dir}/.work"
rm -rf "${work}"
mkdir "${work}"
cleanup() { rm -rf "${work}"; }
trap cleanup EXIT
# Heredocs and any tool's scratch files go in the work dir, never the system temp dir.
export TMPDIR="${work}"

probe="${work}/probe.json"
ffprobe -v error -show_streams -show_format -of json "${video}" > "${probe}" 2>/dev/null ||
  fail "ffprobe cannot read ${video}"
# One video and one audio stream for every measurement and the report: the default one, else
# the first. ffmpeg's own pick can differ, so every call maps these by index.
read -r duration video_index audio_index <<< "$(python3 -c '
import json, sys
data = json.load(open(sys.argv[1]))
def pick(kind):
    streams = [s for s in data.get("streams", []) if s.get("codec_type") == kind]
    default = [s for s in streams if s.get("disposition", {}).get("default")]
    return (default or streams or [{"index": "none"}])[0]["index"]
if pick("video") == "none":
    sys.exit(1)
print(float(data["format"]["duration"]), pick("video"), pick("audio"))
' "${probe}")" || fail "${video} has no video stream or no duration"
[[ -n "${video_index}" ]] || fail "${video} has no video stream or no duration"

# Beat boundaries, one per line as %.2f, each strictly between 0 and the duration.
if [[ -n "${beat_times}" ]]; then
  python3 - "${beat_times}" "${duration}" > "${work}/beats.txt" <<'PY' || exit 1
import sys

times, duration = sys.argv[1].split(","), float(sys.argv[2])
for t in times:
    if not 0 < float(t) < duration:
        sys.exit(f"inspect: beat time {t} s must be strictly between 0 and {duration:.2f} s "
                 "(boundaries between beats only, not the start or end)")
    print(f"{float(t):.2f}")
PY
else
  : > "${work}/beats.txt"
fi

# Sheet: 24 frames, each from the middle of an equal slice of the video, tiled 6 by 4.
for i in $(seq 0 23); do
  at="$(python3 -c "print(${duration} * (${i} + 0.5) / 24)")"
  sample="${work}/sheet-$(printf '%02d' "${i}").jpg"
  # A seek past the last frame's timestamp writes nothing (and fails on newer ffmpeg), so the
  # sample falls back to the selected stream's last decoded frame, which audio that outlasts the
  # video can't push out of reach the way a seek from the container's end can.
  ffmpeg -nostdin -v quiet -ss "${at}" -i "${video}" -map "0:${video_index}" -frames:v 1 \
    -vf 'scale=480:-2' -q:v 3 "${sample}" || true
  if [[ ! -s "${sample}" ]]; then
    if [[ ! -s "${work}/last.jpg" ]]; then
      ffmpeg -nostdin -v error -y -i "${video}" -map "0:${video_index}" \
        -vf 'scale=480:-2' -q:v 3 -update 1 "${work}/last.jpg" || true
    fi
    [[ -s "${work}/last.jpg" ]] || fail "cannot read a frame at ${at}s"
    cp "${work}/last.jpg" "${sample}"
  fi
done
ffmpeg -nostdin -v error -y -framerate 1 -i "${work}/sheet-%02d.jpg" \
  -vf 'tile=6x4:margin=8:padding=8:color=gray' -frames:v 1 -q:v 3 "${out_dir}/sheet.jpg" ||
  fail 'cannot build the contact sheet'

# Cuts: scene detection, then merged and measured in python3 so a video with no cut still works.
ffmpeg -nostdin -v info -i "${video}" -map "0:${video_index}" \
  -vf "select='gt(scene,${scene_threshold})',showinfo" -f null - 2> "${work}/scenes.log" ||
  fail 'scene detection failed'
python3 - "${work}/scenes.log" "${duration}" "${merge_gap}" > "${out_dir}/cuts.txt" <<'PY'
import re, sys

log, duration, gap = sys.argv[1], float(sys.argv[2]), float(sys.argv[3])
raw = sorted(float(m) for m in re.findall(r"pts_time:([0-9.]+)", open(log).read()))
cuts = []
for t in raw:
    if 0 < t < duration and (not cuts or t - cuts[-1] >= gap):
        cuts.append(t)
edges = [0.0] + cuts + [duration]
print("# cuts (s)")
for t in cuts:
    print(f"{t:.2f}")
print("# shots: start end length (s)")
for start, end in zip(edges, edges[1:]):
    print(f"{start:.2f} {end:.2f} {end - start:.2f}")
PY

# Strips: frames every 0.1 s from 0.3 s before a time to 0.3 s after it, left to right, so the
# middle tile is the time itself once it is 0.3 s in. Every strip is from this run.
strip() {
  local kind="${1}" index="${2}" at="${3}" start span
  start="$(python3 -c "print(max(0.0, ${at} - ${strip_side}))")"
  span="$(python3 -c "print(${at} + ${strip_side} + 0.05 - ${start})")"
  ffmpeg -nostdin -v error -y -ss "${start}" -i "${video}" -t "${span}" -map "0:${video_index}" \
    -vf 'fps=10,scale=320:-2,tile=7x1:margin=4:padding=4:color=gray' -frames:v 1 -q:v 3 \
    "${out_dir}/transitions/${kind}-$(printf '%02d' "${index}")_${at}s.jpg" ||
    fail "cannot build the strip for the ${kind} at ${at}s"
}
rm -f "${out_dir}"/transitions/cut-*.jpg "${out_dir}"/transitions/beat-*.jpg
index=0
while IFS= read -r cut; do
  index=$((index + 1))
  strip cut "${index}" "${cut}"
done < <(sed -n '/^# cuts/,/^# shots/{/^[0-9]/p;}' "${out_dir}/cuts.txt")
index=0
while IFS= read -r beat; do
  index=$((index + 1))
  strip beat "${index}" "${beat}"
done < "${work}/beats.txt"

# Loudness: EBU R128 integrated loudness and true peak from the summary block.
if [[ "${audio_index}" != 'none' ]]; then
  ffmpeg -nostdin -v info -i "${video}" -map "0:${audio_index}" -af 'ebur128=peak=true' -f null - 2> "${work}/loudness.log" ||
    fail 'loudness measurement failed'
else
  : > "${work}/loudness.log"
fi

python3 - "${probe}" "${work}/loudness.log" "${out_dir}/cuts.txt" "${video}" "${video_index}" \
  "${audio_index}" > "${out_dir}/report.txt" <<'PY'
import json, re, sys

probe, loudness_log, cuts_file, video, video_index, audio_index = sys.argv[1:7]
data = json.load(open(probe))
streams = {str(s["index"]): s for s in data["streams"]}
v = streams[video_index]
a = streams.get(audio_index)
num, den = (int(x) for x in v.get("avg_frame_rate", "0/1").split("/"))
fps = num / den if den else 0.0

lines = [
    f"file: {video}",
    f"duration: {float(data['format']['duration']):.2f} s",
    f"resolution: {v.get('width')}x{v.get('height')}",
    f"fps: {fps:.3f}".rstrip("0").rstrip("."),
    f"codec: {v.get('codec_name')} ({v.get('profile', 'unknown profile')})",
    f"pixel format: {v.get('pix_fmt')}",
]

with open(video, "rb") as f:
    head = f.read(1 << 20)
moov, mdat = head.find(b"moov"), head.find(b"mdat")
if moov != -1 and (mdat == -1 or moov < mdat):
    lines.append("faststart: yes (moov before mdat)")
else:
    lines.append("faststart: no")

if a is None:
    lines.append("audio: none (no audio stream)")
else:
    lines.append(f"audio: {a.get('codec_name')}, {a.get('sample_rate')} Hz, {a.get('channels')} ch")
    summary = open(loudness_log).read().rpartition("Summary:")[2]
    integrated = re.search(r"I:\s+(-?[0-9.]+|-inf) LUFS", summary)
    peak = re.search(r"True peak:\s+Peak:\s+(-?[0-9.]+|-inf) dBFS", summary)
    value = integrated.group(1) if integrated else "unmeasured"
    if value in ("-inf", "unmeasured") or float(value) <= -70:
        lines.append(f"integrated loudness: {value} LUFS (silent: nothing above the -70 LUFS gate)")
    else:
        lines.append(f"integrated loudness: {value} LUFS")
    lines.append(f"true peak: {peak.group(1) if peak else 'unmeasured'} dBTP")

shots = []
section = None
for line in open(cuts_file):
    if line.startswith("#"):
        section = line
    elif "shots" in (section or "") and line.strip():
        shots.append(float(line.split()[2]))
lines += [
    f"shots: {len(shots)}",
    f"shortest shot: {min(shots):.2f} s",
    f"longest shot: {max(shots):.2f} s",
    f"mean shot: {sum(shots) / len(shots):.2f} s",
]
print("\n".join(lines))
PY

cat "${out_dir}/report.txt"
