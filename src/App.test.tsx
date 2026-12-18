import { render, screen } from "@testing-library/react";
import { App } from "./App";

describe("App (demo mode)", () => {
  it("boots to the home page without crashing", async () => {
    window.matchMedia = window.matchMedia ?? ((q: string) => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {} }) as unknown as MediaQueryList);
    render(<App />);
    expect(await screen.findByText(/Team fund/, {}, { timeout: 3000 })).toBeInTheDocument();
  });
});
