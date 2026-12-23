# Changelog

All notable changes to Arcade Counter Timer are recorded here. The format
follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this
project uses [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [0.4.0] — 2026-12-23

### Added

- Distinct START and COUNT animations and sounds for all six themes, plus a ten-light chain meter.
- A visible beat on each elapsed second and optional ticking audio, off by default.
- Nine wearable medals for counts, elapsed time and active days. The trophy view shows personal top three days by count or time.
- Progress uses existing local records, reflects undo and survives session resets. No new permissions, accounts or network access.

## [0.3.1] — 2026-10-26

### Fixed
- Remove the red-orange perimeter stripe and side ticks from Space Age across popup, floating and side-panel views.
- Preserve the enamel housing, controls, other themes, statistics and undo history. No new permissions or update notice for this cosmetic patch.

## [0.3.0] — 2026-10-25

### Added
- Repeatable COUNT undo, persisted across browser restarts and shared across views.
- Six distinct themes: Space Age, Arcade, Editorial, Steampunk, Art Deco and Nixie.
- Bundled photographic materials, real split-flap transitions and full Nixie glass housings.

### Changed
- Space Age replaces Original while preserving existing records and settings.
- Undo restores each count on its original local date; resets clear undo history.
- Schema 3 imports its one known undo step; older aggregate totals do not invent past operations.
- Same-day consecutive operations are compressed without an arbitrary undo-count cap.
- Refresh store screenshots and bundled English/Japanese update notes. No new permissions.

## [0.2.0]

### Added
- Three display modes: toolbar popup, draggable in-page timer, native side panel.
- Remembered placement, position lock and compact/full-size floating views.
- One themed NEW FEATURE notice on the first visible use after a version update.
  Fresh installs, same-version reloads and reopening do not replay it. Skipped
  releases include only the newly added features.
- A local snapshot of pre-0.2.0 statistics when upgrading.

### Changed
- One serialized state writer prevents lost counts and duplicated elapsed time
  across simultaneously open views. Failed writes are reported visibly.
- No automatic deletion of daily history older than 400 days.
- Added activeTab, scripting and sidePanel permissions. No persistent host
  permissions, telemetry, paid service, or remote code.
- Minimum Chrome version is 116; popup switching uses action.openPopup when
  supported, otherwise the next toolbar click opens the saved popup mode.


## [0.1.3] — 2026-09-09

Selectable presentation themes. No new permissions, dependencies or external
data flows.

### Added

- Three selectable presentation themes: Original, Arcade and Editorial
- Persistent theme selection in `chrome.storage.local`, with a safe fallback
  to Original for existing or invalid saved data

### Changed

- Replaced the settings symbol with a centered outlined gear

The timer, counter, local clock, statistics, resets and milestone effects use
the same existing behavior in every theme.

## [0.1.2] — 2026-08-22

Optional local digital clock release. No new permissions, dependencies or
external data flows.

### Added

- A compact `NOW HH:MM:SS` 24-hour clock that stays independent of the elapsed
  timer and always resynchronises from system time
- Finite second, minute and hour arcade feedback with reduced-motion support

### Changed

- `CLOCK` is enabled by default for new or previously uninitialised settings;
  an explicitly saved off preference remains off

## [0.1.1] — 2026-07-21

Store listing localization. No change to the interface, the features, the stored
data format or the requested permissions.

### Added

- `_locales/en/messages.json` and `_locales/ja/messages.json` holding the
  extension name and description
- `default_locale: "en"` in the manifest

### Changed

- The manifest's `name`, `description` and `action.default_title` now reference
  the localized messages as `__MSG_extensionName__` and
  `__MSG_extensionDescription__`, so Chrome and the Web Store show Japanese text
  to Japanese users
- Release verification and packaging check the locale files, their message keys,
  the description length limit and the `_locales` entries inside the ZIP

The popup interface itself is still English only.

## [0.1.0] — 2026-07-21

Initial public release.

### Added

- Count-up timer with `HH:MM:SS` display, correct beyond 100 hours, whose
  elapsed time is derived from stored timestamps so it survives closing the
  popup and restarting the browser
- Tally counter with one increment per input
- Visible `START` / `STOP` and `COUNT` controls, plus click targets on the
  timer and count displays
- Separate hold-to-confirm resets for the timer (500 ms) and the count (500 ms)
- Session reset (650 ms hold, or hold `R`) for both at once
- Local statistics for TODAY, WEEK (Monday to Sunday), MONTH and YEAR, derived
  from a single daily history, with timer intervals split at local midnight
- Fly text on fast counting streaks
- CHAIN milestone effect on every 10th count of a session
- Original count, chain and reset sound effects generated with the Web Audio
  API — no audio files
- Settings for sound, fly text, chain effect and the subtle CRT scanlines, plus
  a confirmed `CLEAR ALL DATA` action
- Keyboard shortcuts: `Enter` to start/stop, `Space` to count, hold `R` to reset
  the session, `Esc` to leave the statistics screen
- Local-only storage in `chrome.storage.local`, requesting the `storage`
  permission and nothing else
