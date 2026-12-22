import { describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import Openings, { type OpeningUnit } from "./Openings";

const units: OpeningUnit[] = [
  {
    id: "italian-1",
    course: "Italian Game",
    chapter: "The opening setup",
    title: "Claim the centre",
    side: "w",
    number: 1,
    done: 3,
    total: 5,
    objective: "Develop with purpose and support e4.",
  },
  {
    id: "caro-1",
    course: "Caro-Kann Defence",
    chapter: "The opening setup",
    title: "Meet 1.e4",
    side: "b",
    number: 1,
    done: 1,
    total: 4,
    objective: "Build a solid pawn chain.",
  },
];
const render = () =>
  renderToStaticMarkup(
    <Openings
      units={units}
      active="italian-1"
      onSelect={vi.fn()}
      home={vi.fn()}
    />,
  );

describe("Openings catalog", () => {
  it("shows White courses, selected unit, and real aggregate progress", () => {
    const html = render();
    expect(html).toContain("Italian Game");
    expect(html).toContain("Claim the centre");
    expect(html).toContain('aria-current="step"');
    expect(html).toContain("3");
    expect(html).not.toContain("Caro-Kann Defence");
  });
  it("provides side tabs and a Home action", () => {
    const html = render();
    expect(html).toContain('aria-label="Choose side"');
    expect(html).toContain('aria-selected="true"');
    expect(html).toContain("Home</button>");
    expect(html).toContain("Your progress");
  });
});
