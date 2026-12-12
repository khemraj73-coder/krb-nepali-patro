# SPDX-License-Identifier: MIT
# Copyright (c) 2026 Khemraj Bhattarai
"""Desktop calendar entry point; GUI dependency remains optional."""

def launch() -> None:
    """Launch the optional CustomTkinter desktop application."""
    from .desktop import launch as _launch

    _launch()


__all__ = ["launch"]
