import { ArrowRight, Bot, CheckCircle2, Compass } from "lucide-react";
import "./welcome.css";

type Props = {
  check: () => void;
  play: () => void;
  skip: () => void;
};

export default function Welcome({ check, play, skip }: Props) {
  return (
    <main className="welcome">
      <section className="welcome__content" aria-labelledby="welcome-title">
        <div className="welcome__eyebrow">
          <span className="welcome__eyebrow-mark" aria-hidden="true" />
          QUICK START
        </div>
        <h1 id="welcome-title">Welcome to Chess Mastery</h1>
        <p className="welcome__lead">
          Build a practice path around the way you play. Start with a quick
          check, or head straight to the board.
        </p>

        <div className="welcome__choices" aria-label="Choose where to begin">
          <button
            className="welcome__choice welcome__choice--primary"
            type="button"
            aria-label="Start quick check"
            onClick={check}
          >
            <span className="welcome__choice-icon" aria-hidden="true">
              <CheckCircle2 size={20} />
            </span>
            <span className="welcome__choice-copy">
              <strong>Start quick check</strong>
              <small>Optional · five questions · about 2 minutes</small>
            </span>
            <ArrowRight
              className="welcome__arrow"
              size={19}
              aria-hidden="true"
            />
          </button>
          <button
            className="welcome__choice"
            type="button"
            aria-label="Play vs Bot"
            onClick={play}
          >
            <span className="welcome__choice-icon" aria-hidden="true">
              <Bot size={20} />
            </span>
            <span className="welcome__choice-copy">
              <strong>Play vs Bot</strong>
              <small>Get a feel for the board at your own pace</small>
            </span>
            <ArrowRight
              className="welcome__arrow"
              size={19}
              aria-hidden="true"
            />
          </button>
        </div>

        <p className="welcome__reassurance">
          <Compass size={16} aria-hidden="true" /> You can choose your opening
          later.
        </p>
        <button className="welcome__skip" type="button" onClick={skip}>
          Skip to Home <ArrowRight size={15} aria-hidden="true" />
        </button>
      </section>

      <aside className="welcome__art" aria-hidden="true">
        <div className="welcome__board">
          {[
            ["♜", "♞", "♝", "♛"],
            ["♟", "♟", "♟", "♟"],
            ["", "", "", ""],
            ["", "", "", ""],
          ].flatMap((row, rowIndex) =>
            row.map((piece, colIndex) => (
              <span
                className={(rowIndex + colIndex) % 2 ? "is-dark" : ""}
                key={`${rowIndex}-${colIndex}`}
              >
                {piece}
              </span>
            )),
          )}
        </div>
        <div className="welcome__art-caption">
          <i /> A few moves at a time
        </div>
      </aside>
    </main>
  );
}
