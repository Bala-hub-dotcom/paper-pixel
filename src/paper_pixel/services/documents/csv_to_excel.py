from pathlib import Path
from collections.abc import Mapping
import csv
try:
    from openpyxl import Workbook
except ImportError:
    Workbook = None

SERVICE_ID = "csv-to-excel"
STATUS = "ready"
BACKEND_SUPPORTED = True

def run(sources: list[Path], form: Mapping[str, str], workdir: Path) -> Path:
    if not sources:
        raise ValueError("Choose a CSV file.")
    if Workbook is None:
        raise RuntimeError("CSV-to-Excel needs openpyxl. Install it to use this tool.")

    source = sources[0]
    output = workdir / "converted.xlsx"

    wb = Workbook()
    ws = wb.active

    with open(source, encoding="utf-8", newline="") as f:
        reader = csv.reader(f)
        for row in reader:
            ws.append(row)

    wb.save(output)
    return output
