import { describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import TrainHub, { type TrainHubModule } from "./TrainHub";

const modules: TrainHubModule[] = [
  {
    id: "tactics",
    title: "Tactics",
    description: "Spot forcing moves and convert your advantage.",
    done: 2,
    total: 5,
    resume: true,
    items: [
      { title: "Loose pieces", done: true },
      { title: "Back rank", done: false },
    ],
  },
  ...["Calculation", "Endgames", "Strategy", "Defence"].map((title, index) => ({
    id: `module-${index}`,
    title,
    description: "A focused training module.",
    done: index,
    total: 4,
    resume: false,
    items: [{ title: `${title} drill`, done: false }],
  })),
];

describe("TrainHub", () => {
  it("renders all modules and aggregate progress in server markup", () => {
    const html = renderToStaticMarkup(
      <TrainHub modules={modules} home={vi.fn()} start={vi.fn()} />,
    );

    expect(html).toContain("Train your chess");
    expect(html).toContain("8 of 21 drills completed");
    for (const module of modules) expect(html).toContain(module.title);
    expect(html).toContain("Resume");
    expect(html).toContain("Start training");
  });

  it("offers expandable drill choices with accessible state", () => {
    const html = renderToStaticMarkup(
      <TrainHub modules={modules} home={vi.fn()} start={vi.fn()} />,
    );

    expect(html).toContain('aria-expanded="false"');
    expect(html).toContain('aria-controls="train-drills-tactics"');
    expect(html).not.toContain("Loose pieces</span>");
  });
});
