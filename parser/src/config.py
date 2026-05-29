from pathlib import Path

BASE_URL = "https://conjugator.reverso.net/conjugation-italian-verb-{verb}.html"

PARSER_DIR = Path(__file__).resolve().parents[1]
PROJECT_ROOT = PARSER_DIR.parent
DATA_DIR = PROJECT_ROOT / "data"
DEFAULT_FILE_PATH = PARSER_DIR / "verbs.txt"

USER_AGENT = (
    "Mozilla/5.0 (X11; Linux x86_64) "
    "AppleWebKit/537.36 (KHTML, like Gecko) "
    "Chrome/122.0.0.0 Safari/537.36"
)

REQUEST_TIMEOUT = 15