/**
 * Clamps a number between min and max values
 * @param {number} n - The number to clamp
 * @param {number} min - Minimum value
 * @param {number} max - Maximum value
 * @returns {number} Clamped value
 */
export function clamp(n, min, max) {
  if (!Number.isFinite(n)) return min;
  return Math.min(max, Math.max(min, n));
}

/**
 * Builds quality options array from HLS levels
 * Deduplicates by height and selects highest bitrate for each resolution
 * @param {Array} levels - HLS levels array
 * @returns {Array} Quality options with Auto + resolutions
 */
export function buildQualityOptions(levels = []) {
  // Auto + איכויות אמיתיות, עם דה-דופ לפי height (ניקח bitrate גבוה לכל height)
  const mapped = (levels || []).map((l, idx) => ({
    levelIndex: idx,
    height: Number.isFinite(l?.height) ? l.height : 0,
    bitrate: Number.isFinite(l?.bitrate) ? l.bitrate : 0,
  }));

  const byHeight = new Map(); // height -> best idx
  const noHeight = [];

  for (const item of mapped) {
    if (item.height > 0) {
      const prev = byHeight.get(item.height);
      if (!prev || item.bitrate > prev.bitrate) byHeight.set(item.height, item);
    } else {
      noHeight.push(item);
    }
  }

  const heights = [...byHeight.values()]
    .sort((a, b) => b.height - a.height)
    .map((x) => ({ levelIndex: x.levelIndex, label: `${x.height}p` }));

  const other = noHeight
    .filter((x, i, arr) => arr.findIndex((y) => y.bitrate === x.bitrate) === i)
    .map((x) => ({
      levelIndex: x.levelIndex,
      label: x.bitrate
        ? `${Math.round(x.bitrate / 1000)} kbps`
        : `Level ${x.levelIndex + 1}`,
    }));

  return [{ levelIndex: -1, label: "Auto" }, ...heights, ...other];
}

/**
 * Checks if native HLS is supported (Safari/iOS)
 * @returns {boolean} True if native HLS is supported
 */
export function canUseNativeHls() {
  const v = document.createElement("video");
  return Boolean(v.canPlayType("application/vnd.apple.mpegurl"));
}
