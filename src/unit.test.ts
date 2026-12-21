import { describe, expect, it } from "vitest";
import { completed } from "./Unit";

describe("unit progress", () => {
  it("counts unique logged ids that belong to the stage path", () => {
    expect(
      completed(
        [
          { stage: "Learn", id: "m1" },
          { stage: "Learn", id: "m1" },
          { stage: "Learn", id: "unknown" },
          { stage: "Guided", id: "m2" },
        ],
        "Learn",
      ),
    ).toBe(1);
  });

  it("counts only ids valid for the requested stage", () => {
    expect(
      completed(
        [
          { stage: "Deviation", id: "d4" },
          { stage: "Learn", id: "d4" },
        ],
        "Deviation",
      ),
    ).toBe(1);
    expect(completed([], "Quiz")).toBe(0);
  });
});
