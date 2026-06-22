# Excel Ladder repaired package

## Fixes applied

1. Restored the project structure expected by the app:
   - JavaScript files are in `/js/`
   - PWA icons are in `/icons/`
   - `index.html`, `styles.css`, `manifest.json`, and `service-worker.js` are at the repo root

2. Replaced the app shell with a stronger launcher:
   - sticky command deck for Home, Map, Practice, Badges, and Settings
   - live XP, streak, and daily quest chips
   - dark/light theme toggle
   - visible loading state and missing-file diagnostics
   - robust script loader that can load from `/js/` or, as a fallback, from the repo root

3. Bumped the service-worker cache from `excel-ladder-v1` to `excel-ladder-v2` so browsers with an older cached shell are forced to refresh.

4. Removed `maximum-scale=1.0` from the viewport meta tag in the new HTML so users can zoom when needed.

No curriculum, question bank, progress, reward, or game engine logic was changed.
