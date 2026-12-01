#!/usr/bin/env python3
"""
Two videos in one frame, one after the other, as one seamless loop
(2026-12-01, the author's asking), for /making (`components/making-page.tsx`):

  - II — Treat: the water jet cleaning the plank (TREATMENT.MOV, seconds 4–10,
    the author's cut), then the fire (MVI_5159.MOV, the clip the page had):
        making-treat.mp4        1600 × 676 (the fire's frame, as before)
        making-treat-phone.mp4  640 × 800
  - VI — Print and CNC: the 3D print timelapse (as the page had it: its frames
    38–172 and the finished figure held 1.2 s), then the CNC carving
    (CNC.MOV, played 3 times faster):
        making-print-cnc.mp4        1600 × 800 (the print's frame, as before)
        making-print-cnc-phone.mp4  640 × 800

    python3 scripts/making-pairs.py "<TREATMENT.MOV>" "<MVI_5159.MOV>" \
        "<Making - 3d print timelapse.mp4>" "<CNC.MOV>"

Each file is A then B then A again with no seam: A from `d` on, dissolving into
B over `d`, B dissolving into A's first `d`; the browser's own loop then takes
up A where the dissolve left it. Each pair at one frame size and rate, so the
frames keep the proportion the page had for them.

The water jet was filmed from above with the phone upright (the plank running
up the picture). On a computer it is taken as the sensor saw it, the plank
lying across the frame as the fire's does, and cut to the fire's 1920 × 810
from y 135; on a phone it stays upright, cut 4:5 (1080 × 1350 from y 400,
where the jet runs). The fire is mirrored in the file (the page showed it
mirrored, with CSS, until this day); the jet is as shot. No sound. Each
gets a still of its first frame for the poster.
"""
import subprocess
import sys
from pathlib import Path

OUT = Path(__file__).resolve().parent.parent / "public" / "videos"


def run(*args: str) -> None:
    subprocess.run(["ffmpeg", "-v", "error", "-y", *args], check=True)


def pair(name: str, a_in: list[str], a_chain: str, a_len: float, b_in: list[str], b_chain: str, b_len: float,
         d: float, fps: str, crf: int) -> None:
    """A (its input args and filter chain, `a_len` s long) and B, looped A → B → A, dissolves of `d` s."""
    a1 = a_len - d
    ab = a1 + b_len - d
    norm = f"fps={fps},setsar=1,format=yuv420p,settb=AVTB"
    graph = (
        f"[0:v]{a_chain},{norm},split=2[a][h];"
        f"[a]trim=start={d},setpts=PTS-STARTPTS[a1];"
        f"[h]trim=end={d},setpts=PTS-STARTPTS[a0];"
        f"[1:v]{b_chain},{norm}[b];"
        f"[a1][b]xfade=transition=fade:duration={d}:offset={a1 - d:.4f}[ab];"
        f"[ab][a0]xfade=transition=fade:duration={d}:offset={ab - d:.4f}[out]"
    )
    mp4 = OUT / f"{name}.mp4"
    run(*a_in, *b_in, "-filter_complex", graph, "-map", "[out]", "-an",
        "-c:v", "libx264", "-preset", "veryfast", "-crf", str(crf), "-pix_fmt", "yuv420p",
        "-movflags", "+faststart", str(mp4))
    run("-i", str(mp4), "-frames:v", "1", "-q:v", "3", str(OUT / f"{name}-poster.jpg"))
    print(f"{mp4.name}: {mp4.stat().st_size // 1024} KB")


def main(treatment: str, fire: str, printing: str, cnc: str) -> None:
    jet = 6.0  # seconds 4–10
    fire_len = 170 / 25
    # II — Treat
    pair("making-treat",
         ["-noautorotate", "-ss", "4", "-t", str(jet), "-i", treatment],
         "crop=1920:810:0:135,scale=1600:676:flags=lanczos", jet,
         ["-i", fire], "crop=1920:810:0:134,scale=1600:676:flags=lanczos,hflip", fire_len,
         1.0, "25", 31)
    pair("making-treat-phone",
         ["-ss", "4", "-t", str(jet), "-i", treatment],
         "crop=1080:1350:0:400,scale=640:800:flags=lanczos", jet,
         ["-i", fire], "crop=864:1080:380:0,scale=640:800:flags=lanczos,hflip", fire_len,
         1.0, "25", 31)
    # VI — Print and CNC
    rate = "24000/1001"
    print_len = (135 + 28) * 1001 / 24000
    cnc_len = 20.4 / 3
    grab = "trim=start_frame=38:end_frame=173,setpts=PTS-STARTPTS,tpad=stop_mode=clone:stop=28"
    fast = "setpts=PTS/3"
    pair("making-print-cnc",
         ["-i", printing], f"{grab},crop=1920:960:0:60,scale=1600:800:flags=lanczos", print_len,
         ["-i", cnc], f"{fast},crop=1920:960:0:60,scale=1600:800:flags=lanczos", cnc_len,
         0.5, rate, 31)
    pair("making-print-cnc-phone",
         ["-i", printing], f"{grab},crop=864:1080:493:0,scale=640:800:flags=lanczos", print_len,
         ["-i", cnc], f"{fast},crop=864:1080:528:0,scale=640:800:flags=lanczos", cnc_len,
         0.5, rate, 31)


if __name__ == "__main__":
    main(*sys.argv[1:5])
