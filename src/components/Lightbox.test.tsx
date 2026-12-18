import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { Lightbox, ZoomButton } from "./Lightbox";

const items = [
  { type: "image" as const, url: "https://res.cloudinary.com/x/image/upload/v1/a.webp" },
  { type: "image" as const, url: "https://res.cloudinary.com/x/image/upload/v1/b.webp" },
  { type: "image" as const, url: "https://res.cloudinary.com/x/image/upload/v1/c.webp" },
];

function swipe(el: Element, from: number, to: number) {
  fireEvent.touchStart(el, { touches: [{ clientX: from, clientY: 300 }] });
  fireEvent.touchEnd(el, { changedTouches: [{ clientX: to, clientY: 300 }] });
}

describe("Lightbox", () => {
  it("next and previous buttons move through the photos and wrap around", () => {
    const onIndex = vi.fn();
    const { rerender } = render(<Lightbox items={items} index={2} onIndex={onIndex} onClose={() => {}} />);
    fireEvent.click(screen.getByRole("button", { name: "Next" }));
    expect(onIndex).toHaveBeenLastCalledWith(0);
    rerender(<Lightbox items={items} index={0} onIndex={onIndex} onClose={() => {}} />);
    fireEvent.click(screen.getByRole("button", { name: "Previous" }));
    expect(onIndex).toHaveBeenLastCalledWith(2);
  });

  it("tapping an arrow does not close the viewer", () => {
    const onClose = vi.fn();
    render(<Lightbox items={items} index={0} onIndex={() => {}} onClose={onClose} />);
    fireEvent.click(screen.getByRole("button", { name: "Next" }));
    expect(onClose).not.toHaveBeenCalled();
  });

  it("swiping left shows the next photo, swiping right the previous", () => {
    const onIndex = vi.fn();
    render(<Lightbox items={items} index={1} onIndex={onIndex} onClose={() => {}} />);
    const viewer = screen.getByRole("dialog");
    swipe(viewer, 300, 100);
    expect(onIndex).toHaveBeenLastCalledWith(2);
    swipe(viewer, 100, 300);
    expect(onIndex).toHaveBeenLastCalledWith(0);
  });

  it("a tiny finger movement is not a swipe", () => {
    const onIndex = vi.fn();
    render(<Lightbox items={items} index={1} onIndex={onIndex} onClose={() => {}} />);
    swipe(screen.getByRole("dialog"), 200, 180);
    expect(onIndex).not.toHaveBeenCalled();
  });

  it("a single photo has no arrows or counter", () => {
    render(<Lightbox items={items.slice(0, 1)} index={0} onIndex={() => {}} onClose={() => {}} />);
    expect(screen.queryByRole("button", { name: "Next" })).toBeNull();
    expect(screen.queryByText("1 / 1")).toBeNull();
  });
});

describe("ZoomButton", () => {
  it("opens the photo full size when tapped and closes again", () => {
    render(<ZoomButton url="https://res.cloudinary.com/x/image/upload/v1/me.png" label="View Bilal's photo"><img alt="" src="thumb.png" /></ZoomButton>);
    fireEvent.click(screen.getByRole("button", { name: "View Bilal's photo" }));
    expect(screen.getByRole("dialog", { name: "Media viewer" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Close" }));
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("is just the picture when there is no photo URL", () => {
    render(<ZoomButton url={undefined}><span>BA</span></ZoomButton>);
    expect(screen.queryByRole("button")).toBeNull();
    expect(screen.getByText("BA")).toBeInTheDocument();
  });
});
