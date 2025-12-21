#  Custom HLS Video Player (React)

A production-level custom video player built with **React, Vite, Tailwind CSS and HLS.js**.  
The project demonstrates advanced control over video playback, timeline seeking, chapters, and quality selection.

---

##  Features

- HLS video playback using `hls.js`
- Custom timeline with:
  - Seek support (click & drag)
  - Progress indicator
  - Hover tooltip
- Chapter markers on the timeline
- Play / Pause controls
- Volume control
- Playback time indicator
- Quality selector (auto + manual levels)
- Fully custom UI (no native video controls)
- Tailwind-only styling

---

##  Tech Stack

- React
- Vite
- Tailwind CSS
- HLS.js

---

##  Project Structure

```txt
src/
├─ components/
│  ├─ VideoPlayer.jsx
│  ├─ TimelineStatic.jsx
│  ├─ ControlsRow.jsx
│  ├─ QualityMenu.jsx
│  └─ icons/
├─ utils/
│  ├─ clamp.js
│  └─ formatTime.js
├─ App.jsx
└─ main.jsx
---
##  Getting Started
  
 -  npm install
 -  npm run dev