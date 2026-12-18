import { describe, expect, it } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { Pager, SearchBox, useSearchPage } from "./ListControls";

const people = Array.from({ length: 23 }, (_, i) => ({ name: `Person ${i + 1}`, email: `p${i + 1}@bitdevglobal.com` }));

function Harness() {
  const s = useSearchPage(people, (p) => [p.name, p.email], 10);
  return (
    <div>
      <SearchBox value={s.query} onChange={s.setQuery} placeholder="Search name or email" />
      <ul>{s.page.items.map((p) => <li key={p.email}>{p.name}</li>)}</ul>
      <Pager page={s.page} onPage={s.setPage} />
    </div>
  );
}

describe("search + pages", () => {
  it("shows 10 at a time and moves between pages", () => {
    render(<Harness />);
    expect(screen.getAllByRole("listitem")).toHaveLength(10);
    expect(screen.getByText("1–10 of 23")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Previous page" })).toBeDisabled();
    fireEvent.click(screen.getByRole("button", { name: "Next page" }));
    fireEvent.click(screen.getByRole("button", { name: "Next page" }));
    expect(screen.getByText("21–23 of 23")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Next page" })).toBeDisabled();
  });

  it("searching filters by name or email and goes back to page 1", () => {
    render(<Harness />);
    fireEvent.click(screen.getByRole("button", { name: "Next page" }));
    fireEvent.change(screen.getByRole("searchbox"), { target: { value: "p2@" } });
    expect(screen.getAllByRole("listitem").map((li) => li.textContent)).toEqual(["Person 2"]);
    fireEvent.change(screen.getByRole("searchbox"), { target: { value: "person 1" } });
    expect(screen.getByText("1–10 of 12")).toBeInTheDocument(); // 1, 10–19, 21
  });

  it("hides the page controls when everything fits on one page", () => {
    render(<Pager page={{ items: [1], page: 1, pages: 1, from: 1, to: 1, total: 1 }} onPage={() => {}} />);
    expect(screen.queryByRole("button", { name: "Next page" })).toBeNull();
  });

  it("the clear button empties the search", () => {
    render(<Harness />);
    fireEvent.change(screen.getByRole("searchbox"), { target: { value: "zzz" } });
    fireEvent.click(screen.getByRole("button", { name: "Clear search" }));
    expect(screen.getByRole("searchbox")).toHaveValue("");
    expect(screen.getAllByRole("listitem")).toHaveLength(10);
  });
});
