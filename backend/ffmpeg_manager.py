import subprocess
import os
import uuid
from config import HLS_ROOT, FFMPEG_PATH

_processes = {}


def start_hls_stream(rtsp_url: str, stream_id: str = None, segment_time: int = 2):
    if stream_id is None:
        stream_id = str(uuid.uuid4())

    out_dir = os.path.join(HLS_ROOT, stream_id)
    os.makedirs(out_dir, exist_ok=True)

    playlist = os.path.join(out_dir, "index.m3u8")

    cmd = [
        FFMPEG_PATH,
        "-rtsp_transport", "tcp",
        "-i", rtsp_url,
        "-c:v", "libx264",
        "-preset", "veryfast",
        "-tune", "zerolatency",
        "-c:a", "aac",
        "-b:v", "1500k",
        "-f", "hls",
        "-hls_time", str(segment_time),
        "-hls_list_size", "5",
        "-hls_flags", "delete_segments+independent_segments",
        "-hls_allow_cache", "0",
        playlist
    ]


    proc = subprocess.Popen(
        cmd,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.STDOUT
    )

    _processes[stream_id] = proc
    return stream_id, playlist


def stop_hls_stream(stream_id: str) -> bool:
    proc = _processes.get(stream_id)
    if not proc:
        return False

    try:
        proc.terminate()
    except Exception as e:
        print(f"Failed to terminate process: {e}")

    _processes.pop(stream_id, None)
    return True


def is_stream_running(stream_id: str) -> bool:
    proc = _processes.get(stream_id)
    return bool(proc and proc.poll() is None)
