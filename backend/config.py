import os
from dotenv import load_dotenv

load_dotenv()

MONGO_URI = os.getenv("MONGO_URI", "mongodb://localhost:27017")
DB_NAME = os.getenv("DB_NAME", "livestream_db")
HLS_ROOT = os.getenv("HLS_ROOT", "static/hls")
FFMPEG_PATH = os.getenv("FFMPEG_PATH", "ffmpeg")
