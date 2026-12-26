"use client";

import { useEffect, useState } from "react";

const COMMAND = "whoami";

// Label, value. Edit freely: the animation adapts to any number of lines.
const LINES: [string, string][] = [
  ["user", "Victor Kot (cybercringe)"],
  ["role", "Student (open to work)"],
  ["location", "Cork, Ireland"],
  ["focus", "k8s, infrastructure security"],
];

const START_DELAY = 500; // ms before the first character
const CHAR_DELAY = 110; // ms per typed character
const ENTER_DELAY = 450; // ms "pressing Enter"
const LINE_DELAY = 120; // ms between output lines

// Hidden until revealed; <noscript> below makes these visible without JS
const HIDDEN = "whoami-hidden invisible";

// Block cursor drawn with CSS, so the file has no special characters
function Cursor() {
  return <span className="cursor-blink ml-1 inline-block h-4 w-2 translate-y-0.5 bg-green-400" />;
}

export default function Whoami() {
  const [typed, setTyped] = useState(0);
  const [shown, setShown] = useState(0);

  useEffect(() => {
    const timers: number[] = [];

    const finish = () => {
      timers.forEach(clearTimeout);
      setTyped(COMMAND.length);
      setShown(LINES.length);
    };

    // Plays on every page load; skipped only for users who asked for less motion
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (reduceMotion) {
      timers.push(window.setTimeout(finish, 0));
      return () => timers.forEach(clearTimeout);
    }

    let t = START_DELAY;
    for (let i = 1; i <= COMMAND.length; i++) {
      t += CHAR_DELAY;
      timers.push(window.setTimeout(() => setTyped(i), t));
    }
    t += ENTER_DELAY;
    for (let i = 1; i <= LINES.length; i++) {
      timers.push(window.setTimeout(() => setShown(i), t));
      t += LINE_DELAY;
    }

    // Any click or key shows everything at once
    window.addEventListener("keydown", finish, { once: true });
    window.addEventListener("pointerdown", finish, { once: true });

    return () => {
      timers.forEach(clearTimeout);
      window.removeEventListener("keydown", finish);
      window.removeEventListener("pointerdown", finish);
    };
  }, []);

  const typing = typed < COMMAND.length || shown === 0;
  const done = shown === LINES.length;

  return (
    <section className="mb-10 text-neutral-400">
      <noscript
        dangerouslySetInnerHTML={{
          __html: "<style>.whoami-hidden{visibility:visible!important}</style>",
        }}
      />

      {/* Plain copy for screen readers and search engines */}
      <div className="sr-only">
        <p>$ {COMMAND}</p>
        {LINES.map(([label, value]) => (
          <p key={label}>
            {label}: {value}
          </p>
        ))}
      </div>

      {/* Animated terminal, hidden from screen readers */}
      <div aria-hidden="true" className="font-mono">
        <p>
          <span className="text-green-400">$</span> {COMMAND.slice(0, typed)}
          {typing && <Cursor />}
          <span className={HIDDEN}>{COMMAND.slice(typed)}</span>
        </p>

        {LINES.map(([label, value], i) => (
          <p key={label} className={i < shown ? "" : HIDDEN}>
            <span className="inline-block w-24 text-neutral-500">{label}</span>
            <span className="text-neutral-300">{value}</span>
          </p>
        ))}

        <p className={done ? "" : HIDDEN}>
          <span className="text-green-400">$</span>
          <Cursor />
        </p>
      </div>
    </section>
  );
}
