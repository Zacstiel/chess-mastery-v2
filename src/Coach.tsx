import "./coach.css";
import { useState } from "react";

export interface CoachProps {
  note: string[];
  san: string;
}

const sections = [
  "Purpose",
  "Position",
  "Threat",
  "Mistake",
  "Continuation",
] as const;

export default function Coach({ note, san }: CoachProps) {
  const [expanded, toggle] = useState(false);
  return (
    <section className="coach" aria-label="Coach feedback">
      <h2 className="coach__move">{san}</h2>
      <div className={"coach__notes" + (expanded ? " expanded" : "")}>
        {note.slice(0, 5).map((text, index) => (
          <article className="coach__item" key={`${sections[index]}-${index}`}>
            <h3 className="coach__label">{sections[index]}</h3>
            <p className="coach__text">{text}</p>
          </article>
        ))}
      </div>
      <button
        className="coachToggle"
        aria-expanded={expanded}
        onClick={() => toggle(!expanded)}
      >
        {expanded ? "Show less" : "See full explanation"}
      </button>
    </section>
  );
}
