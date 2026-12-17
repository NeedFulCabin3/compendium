import csv
from datetime import datetime, timezone
from pathlib import Path
from typing import Dict, List

SUBMISSIONS_DIR = Path("data/submissions")
SUBMISSIONS_DIR.mkdir(parents=True, exist_ok=True)


def sanitize_cell(value: str) -> str:
    text = str(value).strip()
    if text and text[0] in ("=", "+", "-", "@"):
        return f"'{text}"
    return text


def append_submission(form_id: str, field_order: List[str], row_data: Dict[str, str]) -> Path:
    csv_path = SUBMISSIONS_DIR / f"{form_id}.csv"
    headers = ["submitted_at_utc"] + field_order
    file_exists = csv_path.exists()

    row = {"submitted_at_utc": datetime.now(timezone.utc).isoformat()}
    for key in field_order:
        val = row_data.get(key, "")
        if isinstance(val, list):
            val = "; ".join(str(item) for item in val)
        row[key] = sanitize_cell(val)

    with csv_path.open("a", newline="", encoding="utf-8") as handle:
        writer = csv.DictWriter(handle, fieldnames=headers)
        if not file_exists:
            writer.writeheader()
        writer.writerow(row)

    return csv_path