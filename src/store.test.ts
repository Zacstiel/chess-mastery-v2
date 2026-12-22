import { describe, expect, it } from "vitest";
import { createWriteQueue } from "./store";

describe("createWriteQueue", () => {
  it("runs writes strictly sequentially and recovers after a rejection", async () => {
    const events: string[] = [];
    let releaseFirst!: () => void;
    const firstBlocked = new Promise<void>((resolve) => {
      releaseFirst = resolve;
    });
    const enqueue = createWriteQueue<string>(async (label) => {
      events.push("start:" + label);
      if (label === "a") await firstBlocked;
      if (label === "b") throw new Error("boom");
      events.push("done:" + label);
    });

    const p1 = enqueue("a");
    const p2 = enqueue("b");
    const p3 = enqueue("c");

    await Promise.resolve();
    expect(events).toEqual(["start:a"]);

    releaseFirst();
    await p1;
    await expect(p2).rejects.toThrow("boom");
    await p3;

    expect(events).toEqual([
      "start:a",
      "done:a",
      "start:b",
      "start:c",
      "done:c",
    ]);
  });
});
