# SPDX-License-Identifier: MIT
# Copyright (c) 2026 Khemraj Bhattarai
"""Compact always-on-top calendar widget with persisted position."""
from __future__ import annotations
import sys
from pathlib import Path
from tkinter import TclError
from krb_nepali_patro.core.calendar import CalendarData, CalendarRangeError, NEPAL_TZ, NepaliDate, today_bs
from krb_nepali_patro.core.paths import user_data_dir
from krb_nepali_patro.core.settings import SettingsStore
from krb_nepali_patro.core.events import EventStore
from datetime import datetime


def launch_widget() -> None:
    try:
        import customtkinter as ctk
    except ImportError as exc:
        raise RuntimeError("Install desktop extras: pip install 'krb-nepali-patro[desktop]'") from exc
    data = CalendarData.bundled()
    settings = SettingsStore(user_data_dir() / "settings.json")
    preferences = settings.load()
    events = EventStore(user_data_dir() / "events.sqlite3", data)
    try:
        current = today_bs(data)
    except CalendarRangeError:
        current = NepaliDate(min(data.records), 1, 1)

    class Widget(ctk.CTk):
        def __init__(self):
            super().__init__()
            self.title("KRB NEPALI-PATRO")
            self.geometry(f"300x190+{preferences['widget']['x']}+{preferences['widget']['y']}")
            self.attributes("-topmost", preferences["widget"]["always_on_top"])
            self.resizable(False, False)
            self.value = current
            self.notified = set()
            self.label = ctk.CTkLabel(self, text="", font=ctk.CTkFont(size=24, weight="bold"))
            self.label.pack(pady=(22, 4))
            self.sub = ctk.CTkLabel(self, text="")
            self.sub.pack()
            controls = ctk.CTkFrame(self)
            controls.pack(pady=12)
            ctk.CTkButton(controls, text="‹", width=40, command=lambda: self.move(-1)).pack(side="left", padx=4)
            ctk.CTkButton(controls, text="Today", width=70, command=self.today).pack(side="left", padx=4)
            ctk.CTkButton(controls, text="›", width=40, command=lambda: self.move(1)).pack(side="left", padx=4)
            self.protocol("WM_DELETE_WINDOW", self.close)
            self.bind("<Configure>", self.persist_position)
            self.render()
            self.after(1000, self.check_reminders)

        def render(self):
            from krb_nepali_patro.core.calendar import MONTHS_NE, to_nepali_digits
            ad = data.bs_to_ad(self.value)
            self.label.configure(text=f"{to_nepali_digits(self.value.day)} {MONTHS_NE[self.value.month-1]}")
            self.sub.configure(text=f"वि.सं. {to_nepali_digits(self.value.year)} · {ad.isoformat()}")

        def move(self, amount):
            from krb_nepali_patro.core.date_tools import add_days
            try:
                self.value = add_days(self.value, amount, data)
                self.render()
            except ValueError:
                self.bell()

        def today(self):
            self.value = current
            self.render()

        def persist_position(self, event):
            if event.widget is self:
                try:
                    preferences["widget"].update({"x": self.winfo_x(), "y": self.winfo_y()})
                    settings.save(preferences)
                except (TclError, OSError):
                    pass

        def check_reminders(self):
            try:
                from plyer import notification
                for event, event_at in events.due(datetime.now(NEPAL_TZ)):
                    key = (event.id, event_at.isoformat())
                    if key not in self.notified:
                        notification.notify(
                            title="KRB NEPALI-PATRO",
                            message=event.title,
                            timeout=10,
                        )
                        self.notified.add(key)
            except (ImportError, OSError, ValueError):
                pass
            self.after(30000, self.check_reminders)

        def close(self):
            self.destroy()

    Widget().mainloop()


def enable_windows_startup(shortcut_target: str | Path) -> Path:
    """Create a per-user startup shortcut only after explicit user request."""
    if sys.platform != "win32":
        raise OSError("Windows startup integration is available only on Windows.")
    try:
        import win32com.client
    except ImportError as exc:
        raise RuntimeError("Install the optional windows-startup extra.") from exc
    startup = Path.home() / "AppData/Roaming/Microsoft/Windows/Start Menu/Programs/Startup"
    startup.mkdir(parents=True, exist_ok=True)
    shortcut = win32com.client.Dispatch("WScript.Shell").CreateShortcut(str(startup / "KRB Nepali Patro.lnk"))
    shortcut.TargetPath = str(Path(shortcut_target).resolve())
    shortcut.WorkingDirectory = str(Path(shortcut_target).resolve().parent)
    shortcut.Save()
    return startup / "KRB Nepali Patro.lnk"
