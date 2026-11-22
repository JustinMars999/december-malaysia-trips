"""Validate the public trip map response and save its visible stops."""

import json
from pathlib import Path
import sys


SNAPSHOT = Path(__file__).resolve().parents[2] / "website/snapshots/current-stops.json"
TEXT_FIELDS = ("id", "name", "query", "day", "kind", "location", "detail", "time")
STOP_FIELDS = (*TEXT_FIELDS, "version")


def nonnegative_integer(value):
    return type(value) is int and value >= 0


def canonical_snapshot(payload):
    if not isinstance(payload, dict) or set(payload) != {"revision", "stops"}:
        raise ValueError("expected an object with revision and stops")
    if not nonnegative_integer(payload["revision"]) or not isinstance(payload["stops"], list):
        raise ValueError("expected a nonnegative revision and a list of stops")

    stops = []
    ids = set()
    for position, stop in enumerate(payload["stops"], start=1):
        if not isinstance(stop, dict) or set(stop) != set(STOP_FIELDS):
            raise ValueError(f"stop {position} has unexpected or missing fields")
        if not all(isinstance(stop[key], str) for key in TEXT_FIELDS):
            raise ValueError(f"stop {position} has a text field of the wrong type")
        if not all(stop[key].strip() for key in ("id", "name", "query")):
            raise ValueError(f"stop {position} needs an ID, name and map query")
        if not nonnegative_integer(stop["version"]):
            raise ValueError(f"stop {position} has an invalid version")
        if stop["id"] in ids:
            raise ValueError(f"stop {position} repeats a stop ID")
        ids.add(stop["id"])
        stops.append({key: stop[key] for key in STOP_FIELDS})

    return {"revision": payload["revision"], "stops": stops}


def save_snapshot(payload, path):
    snapshot = canonical_snapshot(payload)
    if path.exists():
        previous = canonical_snapshot(json.loads(path.read_text(encoding="utf-8")))
        if snapshot["revision"] < previous["revision"]:
            raise ValueError("the public revision is older than the archive")
        if previous == snapshot:
            return False

    data = json.dumps(snapshot, ensure_ascii=False, indent=2) + "\n"
    temporary = path.with_suffix(".tmp")
    temporary.write_bytes(data.encode("utf-8"))
    temporary.replace(path)
    return True


if __name__ == "__main__":
    try:
        save_snapshot(json.load(sys.stdin.buffer), SNAPSHOT)
    except (OSError, ValueError) as error:
        sys.exit(f"Could not archive trip stops: {error}")
