import { renderHook, act } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import { useVideoControls } from "../useVideoControls";

const makeDeps = (videoOverrides = {}) => {
  const video = {
    paused: true,
    currentTime: 0,
    play: vi.fn(() => Promise.resolve()),
    pause: vi.fn(),
    requestFullscreen: vi.fn(),
    ...videoOverrides,
  };

  return {
    videoRef: { current: video },
    playerRef: { current: document.createElement("div") },
    durationRef: { current: 100 },
    isSeekingRef: { current: false },
    setCurrentTime: vi.fn(),
    setSeekPct: vi.fn(),
    setErr: vi.fn(),
  };
};

describe("useVideoControls", () => {
  it("plays then pauses and clears error", async () => {
    const deps = makeDeps();
    const { result } = renderHook(() =>
      useVideoControls(deps.videoRef, deps.playerRef, {
        durationRef: deps.durationRef,
        isSeekingRef: deps.isSeekingRef,
        setCurrentTime: deps.setCurrentTime,
        setSeekPct: deps.setSeekPct,
        setErr: deps.setErr,
      })
    );

    await act(async () => {
      await result.current.togglePlay();
    });
    expect(deps.setErr).toHaveBeenCalledWith("");
    expect(deps.videoRef.current.play).toHaveBeenCalled();

    // simulate now playing
    deps.videoRef.current.paused = false;
    await act(async () => {
      await result.current.togglePlay();
    });
    expect(deps.videoRef.current.pause).toHaveBeenCalled();
  });

  it("sets error when play is blocked", async () => {
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    const playError = new Error("blocked");
    const deps = makeDeps({ play: vi.fn(() => Promise.reject(playError)) });
    const { result } = renderHook(() =>
      useVideoControls(deps.videoRef, deps.playerRef, {
        durationRef: deps.durationRef,
        isSeekingRef: deps.isSeekingRef,
        setCurrentTime: deps.setCurrentTime,
        setSeekPct: deps.setSeekPct,
        setErr: deps.setErr,
      })
    );

    await act(async () => {
      await result.current.togglePlay();
    });
    expect(deps.setErr).toHaveBeenCalledWith(
      "Play failed (browser blocked it). Try muting or user gesture."
    );

    errorSpy.mockRestore();
  });

  it("seeks and clamps to duration", () => {
    const deps = makeDeps();
    const { result } = renderHook(() =>
      useVideoControls(deps.videoRef, deps.playerRef, {
        durationRef: deps.durationRef,
        isSeekingRef: deps.isSeekingRef,
        setCurrentTime: deps.setCurrentTime,
        setSeekPct: deps.setSeekPct,
        setErr: deps.setErr,
      })
    );

    act(() => {
      result.current.onSeekStart(50);
    });
    expect(deps.isSeekingRef.current).toBe(true);
    expect(deps.setSeekPct).toHaveBeenCalledWith(50);

    act(() => {
      result.current.onSeekMove(60);
    });
    expect(deps.setSeekPct).toHaveBeenCalledWith(60);

    act(() => {
      result.current.onSeekEnd(150);
    });
    expect(deps.isSeekingRef.current).toBe(false);
    expect(deps.videoRef.current.currentTime).toBe(100);
    expect(deps.setCurrentTime).toHaveBeenCalledWith(100);
  });
});
