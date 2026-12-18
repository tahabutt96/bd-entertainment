import { describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, renderHook, screen } from "@testing-library/react";
import { BusyButton, useBusy } from "./busy";

function deferred() {
  let resolve!: () => void;
  let reject!: (e: unknown) => void;
  const promise = new Promise<void>((res, rej) => { resolve = res; reject = rej; });
  return { promise, resolve, reject };
}

describe("useBusy", () => {
  it("ignores a second run while the first is still going", async () => {
    const { result } = renderHook(() => useBusy());
    const d = deferred();
    const fn = vi.fn(() => d.promise);
    let first!: Promise<unknown>;
    act(() => {
      first = result.current.run("approve:u1", fn);
      void result.current.run("approve:u1", fn); // double click
      void result.current.run("decline:u1", fn); // another button in the same row
    });
    expect(fn).toHaveBeenCalledTimes(1);
    expect(result.current.busy).toBe("approve:u1");
    await act(async () => { d.resolve(); await first; });
    expect(result.current.busy).toBeNull();
  });

  it("can run again once the first run has finished", async () => {
    const { result } = renderHook(() => useBusy());
    const fn = vi.fn(async () => {});
    await act(async () => { await result.current.run("a", fn); });
    await act(async () => { await result.current.run("a", fn); });
    expect(fn).toHaveBeenCalledTimes(2);
  });

  it("releases the lock when the action fails", async () => {
    const { result } = renderHook(() => useBusy());
    await act(async () => {
      await expect(result.current.run("a", () => Promise.reject(new Error("offline")))).rejects.toThrow("offline");
    });
    expect(result.current.busy).toBeNull();
    const fn = vi.fn(async () => {});
    await act(async () => { await result.current.run("a", fn); });
    expect(fn).toHaveBeenCalledTimes(1);
  });
});

describe("BusyButton", () => {
  it("is disabled and shows a spinner while busy", () => {
    render(<BusyButton busy onClick={() => {}}>Approve</BusyButton>);
    const btn = screen.getByRole("button", { name: /approve/i });
    expect(btn).toBeDisabled();
    expect(btn).toHaveAttribute("aria-busy", "true");
    expect(btn.querySelector("[data-spinner]")).not.toBeNull();
  });

  it("works normally when not busy", () => {
    const onClick = vi.fn();
    render(<BusyButton busy={false} onClick={onClick}>Approve</BusyButton>);
    const btn = screen.getByRole("button", { name: /approve/i });
    expect(btn).toBeEnabled();
    expect(btn.querySelector("[data-spinner]")).toBeNull();
    fireEvent.click(btn);
    expect(onClick).toHaveBeenCalledTimes(1);
  });
});
