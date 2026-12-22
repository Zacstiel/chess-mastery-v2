import { useState } from "react";
import {
  ArrowRight,
  Clock3,
  Dumbbell,
  RotateCcw,
  Sparkles,
} from "lucide-react";
import "./play.css";

export type Settings = {
  level: number;
  color: "w" | "b" | "random";
  minutes: number;
  increment: number;
  takeback: boolean;
  hints: boolean;
  source: string;
  objective: string;
};

export const defaults: Settings = {
  level: 2,
  color: "random",
  minutes: 0,
  increment: 0,
  takeback: true,
  hints: true,
  source: "Standard",
  objective: "Complete game",
};

const levels = [
  { value: -1, name: "Adaptive", rating: "adjusts to your play" },
  { value: 0, name: "Beginner", rating: "~600" },
  { value: 1, name: "Improver", rating: "~800" },
  { value: 2, name: "Club Player", rating: "~1000" },
  { value: 3, name: "Challenger", rating: "~1300" },
  { value: 4, name: "Advanced", rating: "~1600" },
];
const presets = [
  { label: "Untimed", minutes: 0, increment: 0 },
  { label: "3 + 2", minutes: 3, increment: 2 },
  { label: "5 + 0", minutes: 5, increment: 0 },
  { label: "5 + 3", minutes: 5, increment: 3 },
  { label: "10 + 0", minutes: 10, increment: 0 },
  { label: "10 + 5", minutes: 10, increment: 5 },
  { label: "15 + 10", minutes: 15, increment: 10 },
  { label: "Custom", minutes: -1, increment: -1 },
];
const objectives = [
  "Complete game",
  "Practice an opening",
  "Convert an advantage",
  "Defend a difficult position",
];

type Props = {
  initial: Settings;
  openings: string[];
  resume?: () => void;
  start: (s: Settings) => void;
  adaptive: number;
};

export default function Setup({
  initial,
  openings,
  resume,
  start,
  adaptive,
}: Props) {
  const [settings, setSettings] = useState(initial);
  const [custom, setCustom] = useState(
    initial.minutes > 0 &&
      !presets.some(
        (p) =>
          p.minutes === initial.minutes && p.increment === initial.increment,
      ),
  );
  const update = (change: Partial<Settings>) =>
    setSettings((s) => ({ ...s, ...change }));
  const selectedPreset = presets.find(
    (p) => p.minutes === settings.minutes && p.increment === settings.increment,
  );
  const level =
    levels.find((item) => item.value === settings.level) ?? levels[2];
  return (
    <main className="play-setup">
      <section className="play-setup__intro">
        <a className="play-setup__train" href="#train">
          <Dumbbell size={16} /> Train
        </a>
        <span className="play-setup__eyebrow">
          <Sparkles size={15} /> COMPUTER SPARRING
        </span>
        <h1>Set up a game</h1>
        <p>Choose a challenge, then put your practice to work.</p>
        {resume && (
          <button className="play-setup__resume" type="button" onClick={resume}>
            <RotateCcw size={16} /> Resume your game
          </button>
        )}
      </section>
      <section className="play-setup__card" aria-label="Game settings">
        <div className="play-setup__section">
          <div className="play-setup__section-head">
            <div>
              <span className="play-setup__step">01</span>
              <h2>Choose your opponent</h2>
            </div>
            <span className="play-setup__rating">{level.rating}</span>
          </div>
          <div
            className="play-setup__levels"
            role="group"
            aria-label="Opponent strength"
          >
            {levels.map((item) => (
              <button
                key={item.value}
                type="button"
                aria-pressed={settings.level === item.value}
                className={settings.level === item.value ? "is-selected" : ""}
                onClick={() => update({ level: item.value })}
              >
                {item.name}
              </button>
            ))}
          </div>
          {settings.level === -1 && (
            <p className="play-setup__adaptive">
              <Sparkles size={15} /> Adaptive strength · estimated level{" "}
              {adaptive}
            </p>
          )}
        </div>
        <div className="play-setup__section">
          <div className="play-setup__section-head">
            <div>
              <span className="play-setup__step">02</span>
              <h2>Pick your side</h2>
            </div>
          </div>
          <div
            className="play-setup__choices"
            role="group"
            aria-label="Your color"
          >
            {(
              [
                ["w", "White"],
                ["b", "Black"],
                ["random", "Random"],
              ] as const
            ).map(([value, label]) => (
              <button
                key={value}
                type="button"
                aria-pressed={settings.color === value}
                className={settings.color === value ? "is-selected" : ""}
                onClick={() => update({ color: value })}
              >
                {value !== "random" && (
                  <span
                    className={`play-setup__disc ${value}`}
                    aria-hidden="true"
                  />
                )}
                {label}
              </button>
            ))}
          </div>
        </div>
        <div className="play-setup__section">
          <div className="play-setup__section-head">
            <div>
              <span className="play-setup__step">03</span>
              <h2>Set the clock</h2>
            </div>
            <Clock3 size={17} />
          </div>
          <div
            className="play-setup__times"
            role="group"
            aria-label="Time control"
          >
            {presets.map((p) => (
              <button
                key={p.label}
                type="button"
                aria-pressed={
                  p.label === "Custom"
                    ? custom
                    : !custom &&
                      p.minutes === settings.minutes &&
                      p.increment === settings.increment
                }
                className={
                  (
                    p.label === "Custom"
                      ? custom
                      : !custom &&
                        p.minutes === settings.minutes &&
                        p.increment === settings.increment
                  )
                    ? "is-selected"
                    : ""
                }
                onClick={() =>
                  p.label === "Custom"
                    ? (setCustom(true),
                      update({
                        minutes: Math.max(1, settings.minutes || 5),
                        increment: settings.increment,
                      }))
                    : (setCustom(false),
                      update({ minutes: p.minutes, increment: p.increment }))
                }
              >
                {p.label}
              </button>
            ))}
          </div>
          {custom && (
            <div className="play-setup__custom">
              <label>
                Minutes
                <input
                  type="number"
                  min="1"
                  max="90"
                  value={settings.minutes || 5}
                  onChange={(e) =>
                    update({
                      minutes: Math.min(
                        90,
                        Math.max(1, Math.round(Number(e.target.value))),
                      ),
                    })
                  }
                />
              </label>
              <span>+</span>
              <label>
                Increment
                <input
                  type="number"
                  min="0"
                  max="60"
                  value={settings.increment}
                  onChange={(e) =>
                    update({
                      increment: Math.min(
                        60,
                        Math.max(0, Math.round(Number(e.target.value))),
                      ),
                    })
                  }
                />
              </label>
              <span>seconds</span>
            </div>
          )}
        </div>
        <div className="play-setup__section play-setup__extras">
          <label className="play-setup__field">
            Starting position
            <select
              value={settings.source}
              onChange={(e) => update({ source: e.target.value })}
            >
              {["Standard", "Analysis", ...openings].map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
          </label>
          <label className="play-setup__field">
            Your focus
            <select
              value={settings.objective}
              onChange={(e) => update({ objective: e.target.value })}
            >
              {objectives.map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
          </label>
          <label className="play-setup__toggle">
            <input
              type="checkbox"
              checked={settings.hints}
              onChange={(e) => update({ hints: e.target.checked })}
            />
            <span>
              <strong>Coach hints</strong>
              <small>Get a gentle nudge when you need one</small>
            </span>
          </label>
          <label className="play-setup__toggle">
            <input
              type="checkbox"
              checked={settings.takeback}
              onChange={(e) => update({ takeback: e.target.checked })}
            />
            <span>
              <strong>Allow takebacks</strong>
              <small>Undo a move to explore another idea</small>
            </span>
          </label>
        </div>
        <button
          className="play-setup__start"
          type="button"
          onClick={() => start(settings)}
        >
          Start game <ArrowRight size={18} />
        </button>
      </section>
    </main>
  );
}
