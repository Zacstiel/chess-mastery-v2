import { useState } from "react";
import type { Panel } from "./DrillView";
import type { Check } from "./scan";
export default function ScanPanel({
  questions,
  draft,
  d,
  update,
}: Panel & { questions: Check[] }) {
  const index = draft.checks ?? 0;
  const question = questions[index];
  const [feedback, setFeedback] = useState("");
  if (!question)
    return (
      <p>Now play your move. Check the opponent’s strongest reply first.</p>
    );
  const opts = [question.right, question.wrong];
  if ((index + d.n) % 2) opts.reverse();
  return (
    <div className="scan">
      <p>
        <strong>
          Check {index + 1} of {questions.length}
        </strong>{" "}
        · {question.prompt}
      </p>
      <div className="answers">
        {opts.map((o) => (
          <button
            key={o}
            onClick={() => {
              const ok = o === question.right;
              setFeedback(ok ? "" : question.why);
              update(
                {
                  checks: index + Number(ok),
                  picks: [...(draft.picks ?? []), o],
                },
                ok ? {} : { missed: true },
              );
            }}
          >
            {o}
          </button>
        ))}
      </div>
      {feedback && <p role="status">{feedback}</p>}
    </div>
  );
}
