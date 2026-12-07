"""Tests runner bridge untuk test_vision_api."""
import sys
from pathlib import Path
backend_dir = Path(__file__).resolve().parent.parent / "Backend"
if str(backend_dir) not in sys.path:
    sys.path.insert(0, str(backend_dir))

from tests.test_vision_api import *  # noqa
