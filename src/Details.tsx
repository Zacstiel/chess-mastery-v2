import { useEffect } from "react";
import { useRef, useState } from "react";
import { X } from "lucide-react";
import "./details.css";

type DetailsProps = {
  reviews: { label: string; dueAt: number }[];
  skills: {
    name: string;
    mastery: number | null;
    confidence: number;
    independent: string;
    assisted: string;
    retention: number | null;
    transfer: string;
    seconds: number | null;
    failures: number;
    next: number | null;
  }[];
  plan: { days: number; goal: string; started: number };
  patterns?: Record<string, number>;
  weakPuzzleFocus?: { theme: string; label: string; reason: string };
  onOpenWeakPuzzles?: (theme: string) => void;
  curriculum?: {
    completedModules: number;
    totalModules: number;
    dueCount: number;
    dueModule: string | null;
    nextModule: string | null;
    nextTitle: string | null;
    href: string;
  };
  onOpenCurriculum?: (href: string) => void;
  onPlan: (days: number, goal: string) => void;
  onReview: () => void;
};

type Panel = "review" | "plan" | "skills";
const goals = [
  "Opening recall",
  "Threat recognition",
  "Middlegame planning",
] as const;

function percent(value: number | null) {
  return value === null ? "Not measured" : `${Math.round(value)}%`;
}

function date(value: number | null) {
  return value === null
    ? "Not scheduled"
    : new Intl.DateTimeFormat("en", {
        month: "short",
        day: "numeric",
        hour: "numeric",
        minute: "2-digit",
      }).format(value);
}

export default function Details({
  reviews,
  skills,
  plan,
  patterns,
  weakPuzzleFocus,
  onOpenWeakPuzzles,
  curriculum,
  onOpenCurriculum,
  onPlan,
  onReview,
}: DetailsProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [panel, setPanel] = useState<Panel>("review");
  const [days, setDays] = useState(plan.days);
  const [goal, setGoal] = useState<(typeof goals)[number]>(
    goals.includes(plan.goal as (typeof goals)[number])
      ? (plan.goal as (typeof goals)[number])
      : goals[0],
  );
  const due = reviews.filter((review) => review.dueAt <= Date.now());
  const elapsed = Math.max(
    1,
    Math.floor((Date.now() - plan.started) / 86_400_000) + 1,
  );
  const topPatterns = Object.entries(patterns ?? {})
    .filter(([, count]) => count > 0)
    .sort((a, b) => b[1] - a[1])
    .map(([name]) => name);

  useEffect(() => {
    const show = () => {
      if (location.hash === "#training?reviews") {
        open("review");
        history.replaceState(null, "", "#training");
      }
    };
    show();
    window.addEventListener("hashchange", show);
    return () => window.removeEventListener("hashchange", show);
  }, [plan.days, plan.goal]);
  function open(next: Panel) {
    setPanel(next);
    setDays(plan.days);
    setGoal(
      goals.includes(plan.goal as (typeof goals)[number])
        ? (plan.goal as (typeof goals)[number])
        : goals[0],
    );
    dialog.current?.showModal();
  }

  return (
    <div className="details">
      <nav className="details__actions" aria-label="Training details">
        <button type="button" onClick={() => open("review")}>
          Review <span className="details__count">{due.length}</span>
        </button>
        <button type="button" onClick={() => open("plan")}>
          Plan
        </button>
        <button type="button" onClick={() => open("skills")}>
          Skills
        </button>
      </nav>
      <dialog
        className="details__dialog"
        ref={dialog}
        aria-labelledby="details-title"
      >
        <header className="details__header">
          <div>
            <p className="details__eyebrow">Training details</p>
            <h2 id="details-title">
              {panel === "review"
                ? "Review queue"
                : panel === "plan"
                  ? "Your plan"
                  : "Skills"}
            </h2>
          </div>
          <button
            className="details__close"
            type="button"
            aria-label="Close dialog"
            onClick={() => dialog.current?.close()}
          >
            <X size={18} />
          </button>
        </header>
        {panel === "review" && (
          <section className="details__body">
            <p className="details__intro">
              {due.length
                ? `${due.length} position${due.length === 1 ? "" : "s"} ready to review.`
                : "Nothing is due right now."}
            </p>
            <ul className="details__list">
              {reviews.map((review, index) => (
                <li key={`${review.label}-${index}`}>
                  <span>{review.label}</span>
                  <span
                    className={
                      review.dueAt <= Date.now()
                        ? "details__due"
                        : "details__muted"
                    }
                  >
                    {review.dueAt <= Date.now() ? "Due" : date(review.dueAt)}
                  </span>
                </li>
              ))}
            </ul>
            <button
              className="details__primary"
              type="button"
              disabled={!due.length}
              onClick={() => {
                dialog.current?.close();
                onReview();
              }}
            >
              Start review
            </button>
          </section>
        )}
        {panel === "plan" && (
          <section className="details__body">
            <p className="details__intro">
              {elapsed > plan.days
                ? "Plan complete"
                : "Day " + elapsed + " of " + plan.days}{" "}
              · {plan.goal}
            </p>
            <fieldset className="details__fieldset">
              <legend>Plan length</legend>
              <div className="details__choices">
                {[7, 30, 90].map((option) => (
                  <button
                    key={option}
                    type="button"
                    aria-pressed={days === option}
                    onClick={() => setDays(option)}
                  >
                    {option} days
                  </button>
                ))}
              </div>
            </fieldset>
            <label className="details__label">
              Focus goal
              <select
                value={goal}
                onChange={(event) =>
                  setGoal(event.target.value as (typeof goals)[number])
                }
              >
                {goals.map((item) => (
                  <option key={item}>{item}</option>
                ))}
              </select>
            </label>
            <button
              className="details__primary"
              type="button"
              onClick={() => {
                onPlan(days, goal);
                dialog.current?.close();
              }}
            >
              Save plan
            </button>
          </section>
        )}
        {panel === "skills" && (
          <section className="details__body details__skills">
            <p className="details__pattern">
              <span>Recurring pattern</span>
              <span
                className={
                  topPatterns.length
                    ? "details__pattern-value"
                    : "details__muted"
                }
              >
                {topPatterns.length
                  ? topPatterns.slice(0, 2).join(" · ")
                  : "None recorded yet"}
              </span>
            </p>
            {weakPuzzleFocus && onOpenWeakPuzzles && (
              <button
                className="details__pattern-cta"
                type="button"
                onClick={() => {
                  dialog.current?.close();
                  onOpenWeakPuzzles(weakPuzzleFocus.theme);
                }}
              >
                <span>
                  Practice {weakPuzzleFocus.label.toLowerCase()} puzzles
                </span>
                <span aria-hidden="true">→</span>
              </button>
            )}
            {curriculum && (
              <>
                <p className="details__pattern">
                  <span>Curriculum (A–J)</span>
                  <span className="details__pattern-value">
                    {curriculum.completedModules} / {curriculum.totalModules}{" "}
                    modules
                    {curriculum.dueCount > 0
                      ? ` · ${curriculum.dueCount} due`
                      : ""}
                  </span>
                </p>
                {onOpenCurriculum && (
                  <button
                    className="details__pattern-cta"
                    type="button"
                    onClick={() => {
                      dialog.current?.close();
                      onOpenCurriculum(curriculum.href);
                    }}
                  >
                    <span>
                      {curriculum.dueCount > 0 && curriculum.dueModule
                        ? `Review Module ${curriculum.dueModule}${curriculum.nextTitle ? `: ${curriculum.nextTitle}` : ""}`
                        : curriculum.nextModule && curriculum.nextTitle
                          ? `Continue Module ${curriculum.nextModule}: ${curriculum.nextTitle}`
                          : "Open Curriculum (A–J)"}
                    </span>
                    <span aria-hidden="true">→</span>
                  </button>
                )}
              </>
            )}
            {skills.length ? (
              skills.map((skill) => (
                <details className="details__skill" key={skill.name}>
                  <summary>
                    <span>{skill.name}</span>
                    <span className="details__summary-value">
                      {percent(skill.mastery)}
                    </span>
                  </summary>
                  <dl className="details__stats">
                    <dt>Mastery</dt>
                    <dd>{percent(skill.mastery)}</dd>
                    <dt>Confidence</dt>
                    <dd>{percent(skill.confidence)}</dd>
                    <dt>Independent</dt>
                    <dd>{skill.independent}</dd>
                    <dt>Assisted</dt>
                    <dd>{skill.assisted}</dd>
                    <dt>Retention</dt>
                    <dd>{percent(skill.retention)}</dd>
                    <dt>Transfer</dt>
                    <dd>{skill.transfer}</dd>
                    <dt>Time</dt>
                    <dd>
                      {skill.seconds === null
                        ? "Not measured"
                        : `${skill.seconds}s`}
                    </dd>
                    <dt>Failures</dt>
                    <dd>{skill.failures}</dd>
                    <dt>Next review</dt>
                    <dd>{date(skill.next)}</dd>
                  </dl>
                </details>
              ))
            ) : (
              <p className="details__intro">
                Complete training to build your skill profile.
              </p>
            )}
          </section>
        )}
      </dialog>
    </div>
  );
}
