"""Run after editing the Excel by hand (outside the app) to refresh data/data.js, the offline copy
used when the page is opened straight from a folder or share drive without linking it."""
import base64, pathlib
d = pathlib.Path(__file__).resolve().parent.parent / "data"
(d / "data.js").write_text('window.XLSX_B64="' + base64.b64encode((d / "IT_Project_list.xlsx").read_bytes()).decode() + '";\n')
print("data/data.js updated")
