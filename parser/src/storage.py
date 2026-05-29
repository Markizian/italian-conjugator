import json
from pathlib import Path

from .config import DATA_DIR


def save_json(data: dict, filename: str) -> Path:
    DATA_DIR.mkdir(parents=True, exist_ok=True)

    output_path = DATA_DIR / filename

    with output_path.open("w", encoding="utf-8") as file:
        json.dump(data, file, ensure_ascii=False, indent=2)

    return output_path