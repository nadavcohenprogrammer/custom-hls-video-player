
# Video Player (Yeda Labs Assignment)

HLS video player built to the provided Figma: chapters, quality switcher, and full controls without third-party player wrappers.

## Features

- Custom player with play/pause, volume/mute, fullscreen
- HLS streaming via hls.js with native-HLS fallback (Safari/iOS)
- Quality switching (Auto + per-resolution options)
- Chapter-aware timeline with hover tooltip and seek
- Responsive layout styled with Tailwind v4

## Stack

- React 19, Vite 7
- Tailwind CSS v4
- hls.js
- PropTypes for runtime typing

## Install & Run

```bash
npm install
npm run dev
# build / preview
npm run build
npm run preview
# tests
npm test -- --watch=false
```

Dev server defaults to http://localhost:5173 (Vite will pick another port if busy).

## Structure

```
src/components/video-player/
    VideoPlayer.jsx          # orchestration only
    hooks/                   # state, controls, HLS
    Controls/                # dumb controls bar
    QualityMenu/             # quality dropdown
    Timeline/                # timeline tooltip
    components/              # timeline, icons
    utils/                   # constants/helpers/time
```
See [src/components/video-player/STRUCTURE.md](src/components/video-player/STRUCTURE.md) for the detailed breakdown.

## Notes on Implementation

- HLS: detect native support; otherwise init hls.js, attach/destroy cleanly, expose quality options and errors.
- Controls: hooks split by responsibility (state, controls, HLS). Components stay dumb and receive handlers/flags only.
- Timeline: chapter percentages derived from duration; seeking uses refs to avoid noisy re-renders.
- Performance: throttled `timeupdate` (~125ms) and memoized chapter math; cleanup for listeners/HLS instances.

## Tests

- Vitest + Testing Library with jsdom.
- Unit coverage for `useVideoControls` (play/pause/mute/seek) and `useHlsPlayer` (unsupported notice, manifest parsed options).

