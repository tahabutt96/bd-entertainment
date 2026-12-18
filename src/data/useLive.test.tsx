import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, renderHook } from "@testing-library/react";
import type { Topic } from "./api";

// A fake database: tests call fire(kind) to pretend someone else changed it.
const listeners = new Map<string, Set<() => void>>();
const fire = (kind: string) => listeners.get(kind)?.forEach((fn) => fn());
vi.mock("./api", () => ({
  api: {
    watch: (topic: Topic, onChange: () => void) => {
      const set = listeners.get(topic.kind) ?? new Set();
      set.add(onChange);
      listeners.set(topic.kind, set);
      return () => set.delete(onChange);
    },
  },
}));

import { useLive } from "./useLive";

beforeEach(() => { vi.useFakeTimers(); listeners.clear(); });
afterEach(() => vi.useRealTimers());

async function settle() {
  await act(async () => { await vi.runAllTimersAsync(); });
}

describe("useLive", () => {
  it("loads once, then reloads quietly when a watched collection changes", async () => {
    let n = 0;
    const fn = vi.fn(async () => ++n);
    const { result } = renderHook(() => useLive(fn, [], [{ kind: "users" }]));
    await settle();
    expect(result.current.data).toBe(1);

    const loadingSeen: boolean[] = [];
    act(() => fire("users"));
    loadingSeen.push(result.current.loading);
    await settle();
    expect(fn).toHaveBeenCalledTimes(2);
    expect(result.current.data).toBe(2);
    expect(loadingSeen).toEqual([false]); // no skeleton flash on live updates
  });

  it("folds a burst of changes into one reload", async () => {
    const fn = vi.fn(async () => "x");
    renderHook(() => useLive(fn, [], [{ kind: "payments" }, { kind: "months" }]));
    await settle();
    act(() => { fire("payments"); fire("months"); fire("payments"); });
    await settle();
    expect(fn).toHaveBeenCalledTimes(2);
  });

  it("ignores changes to collections it doesn't watch", async () => {
    const fn = vi.fn(async () => "x");
    renderHook(() => useLive(fn, [], [{ kind: "events" }]));
    await settle();
    act(() => fire("ideas"));
    await settle();
    expect(fn).toHaveBeenCalledTimes(1);
  });

  it("stops listening when the page closes", async () => {
    const fn = vi.fn(async () => "x");
    const { unmount } = renderHook(() => useLive(fn, [], [{ kind: "users" }]));
    await settle();
    unmount();
    expect(listeners.get("users")?.size ?? 0).toBe(0);
  });
});
