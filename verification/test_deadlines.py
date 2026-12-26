import importlib.util
import unittest
from datetime import date
from pathlib import Path

spec = importlib.util.spec_from_file_location('deadline_monitor', Path(__file__).resolve().parents[1] / 'scripts/check-deadlines.py')
monitor = importlib.util.module_from_spec(spec)
spec.loader.exec_module(monitor)


class DeadlineTests(unittest.TestCase):
    def test_boundaries(self):
        rows = [{'deadline': d} for d in ('2026-12-25','2026-12-26','2027-01-09','2027-01-10',None,'unknown')]
        self.assertEqual(monitor.counts(rows, date(2026,12,26)), {
            'published': 6, 'closing_within_14_days': 2, 'past_deadline': 1, 'unknown_deadline': 2})
