import { renderHook, waitFor, act } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import { useHlsPlayer } from "../useHlsPlayer";
import Hls, { __setSupported, __getLastInstance } from "hls.js";

vi.mock("../utils", () => {
  return {
    buildQualityOptions: (levels) =>
      levels.map((l, idx) => ({ label: `${l.height}p`, value: idx })),
    canUseNativeHls: () => false,
    HLS_CONFIG: {},
    PLAYER_CONFIG: {},
  };
});

vi.mock("hls.js", () => {
  const state = { supported: true, lastInstance: null };
  const Events = {
    MANIFEST_PARSED: "manifestParsed",
    LEVEL_SWITCHED: "levelSwitched",
    ERROR: "error",
  };
  const ErrorTypes = {
    NETWORK_ERROR: "network",
    MEDIA_ERROR: "media",
    OTHER_ERROR: "other",
  };

  class FakeHls {
    static Events = Events;
    static ErrorTypes = ErrorTypes;
    static isSupported() {
      return state.supported;
    }

    constructor() {
      this.listeners = {};
      this.levels = [{ height: 720 }, { height: 480 }];
      state.lastInstance = this;
    }

    on(event, cb) {
      this.listeners[event] = cb;
    }

    trigger(event, data) {
      this.listeners[event]?.(null, data);
    }

    attachMedia() {}
    loadSource() {}
    destroy() {
      this.destroyed = true;
    }
    startLoad() {
      this.started = true;
    }
    recoverMediaError() {
      this.recovered = true;
    }
  }

  return {
    __esModule: true,
    default: FakeHls,
    __setSupported: (v) => {
      state.supported = v;
    },
    __getLastInstance: () => state.lastInstance,
  };
});

const createVideo = () => {
  const v = document.createElement("video");
  v.pause = vi.fn();
  v.load = vi.fn();
  return v;
};

describe("useHlsPlayer", () => {
  it("reports when HLS is unsupported", async () => {
    __setSupported(false);
    const onError = vi.fn();
    const videoRef = { current: createVideo() };

    renderHook(() =>
      useHlsPlayer({
        hlsPlaylistUrl: "https://example.com/manifest.m3u8",
        autoPlay: false,
        videoRef,
        onReady: vi.fn(),
        onError,
      })
    );

    await waitFor(() => {
      expect(onError).toHaveBeenCalledWith(
        "HLS is not supported in this browser (no native HLS, no MSE)."
      );
    });
  });

  it("builds quality options after manifest is parsed", async () => {
    __setSupported(true);
    const onError = vi.fn();
    const onReady = vi.fn();
    const videoRef = { current: createVideo() };

    const { result } = renderHook(() =>
      useHlsPlayer({
        hlsPlaylistUrl: "https://example.com/manifest.m3u8",
        autoPlay: false,
        videoRef,
        onReady,
        onError,
      })
    );

    await waitFor(() => {
      expect(__getLastInstance()).not.toBeNull();
    });

    const instance = __getLastInstance();
    await act(async () => {
      instance.trigger(Hls.Events.MANIFEST_PARSED);
    });

    await waitFor(() => {
      expect(result.current.qualityOptions.length).toBeGreaterThan(0);
      expect(result.current.selectedLevel).toBe(-1);
    });
    expect(onReady).toHaveBeenCalled();
    expect(onError).not.toHaveBeenCalled();
  });
});
