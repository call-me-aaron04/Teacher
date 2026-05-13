import re
from youtube_transcript_api import YouTubeTranscriptApi


def _video_id(url: str) -> str:
    patterns = [
        r"(?:v=|youtu\.be/)([A-Za-z0-9_-]{11})",
        r"(?:embed/)([A-Za-z0-9_-]{11})",
    ]
    for p in patterns:
        m = re.search(p, url)
        if m:
            return m.group(1)
    raise ValueError(f"Cannot extract video ID from: {url}")


def extract_text(url: str) -> str:
    vid = _video_id(url)
    transcript = YouTubeTranscriptApi.get_transcript(vid)
    return " ".join(entry["text"] for entry in transcript)


def get_title(url: str) -> str:
    vid = _video_id(url)
    return f"YouTube: {vid}"
