"""Launch the workbench from macOS or Windows."""

from pathlib import Path
import runpy


PROJECT_ROOT = Path(__file__).resolve().parent
server_file = next(PROJECT_ROOT.glob("*/server/app.py"))

runpy.run_path(str(server_file), run_name="__main__")
