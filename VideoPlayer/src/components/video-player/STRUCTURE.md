# Video Player – Structure

How the player is organized and how to import things cleanly.

## Directory tree (focused)

```
src/components/video-player/
    VideoPlayer.jsx          # thin orchestrator: wires hooks + UI
    index.js                 # public export

    hooks/                   # logic by responsibility
        index.js
        useHlsPlayer.js        # HLS lifecycle + quality
        useVideoState.js       # media events and state
        useVideoControls.js    # play/pause/seek/volume/fullscreen

    Controls/                # dumb controls UI
        ControlsRow.jsx
        index.js

    QualityMenu/             # quality dropdown
        QualityMenu.jsx
        index.js

    Timeline/                # timeline parts
        TimelineTooltip.jsx

    components/              # shared UI
        TimelineStatic.jsx     # timeline with chapters + seek
        IconButton.jsx
        PrimaryIconButton.jsx
        icons/                 # SVGs
            PlayIcon.jsx ...

    utils/                   # helpers + config
        index.js               # central import point
        constants.js           # PLAYER_CONFIG/HLS_CONFIG/DEFAULT_SETTINGS
        helpers.js             # clamp, buildQualityOptions, etc.
        time.js                # formatTime
```

## What each layer does

- VideoPlayer.jsx: owns refs, hooks, UI wiring; computes chapter percentages; only UI state is the quality menu.
- hooks/useHlsPlayer.js: create/destroy Hls.js, detect native HLS, build qualityOptions, handle errors, expose applyQuality.
- hooks/useVideoState.js: listen to media events (play/pause/ended/error/durationchange/timeupdate); track duration/currentTime/seekPct with throttling.
- hooks/useVideoControls.js: wrap media actions (play/pause, mute/volume, seek start/move/end, fullscreen) with no UI logic.
- Controls / QualityMenu / Timeline*: dumb components that receive data/handlers and render.
- utils/: config and helpers; always import from index.js to keep the API stable.

## Correct imports

```javascript
// Main component
import VideoPlayer from "./components/video-player";

// Hooks (internal/extending)
import { useHlsPlayer, useVideoState, useVideoControls } from "./components/video-player/hooks";

// UI components
import ControlsRow from "./components/video-player/Controls";
import QualityMenu from "./components/video-player/QualityMenu";

// Utilities
import { formatTime, PLAYER_CONFIG, DEFAULT_SETTINGS } from "./components/video-player/utils";
```

Avoid deep file imports (e.g., utils/time.js or Controls/ControlsRow.jsx); prefer the folder index to keep the surface stable.

## Short dev rules

- Single responsibility per hook/component; UI stays logic-free.
- PropTypes on components; brief JSDoc for complex functions.
- No magic numbers: take values from constants.
- New components: place in the right folder, add PropTypes, export via index.js if consumed externally.
