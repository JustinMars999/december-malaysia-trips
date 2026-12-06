import json
from pathlib import Path
from tempfile import TemporaryDirectory
import unittest

from snapshot_stops import canonical_snapshot, save_snapshot


SEED = Path(__file__).resolve().parents[2] / "website/dist/stops.json"


class SnapshotTests(unittest.TestCase):
    def setUp(self):
        self.temp = TemporaryDirectory()
        self.addCleanup(self.temp.cleanup)
        self.path = Path(self.temp.name) / "current-stops.json"
        stops = json.loads(SEED.read_text(encoding="utf-8"))
        self.initial = {"revision": 0, "stops": [dict(stop, version=0) for stop in stops]}

    def test_seed_snapshot_and_format(self):
        self.assertEqual(len(self.initial["stops"]), 39)
        self.assertTrue(save_snapshot(self.initial, self.path))
        decoded = self.path.read_text(encoding="utf-8")
        self.assertEqual(json.loads(decoded), self.initial)
        self.assertEqual(decoded, json.dumps(canonical_snapshot(self.initial), ensure_ascii=False, indent=2) + "\n")

    def test_equivalent_response_preserves_file_and_visible_order(self):
        save_snapshot(self.initial, self.path)
        original = self.path.read_bytes()
        reordered_fields = [dict(reversed(list(stop.items()))) for stop in self.initial["stops"]]
        self.assertFalse(save_snapshot({"stops": reordered_fields, "revision": 0}, self.path))
        self.assertEqual(self.path.read_bytes(), original)
        reversed_stops = list(reversed(reordered_fields))
        self.assertTrue(save_snapshot({"revision": 1, "stops": reversed_stops}, self.path))
        self.assertEqual(json.loads(self.path.read_text(encoding="utf-8"))["stops"], reversed_stops)

    def test_pin_metadata_is_optional_and_saved_exactly(self):
        save_snapshot(self.initial, self.path)
        stops = self.initial["stops"]
        cid = "17946304776972917250"
        coordinates = "3.0426108,101.4495193"
        stops[0].update(mapsCid=cid, coordinates=coordinates)
        stops[1]["mapsCid"] = cid
        stops[2]["coordinates"] = "-90,180"
        self.assertTrue(save_snapshot(self.initial, self.path))
        self.assertEqual(json.loads(self.path.read_text(encoding="utf-8")), self.initial)
        self.assertFalse(save_snapshot(self.initial, self.path))

    def test_invalid_coordinates_and_cids(self):
        invalid = {
            "coordinates": [None, "", [3, 101], "3", "3,101,4", "90.01,100", "3,-181", "0,180.000000000000000001", "NaN,0"],
            "mapsCid": [None, 123, "", "0", "-4", "123.3", "18446744073709551616"],
        }
        for field, values in invalid.items():
            for value in values:
                with self.subTest(field=field, value=value), self.assertRaises(ValueError):
                    stop = dict(self.initial["stops"][0], **{field: value})
                    canonical_snapshot({"revision": 0, "stops": [stop]})

    def test_edit_removal_empty_map_and_restoration(self):
        save_snapshot(self.initial, self.path)
        stop = dict(self.initial["stops"][0], name="Updated name", detail="", version=1)
        self.assertTrue(save_snapshot({"revision": 1, "stops": [stop]}, self.path))
        self.assertTrue(save_snapshot({"revision": 2, "stops": []}, self.path))
        self.assertEqual(json.loads(self.path.read_text(encoding="utf-8")), {"revision": 2, "stops": []})
        self.assertTrue(save_snapshot({"revision": 3, "stops": [dict(stop, version=3)]}, self.path))

    def test_either_revision_or_content_can_change(self):
        save_snapshot(self.initial, self.path)
        self.assertTrue(save_snapshot(dict(self.initial, revision=1), self.path))
        self.assertTrue(save_snapshot({"revision": 1, "stops": []}, self.path))

    def test_invalid_or_stale_response_keeps_last_file(self):
        stop = self.initial["stops"][0]
        save_snapshot({"revision": 2, "stops": [stop]}, self.path)
        original = self.path.read_bytes()
        invalid_payloads = [
            {}, [], {"revision": 3}, {"revision": True, "stops": []},
            {"revision": 3, "stops": None}, {"revision": -1, "stops": []},
            {"revision": 3, "stops": [stop, stop]}, {"revision": 3, "stops": [{"id": "only"}]},
            {"revision": 3, "stops": [dict(stop, query=" ")]},
            {"revision": 3, "stops": [dict(stop, version=False)]},
            {"revision": 3, "stops": [dict(stop, private_field="unexpected")]},
            {"revision": 3, "stops": [dict(stop, detail=7)]}, {"revision": 1, "stops": []},
        ]
        for payload in invalid_payloads:
            with self.subTest(payload=payload), self.assertRaises(ValueError):
                save_snapshot(payload, self.path)
            self.assertEqual(self.path.read_bytes(), original)
