/**
 * Video player configuration constants
 */
export const PLAYER_CONFIG = {
  // UI update throttling interval (milliseconds)
  UI_UPDATE_INTERVAL_MS: 125, // ~8 FPS

  // Seek step for keyboard navigation (seconds)
  SEEK_STEP_SECONDS: 5,

  // Volume adjustment step
  VOLUME_STEP: 0.1,

  // Timeline visual configuration
  TIMELINE_HEIGHT_PX: 5,
  TIMELINE_GAP_PX: 3,
  TIMELINE_THUMB_WIDTH_PX: 18,
  TIMELINE_THUMB_HEIGHT_PX: 4,
};

/**
 * HLS.js configuration
 */
export const HLS_CONFIG = {
  enableWorker: true,
  lowLatencyMode: false,
  backBufferLength: 60,
};

/**
 * Default video player settings
 */
export const DEFAULT_SETTINGS = {
  autoPlay: false,
  muted: false,
  volume: 0.8,
  quality: -1, // -1 = Auto
};
