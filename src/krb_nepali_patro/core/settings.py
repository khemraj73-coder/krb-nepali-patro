# SPDX-License-Identifier: MIT
# Copyright (c) 2026 Khemraj Bhattarai
"""Atomic, privacy-first local preferences."""
from __future__ import annotations
import json
import os
import tempfile
from pathlib import Path

DEFAULTS = {
    "locale": "ne", "theme": "light",
    "widget": {"x": 40, "y": 40, "always_on_top": True},
    "start_with_system": False, "notifications_enabled": True,
    "update_checks_enabled": False, "first_run_complete": False,
}


class SettingsStore:
    def __init__(self, path: str | Path):
        self.path = Path(path)

    def load(self) -> dict:
        if not self.path.exists():
            return json.loads(json.dumps(DEFAULTS))
        try:
            payload = json.loads(self.path.read_text(encoding="utf-8"))
        except json.JSONDecodeError:
            backup = self.path.with_suffix(self.path.suffix + ".corrupt")
            index = 1
            while backup.exists():
                backup = self.path.with_suffix(self.path.suffix + f".corrupt.{index}")
                index += 1
            os.replace(self.path, backup)
            return json.loads(json.dumps(DEFAULTS))
        if not isinstance(payload, dict):
            raise TypeError("Settings file must contain a JSON object.")
        merged = json.loads(json.dumps(DEFAULTS))
        merged.update({key: value for key, value in payload.items() if key in DEFAULTS})
        if isinstance(payload.get("widget"), dict):
            merged["widget"].update(payload["widget"])
        if merged["locale"] not in ("ne", "en") or merged["theme"] not in ("light", "dark"):
            raise ValueError("Unsupported locale or theme in settings.")
        if not isinstance(merged["widget"].get("always_on_top"), bool):
            raise TypeError("widget.always_on_top must be boolean.")
        if any(type(merged["widget"].get(key)) is not int for key in ("x", "y")):
            raise TypeError("widget position x and y must be integers.")
        return merged

    def save(self, values: dict) -> None:
        current = self.load()
        for key in DEFAULTS:
            if key != "widget" and key in values:
                current[key] = values[key]
        if "widget" in values:
            if not isinstance(values["widget"], dict):
                raise TypeError("widget settings must be a dictionary.")
            current["widget"] = {**current["widget"], **values["widget"]}
        self.path.parent.mkdir(parents=True, exist_ok=True)
        fd, temporary = tempfile.mkstemp(prefix=".settings-", dir=self.path.parent)
        try:
            with os.fdopen(fd, "w", encoding="utf-8") as stream:
                json.dump(current, stream, ensure_ascii=False, indent=2)
                stream.flush()
                os.fsync(stream.fileno())
            os.replace(temporary, self.path)
        finally:
            if os.path.exists(temporary):
                os.unlink(temporary)
