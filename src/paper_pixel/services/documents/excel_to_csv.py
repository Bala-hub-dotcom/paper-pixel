from pathlib import Path
from collections.abc import Mapping
import csv
try:
    import openpyxl
except ImportError:
    openpyxl = None

SERVICE_ID = "excel-to-csv"
STATUS = "ready"
BACKEND_SUPPORTED = True

def run(sources: list[Path], form: Mapping[str, str], workdir: Path) -> Path:
    if not sources:
        raise ValueError("Choose an Excel file.")
    if openpyxl is None:
        raise RuntimeError("Excel-to-CSV needs openpyxl. Install it to use this tool.")

    source = sources[0]
    output = workdir / "converted.csv"

    wb = openpyxl.load_workbook(source, data_only=True)
    ws = wb.active

    with open(output, "w", encoding="utf-8", newline="") as f:
        writer = csv.writer(f)
        for row in ws.iter_rows(values_only=True):
            writer.writerow(row)

    return output
