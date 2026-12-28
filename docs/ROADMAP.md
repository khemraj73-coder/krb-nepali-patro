# Roadmap

The current simplified scope is implemented: BS 2080-2089 conversion from pinned MIT-attributed rows, Nepali/English display, local personal events, optional desktop UI and an offline PWA. The phased prompts in `prompts/phase-01.md` through `phase-09.md` remain historical planning documents; holiday and installer phases are deliberately out of scope now.

Remaining work before the next release:

- Complete manual PWA and desktop checks on target devices (install, offline cold start, events, reminders, Nepali rendering, keyboard and screen-reader review).
- Review the public Git history caveat: the old CC0 notice and removed historical data remain visible in prior commits. Current file edits do not erase them.
- Release 0.4.0 after review and tagging.

Do not restore copied holiday, tithi or festival data, or tray, Windows COM startup or installer features without a new licence review and an explicit decision recorded in `docs/DECISIONS.md`.
