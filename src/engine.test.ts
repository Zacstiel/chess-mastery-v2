import { it, expect } from "vitest";
import { parseInfo } from "./engine";
import { replay } from "./game";
it("normalizes scores to White and validates variations", () => {
  const start = replay([], 0).fen();
  const black = replay(["e4"], 1).fen();
  expect(parseInfo(start, "info depth 8 score cp 24 pv e2e4 e7e5")?.value).toBe(
    24,
  );
  expect(parseInfo(black, "info depth 9 score cp 32 pv e7e5")?.value).toBe(-32);
  expect(parseInfo(black, "info depth 9 score mate -3 pv e7e5")?.value).toBe(3);
  expect(parseInfo(start, "info depth 8 score cp 24 pv e2e5")).toBeNull();
});
