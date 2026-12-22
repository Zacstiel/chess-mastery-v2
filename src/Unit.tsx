import { Check, ChevronRight } from "lucide-react";
import { initial, path, stages } from "./training";
import "./unit.css";

type UnitStage = (typeof stages)[number];
type UnitProps = {
  unitId?: string;
  log: { stage: string; id: string }[];
  active?: string;
  onSelect: (stage: UnitStage) => void;
};

export function completed(
  log: UnitProps["log"],
  stage: UnitStage,
  unitId?: string,
) {
  const valid = new Set(path({ ...initial, unitId, stage }));
  return new Set(
    log
      .filter((entry) => entry.stage === stage && valid.has(entry.id))
      .map((entry) => entry.id),
  ).size;
}

export default function Unit({ unitId, log, active, onSelect }: UnitProps) {
  return (
    <ol className="unit-list">
      {stages.map((stage) => {
        const count = completed(log, stage, unitId);
        const total = path({ ...initial, unitId, stage }).length;
        const selected = active === stage;
        return (
          <li key={stage}>
            <button
              type="button"
              className={`unit-row${selected ? " is-active" : ""}`}
              aria-current={selected ? "step" : undefined}
              onClick={() => onSelect(stage)}
            >
              <span className="unit-stage">{stage}</span>
              <span className="unit-progress">
                {count} / {total}
              </span>
              {count === total && (
                <Check
                  className="unit-check"
                  aria-label="Completed positions"
                />
              )}
              <ChevronRight className="unit-chevron" aria-hidden="true" />
            </button>
          </li>
        );
      })}
    </ol>
  );
}
