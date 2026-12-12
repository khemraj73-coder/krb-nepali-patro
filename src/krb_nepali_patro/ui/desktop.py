# SPDX-License-Identifier: MIT
# Copyright (c) 2026 Khemraj Bhattarai
"""Optional CustomTkinter desktop calendar."""
from __future__ import annotations

from krb_nepali_patro.core.calendar import (
    MONTHS_EN, MONTHS_NE, WEEKDAYS_EN, WEEKDAYS_NE,
    CalendarData, CalendarRangeError, NepaliDate, today_bs,
)
from krb_nepali_patro.core.holidays import HolidayCalendar
from krb_nepali_patro.core.calendar import to_nepali_digits
from krb_nepali_patro.i18n import load_locale
from krb_nepali_patro.themes import load_theme
from krb_nepali_patro.ui.model import build_month_grid, move_day, move_month


def launch() -> None:
    """Launch the desktop application; import the optional GUI dependency lazily."""
    try:
        import customtkinter as ctk
    except ImportError as exc:
        raise RuntimeError(
            "Desktop support requires CustomTkinter. Install with: "
            "python -m pip install 'krb-nepali-patro[desktop]'"
        ) from exc

    # The app's bundled default palette is light; do not inherit a dark OS mode.
    ctk.set_appearance_mode("light")

    class CalendarApp(ctk.CTk):
        def __init__(self) -> None:
            super().__init__()
            self.data = CalendarData.bundled()
            try:
                self.today = today_bs(self.data)
            except CalendarRangeError:
                self.today = NepaliDate(min(self.data.records), 1, 1)
            self.selected = self.today
            self.locale = "ne"
            self.theme_name = "light"
            self.theme = load_theme(self.theme_name)
            self.holidays = self._holiday_data(self.selected.year)
            self.title("KRB NEPALI-PATRO")
            self.geometry("1080x760")
            self.minsize(760, 620)
            self.configure(fg_color=self.theme.background)
            self.bind("<Left>", lambda _event: self._move(-1))
            self.bind("<Right>", lambda _event: self._move(1))
            self.bind("<Up>", lambda _event: self._move(-7))
            self.bind("<Down>", lambda _event: self._move(7))
            self.bind("<Prior>", lambda _event: self._change_month(-1))
            self.bind("<Next>", lambda _event: self._change_month(1))
            self.bind("<Home>", lambda _event: self._select_today())
            self._build_shell()
            self._render()

        def _holiday_data(self, year: int):
            try:
                return HolidayCalendar.bundled(year)
            except (FileNotFoundError, CalendarRangeError, ValueError):
                return None

        def _t(self, key: str) -> str:
            return load_locale(self.locale).get(key, key)

        def _build_shell(self) -> None:
            self.header = ctk.CTkFrame(self, fg_color="transparent")
            self.header.pack(fill="x", padx=24, pady=(22, 12))
            self.brand = ctk.CTkLabel(
                self.header, text="KRB NEPALI-PATRO",
                font=ctk.CTkFont(size=24, weight="bold"),
                text_color=self.theme.foreground,
            )
            self.brand.pack(side="left")
            self.language_button = ctk.CTkButton(
                self.header, text="नेपाली / EN", width=112, command=self._toggle_locale
            )
            self.language_button.pack(side="right", padx=(8, 0))
            self.theme_button = ctk.CTkButton(
                self.header, text=self._t("dark_mode"), width=105, command=self._toggle_theme
            )
            self.theme_button.pack(side="right")
            self.today_button = ctk.CTkButton(
                self.header, text=self._t("today"), width=90, command=self._select_today
            )
            self.today_button.pack(side="right", padx=(8, 0))

            self.month_bar = ctk.CTkFrame(self, fg_color="transparent")
            self.month_bar.pack(fill="x", padx=24, pady=(0, 12))
            self.previous_button = ctk.CTkButton(
                self.month_bar, text="‹", width=42, command=lambda: self._change_month(-1)
            )
            self.previous_button.pack(side="left")
            self.month_title = ctk.CTkLabel(
                self.month_bar, text="", font=ctk.CTkFont(size=22, weight="bold"),
                text_color=self.theme.foreground,
            )
            self.month_title.pack(side="left", expand=True)
            self.next_button = ctk.CTkButton(
                self.month_bar, text="›", width=42, command=lambda: self._change_month(1)
            )
            self.next_button.pack(side="right")

            self.calendar_frame = ctk.CTkFrame(
                self, fg_color=self.theme.surface, corner_radius=16
            )
            self.calendar_frame.pack(fill="both", expand=True, padx=24, pady=(0, 12))
            self.weekday_labels = []
            self.day_buttons = []
            for column in range(7):
                self.calendar_frame.grid_columnconfigure(column, weight=1, uniform="weekday")
                label = ctk.CTkLabel(
                    self.calendar_frame, text="", height=38,
                    font=ctk.CTkFont(size=14, weight="bold"),
                )
                label.grid(row=0, column=column, sticky="nsew", padx=4, pady=(8, 2))
                self.weekday_labels.append(label)
            for row in range(6):
                self.calendar_frame.grid_rowconfigure(row + 1, weight=1, uniform="week")
                for column in range(7):
                    button = ctk.CTkButton(
                        self.calendar_frame, text="", height=70, corner_radius=10,
                        border_width=1, command=lambda r=row, c=column: self._choose_cell(r, c),
                    )
                    button.grid(row=row + 1, column=column, sticky="nsew", padx=4, pady=4)
                    self.day_buttons.append(button)

            self.details = ctk.CTkFrame(self, fg_color=self.theme.surface, corner_radius=14)
            self.details.pack(fill="x", padx=24, pady=(0, 18))
            self.detail_title = ctk.CTkLabel(
                self.details, text="", font=ctk.CTkFont(size=18, weight="bold"),
                text_color=self.theme.foreground,
            )
            self.detail_title.pack(anchor="w", padx=16, pady=(12, 2))
            self.detail_ad = ctk.CTkLabel(
                self.details, text="", text_color=self.theme.muted
            )
            self.detail_ad.pack(anchor="w", padx=16, pady=2)
            self.detail_holiday = ctk.CTkLabel(
                self.details, text="", text_color=self.theme.holiday, wraplength=900,
            )
            self.detail_holiday.pack(anchor="w", padx=16, pady=(2, 12))
            self.footer = ctk.CTkLabel(
                self, text=self._t("keyboard_help"), text_color=self.theme.muted,
                font=ctk.CTkFont(size=11),
            )
            self.footer.pack(pady=(0, 10))

        def _render(self) -> None:
            self.theme = load_theme(self.theme_name)
            self.configure(fg_color=self.theme.background)
            self.brand.configure(text_color=self.theme.foreground)
            self.month_title.configure(text_color=self.theme.foreground)
            self.detail_title.configure(text_color=self.theme.foreground)
            self.detail_ad.configure(text_color=self.theme.muted)
            self.detail_holiday.configure(text_color=self.theme.holiday)
            self.footer.configure(text=self._t("keyboard_help"), text_color=self.theme.muted)
            self.today_button.configure(text=self._t("today"))
            theme_label = self._t("dark_mode") if self.theme_name == "light" else self._t("light_mode")
            self.theme_button.configure(text=theme_label)
            month_names = MONTHS_NE if self.locale == "ne" else MONTHS_EN
            weekdays = WEEKDAYS_NE if self.locale == "ne" else WEEKDAYS_EN
            self.month_title.configure(
                text=f"{month_names[self.selected.month - 1]} {self._digits(self.selected.year)}"
            )
            for index, (label, weekday) in enumerate(zip(self.weekday_labels, weekdays)):
                label.configure(
                    text=weekday,
                    text_color=self.theme.saturday if index == 5 else self.theme.foreground,
                )
            grid = build_month_grid(
                self.selected.year, self.selected.month, data=self.data,
                holiday_calendar=self.holidays, today=self.today, selected=self.selected,
            )
            for index, cell in enumerate(item for week in grid for item in week):
                button = self.day_buttons[index]
                if cell is None:
                    button.configure(
                        text="", state="disabled", fg_color="transparent", border_width=0,
                    )
                    continue
                holiday_mark = " •" if cell.holidays else ""
                button.configure(
                    text=f"{self._digits(cell.bs_date.day)}\n{cell.ad_date.day:02d}{holiday_mark}",
                    state="normal",
                    fg_color=(
                        self.theme.today if cell.is_today
                        else self.theme.accent if cell.is_selected
                        else self.theme.surface
                    ),
                    hover_color=self.theme.border,
                    border_color=self.theme.accent if cell.is_selected or cell.is_today else self.theme.border,
                    text_color=(
                        self.theme.accent_text if cell.is_selected
                        else self.theme.saturday if cell.is_saturday
                        else self.theme.holiday if cell.holidays
                        else self.theme.foreground
                    ),
                    border_width=2 if cell.is_selected or cell.is_today else 1,
                )
            self._render_details()

        def _render_details(self) -> None:
            ad = self.data.bs_to_ad(self.selected)
            weekday_names = WEEKDAYS_NE if self.locale == "ne" else WEEKDAYS_EN
            month_names = MONTHS_NE if self.locale == "ne" else MONTHS_EN
            self.detail_title.configure(
                text=f"{weekday_names[ad.weekday()]}, {self._digits(self.selected.day)} "
                     f"{month_names[self.selected.month - 1]} {self._digits(self.selected.year)}"
            )
            self.detail_ad.configure(text=f"{self._t('gregorian_date')}: {ad.isoformat()}")
            names = ()
            if self.holidays is not None:
                names = tuple(
                    item.name_ne if self.locale == "ne" else item.name_en
                    for item in self.holidays.for_date(self.selected)
                )
            self.detail_holiday.configure(
                text=(" • ".join(names) if names else self._t("no_holiday"))
            )

        def _digits(self, value: int) -> str:
            return to_nepali_digits(value) if self.locale == "ne" else str(value)

        def _choose_cell(self, row: int, column: int) -> None:
            grid = build_month_grid(
                self.selected.year, self.selected.month, data=self.data,
                holiday_calendar=self.holidays, today=self.today, selected=self.selected,
            )
            cell = grid[row][column]
            if cell is not None:
                self.selected = cell.bs_date
                self._render()

        def _move(self, days: int) -> None:
            try:
                self.selected = move_day(self.selected, days, self.data)
                self._after_navigation()
            except (CalendarRangeError, ValueError):
                self.bell()

        def _change_month(self, months: int) -> None:
            try:
                self.selected = move_month(self.selected, months, self.data)
                self._after_navigation()
            except (CalendarRangeError, ValueError):
                self.bell()

        def _after_navigation(self) -> None:
            if self.holidays is None or self.holidays.year != self.selected.year:
                self.holidays = self._holiday_data(self.selected.year)
            self._render()

        def _select_today(self) -> None:
            self.selected = self.today
            self._after_navigation()

        def _toggle_locale(self) -> None:
            self.locale = "en" if self.locale == "ne" else "ne"
            self._render()

        def _toggle_theme(self) -> None:
            self.theme_name = "dark" if self.theme_name == "light" else "light"
            self.theme = load_theme(self.theme_name)
            ctk.set_appearance_mode(self.theme.mode)
            self._render()

    app = CalendarApp()
    app.mainloop()
