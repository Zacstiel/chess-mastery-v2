import { ArrowRight, Check, Compass, Lock, Sparkles } from "lucide-react";
import type {
  CurriculumModuleMeta,
  ModuleAccessState,
  ModuleCode,
} from "./types";

export type CatalogUIProps = {
  modules: readonly CurriculumModuleMeta[];
  access: Record<ModuleCode, ModuleAccessState>;
  onOpenModule: (code: ModuleCode, testOut?: boolean) => void;
};

export default function CatalogUI({
  modules,
  access,
  onOpenModule,
}: CatalogUIProps) {
  return (
    <section className="curr-grid" aria-label="Curriculum modules">
      {modules.map((meta) => {
        const state = access[meta.code];
        const isPlanned = meta.status === "planned";

        return (
          <article
            key={meta.code}
            className={`curr-card${isPlanned ? " is-planned" : ""}`}
          >
            <div className="curr-card__top">
              <span className="curr-badge" aria-hidden="true">
                {meta.code}
              </span>
              <h2>{meta.title}</h2>

              {isPlanned ? (
                <span className="curr-pill curr-pill--muted">
                  Coming in Batch 3
                </span>
              ) : state.dueCount > 0 ? (
                <span className="curr-pill curr-pill--due">
                  {state.dueCount} due
                </span>
              ) : state.completed ? (
                <span className="curr-pill curr-pill--done">
                  <Check size={13} aria-hidden="true" />
                  Completed
                </span>
              ) : !state.unlocked ? (
                <span className="curr-pill curr-pill--muted">
                  <Lock size={13} aria-hidden="true" />
                  Prereq: {state.unmetPrereqs.join(", ")}
                </span>
              ) : (
                <span className="curr-pill">
                  {state.completedLessons} / {state.totalLessons} lessons
                </span>
              )}
            </div>

            <p className="curr-card__desc">{meta.summary}</p>

            {state.creditedVia ? (
              <p className="curr-credit">
                <Sparkles size={13} aria-hidden="true" />
                <span>{state.creditedVia}</span>
              </p>
            ) : null}

            {meta.links.length > 0 ? (
              <div className="curr-links">
                {meta.links.map((link) => (
                  <a
                    key={`${meta.code}-${link.href}-${link.label}`}
                    className="curr-link"
                    href={link.href}
                  >
                    <Compass size={12} aria-hidden="true" />
                    <span>{link.label}</span>
                  </a>
                ))}
              </div>
            ) : null}

            <div className="curr-card__actions">
              {meta.status === "ready" ? (
                <>
                  <button
                    type="button"
                    className="curr-btn curr-btn--primary"
                    aria-label={`Open Module ${meta.code}: ${meta.title}`}
                    onClick={() => onOpenModule(meta.code, false)}
                  >
                    <span>
                      {state.dueCount > 0
                        ? "Review due"
                        : state.completedLessons > 0
                          ? "Continue"
                          : "Start module"}
                    </span>
                    <ArrowRight size={15} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    className="curr-btn curr-btn--secondary"
                    aria-label={`Test out of Module ${meta.code}: ${meta.title}`}
                    onClick={() => onOpenModule(meta.code, true)}
                  >
                    Test out
                  </button>
                </>
              ) : (
                <span className="curr-planned">
                  Available in next curriculum batch
                </span>
              )}
            </div>
          </article>
        );
      })}
    </section>
  );
}
