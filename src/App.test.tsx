import { render, screen } from "@testing-library/react";
import { App } from "./App";

// Run against the in-memory sample data even when Firebase is configured.
vi.mock("./config", async (importOriginal) => ({ ...(await importOriginal<typeof import("./config")>()), DEMO: true }));

describe("App (demo mode)", () => {
  beforeEach(() => {
    window.matchMedia = window.matchMedia ?? ((q: string) => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {} }) as unknown as MediaQueryList);
    // Newer Chrome returns a Promise from scrollTo; effects must not return it.
    window.scrollTo = (() => Promise.resolve()) as unknown as typeof window.scrollTo;
  });

  it("boots to the home page without crashing", async () => {
    const { unmount } = render(<App />);
    expect(await screen.findByText(/Team fund/, {}, { timeout: 3000 })).toBeInTheDocument();
    expect(() => unmount()).not.toThrow();
    expect(screen.queryByText(/Something went wrong/)).not.toBeInTheDocument();
  });
});
