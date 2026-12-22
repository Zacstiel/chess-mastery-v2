import { curriculum } from "./curriculum";

export type Lesson = {
  moves: string[];
  san: string;
  from: string;
  to: string;
  choices: Record<
    string,
    { loss: number; reply: string; capture: string | null }
  >;
};
export type Question = [string, string, string, string, number, string];
export type AcademyUnit = {
  id: string;
  course: string;
  chapter: string;
  number: number;
  title: string;
  side: "w" | "b";
  objective: string;
  main: string[];
  deviation: string[];
  scenario: string[];
  quiz: string[];
  transfer: string[];
};
export const firstUnit = "london-1";
const phase5Specs: { id: string; side: "w" | "b"; number: number }[] = [
  { id: "london2", side: "w", number: 2 },
  { id: "italian", side: "w", number: 1 },
  { id: "english", side: "w", number: 1 },
  { id: "caro", side: "b", number: 1 },
  { id: "qgd", side: "b", number: 1 },
  { id: "anti", side: "b", number: 1 },
  { id: "englishblack", side: "b", number: 1 },
  { id: "reti", side: "b", number: 1 },
];
export const units: Record<string, AcademyUnit> = {
  [firstUnit]: {
    id: firstUnit,
    course: "London System",
    chapter: "The classical center",
    number: 1,
    title: "Building a Flexible London Setup",
    side: "w",
    objective: "Build your center before opening the position.",
    main: Array.from({ length: 8 }, (_, i) => "m" + (i + 1)),
    deviation: ["d4", "d5", "d6"],
    scenario: Array.from({ length: 7 }, (_, i) => "s" + (i + 9)),
    quiz: ["d5", "s9", "s12", "s11"],
    transfer: Array.from({ length: 15 }, (_, i) => "x" + (i + 1)),
  },
  ...Object.fromEntries(
    phase5Specs.map(({ id, side, number }) => {
      const copy = curriculum[id];
      return [
        id,
        {
          id,
          side,
          number,
          course: copy.course,
          chapter: copy.chapter,
          title: copy.title,
          objective: copy.objective,
          main: Array.from({ length: 6 }, (_, i) => `${id}-m${i + 1}`),
          deviation: Array.from({ length: 3 }, (_, i) => `${id}-d${i + 1}`),
          scenario: Array.from({ length: 5 }, (_, i) => `${id}-s${i + 1}`),
          quiz: ["m6", "d1", "s1", "s5"].map((step) => `${id}-${step}`),
          transfer: [`${id}-x1`],
        },
      ];
    }),
  ),
};
export function unitFor(id: string) {
  return units[id.split("-")[0]] ?? units[firstUnit];
}
export function activeUnit(t: { unitId?: string }) {
  return units[t.unitId ?? firstUnit] ?? units[firstUnit];
}
export const sharedCards = new Map<string, string>([
  ["london2-m1", "m1"],
  ["anti-m1", "qgd-m1"],
]);
