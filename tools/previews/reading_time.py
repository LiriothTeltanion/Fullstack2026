"""Add reading time to a preview without re-encoding any image.

Usage: python tools/previews/reading_time.py <input.webp> <first-cut.webp> <output.webp>
Only new output paths are accepted. A fresh recording may use shorter delays
than the first cut. Preserve its pointer motion; put most extra time into
the opening, natural holds and visible result, not a frozen tail.
"""

from pathlib import Path
import sys


def timeline(data: bytes) -> dict[int, int]:
    if data[:4] != b"RIFF" or data[8:12] != b"WEBP" or int.from_bytes(data[4:8], "little") + 8 != len(data):
        raise ValueError("Invalid WebP header")
    delays = {}
    start = 12
    while start + 8 <= len(data):
        size = int.from_bytes(data[start + 4:start + 8], "little")
        if data[start:start + 4] == b"ANMF":
            tick = start + 20
            duration = int.from_bytes(data[tick:tick + 3], "little")
            if size < 16 or not duration:
                raise ValueError("Invalid animation frame")
            delays[tick] = duration
        start += 8 + size + (size % 2)
    if start != len(data) or len(delays) < 2:
        raise ValueError("Incomplete animation")
    return delays


def extend(recording: bytes, original: bytes) -> bytes:
    delays = timeline(recording)
    previous = sum(timeline(original).values())
    target = max(10_000, previous + 1_500, sum(delays.values()))
    # Some takes originally used up to seven seconds on one final frame.
    # Share spare time between the introduction, interactions and results.
    # With very few frames the smallest possible cap is the mean delay.
    limit = max(3_500, (target + len(delays) - 1) // len(delays))
    timed = {k: min(ms, limit) for k, ms in delays.items()}
    weights = {k: min(ms, 700) for k, ms in timed.items()}
    first = next(iter(timed))
    weights[first] = max(300, weights[first])
    while (remaining := target - sum(timed.values())) > 0:
        active = [k for k in weights if timed[k] < limit]
        total = sum(weights[k] for k in active)
        seen = added = 0
        for offset in active:
            seen += weights[offset]
            boundary = round(remaining * seen / total)
            timed[offset] = min(limit, timed[offset] + boundary - added)
            added = boundary
    data = bytearray(recording)
    for offset, duration in timed.items():
        data[offset:offset + 3] = duration.to_bytes(3, "little")
    if sum(timeline(data).values()) != target:
        raise ValueError("Unexpected playback duration")
    return bytes(data)


if __name__ == "__main__":
    source, baseline, output = map(Path, sys.argv[1:])
    timed = extend(source.read_bytes(), baseline.read_bytes())
    with output.open("xb") as target_file:
        target_file.write(timed)
