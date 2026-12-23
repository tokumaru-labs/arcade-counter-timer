# Notes for reviewers — 0.4.0

Paste the block into the Developer Dashboard. Existing item cfonffmpidgimppooikhhhlceaoipkeb.

```
Arcade Counter Timer is a local count-up timer and counter. Version 0.4.0 adds theme feedback, optional ticking and nine medals. Permissions and storage schema are unchanged. No login, remote service or paid feature is needed.

1. Open the toolbar popup and press START/STOP. Closing and reopening preserves elapsed time.
2. Press COUNT three times, then UNDO repeatedly. Each operation removes one retained count and its original day's statistics. Reopen Chrome between operations to verify that undo history persists. Older aggregate counts are not retrospectively undoable; a valid one-step receipt from a prior build imports as one step.
3. Settings offers Space Age, Arcade, Editorial, Steampunk, Art Deco and Nixie. Space Age replaces the old default while preserving all records. Steampunk flips changed digit halves; Nixie shows complete glass housings. Sound and effects are optional, and reduced motion is respected.
4. Try the existing FLOATING mode on a normal HTTPS page and the native SIDE PANEL. All views share the same timer, counts and undo history. Protected browser/Web Store pages cannot host floating UI.
5. Hold RESET TIMER, RESET COUNT or SESSION RESET. Daily statistics remain; all undo history clears. START/STOP, theme and ordinary settings changes preserve undo history. Use disposable data for reset tests. CLEAR ALL DATA remains confirmation-protected.
6. Update the existing item without uninstalling. Records/settings, undo history and any existing upgradeBackupV020 snapshot remain. Updating from 0.3.1 announces effects, ticking and medals once. Fresh installs show no update notice.

7. With SOUND and TICKING SOUND on, listen for ticks during visible timing. Stop to silence them. On a fresh profile press COUNT ten times, then open the top medal to see achievements and personal best days. Select an earned medal. Progress is derived locally from recorded counts, times and active days.

Only storage, activeTab, scripting and sidePanel are requested. No persistent host permissions. User-triggered code places its own UI without extracting page contents. A local worker serializes changes. Stored records include timer, count, local undo history, daily totals, preferences, an existing recovery snapshot and notice receipt. Nothing is transmitted. All fonts, images and scripts are bundled; attribution is accessible in settings.
```
