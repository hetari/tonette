"use client";

import { useId, useState } from "react";
import { buttonClass } from "@/components/button";
import {
  IconBell,
  IconCheckmark2Medium,
  IconMinusMedium,
  IconMoon,
  IconPlusMedium,
  IconWifiFull,
} from "@/components/icons";
import { SwitchTrack } from "@/components/switch";
import { cn } from "@/lib/utils";
import type { DemoProps } from "./kinds";

const SETTINGS = [
  { name: "Wi-Fi", Icon: IconWifiFull },
  { name: "Night mode", Icon: IconMoon },
  { name: "Alerts", Icon: IconBell },
];

export function Switches({ play }: DemoProps) {
  const [on, setOn] = useState([true, false, true]);
  return (
    <div className="w-full max-w-60">
      {SETTINGS.map(({ name, Icon }, i) => (
        <button
          key={name}
          type="button"
          role="switch"
          aria-checked={on[i]}
          onClick={() => {
            setOn(on.with(i, !on[i]));
            play(on[i] ? "toggle-off" : "toggle-on");
          }}
          className="group/switch flex h-11 w-full items-center gap-3 rounded-full text-sm"
        >
          <Icon size={18} className="text-muted-foreground" />
          <span className="flex-1 text-left">{name}</span>
          <SwitchTrack on={on[i]} />
        </button>
      ))}
    </div>
  );
}

const TASKS = ["Water the plants", "Call Mira back", "Book the train"];

export function Checklist({ play }: DemoProps) {
  const [done, setDone] = useState([true, false, false]);
  return (
    <div className="w-full max-w-56">
      {TASKS.map((task, i) => (
        <label
          key={task}
          className="group/task flex h-11 items-center gap-3 rounded-full text-sm has-focus-visible:halo"
        >
          <input
            type="checkbox"
            checked={done[i]}
            onChange={() => {
              setDone(done.with(i, !done[i]));
              play(done[i] ? "uncheck" : "check");
            }}
            className="sr-only"
          />
          <span
            className={cn(
              "flex size-5.5 items-center justify-center rounded-full transition-[background-color,scale] duration-150 ease-out group-active/task:scale-90",
              done[i]
                ? "bg-primary text-primary-foreground"
                : "bg-control inner-ring",
            )}
          >
            <IconCheckmark2Medium
              size={16}
              className={cn(
                "transition-[opacity,scale] duration-150 ease-out",
                !done[i] && "scale-75 opacity-0",
              )}
            />
          </span>
          <span
            className={cn(
              "relative transition-colors duration-200 ease-out",
              done[i] && "text-muted-foreground",
            )}
          >
            {task}
            <span
              aria-hidden
              className={cn(
                "absolute top-1/2 left-0 h-px w-full origin-left bg-muted-foreground transition-[scale] duration-250 ease-out",
                !done[i] && "scale-x-0",
              )}
            />
          </span>
        </label>
      ))}
    </div>
  );
}

const PLANS = [
  { name: "Monthly", price: "$8" },
  { name: "Yearly", price: "$72" },
  { name: "Once", price: "$190" },
];

export function Options({ play }: DemoProps) {
  const name = useId();
  const [chosen, setChosen] = useState(1);
  return (
    <div
      role="radiogroup"
      aria-label="Plan"
      className="flex w-full max-w-72 gap-2"
    >
      {PLANS.map((plan, i) => (
        <label
          key={plan.name}
          className={cn(
            "flex h-28 flex-1 flex-col justify-between rounded-[20px] p-3.5 text-[13px]/[1.5] transition-[background-color,color,scale] duration-150 ease-out active:scale-[0.97] has-focus-visible:halo",
            chosen === i
              ? "bg-primary text-primary-foreground"
              : "bg-control text-muted-foreground inner-ring hover:bg-control-hover",
          )}
        >
          <input
            type="radio"
            name={name}
            checked={chosen === i}
            onChange={() => setChosen(i)}
            onClick={() => play("select")}
            className="sr-only"
          />
          {plan.name}
          <span
            className={cn(
              "text-xl/none font-[525] tabular-nums",
              chosen !== i && "text-foreground",
            )}
          >
            {plan.price}
          </span>
        </label>
      ))}
    </div>
  );
}

const MOST = 24;

export function Volume({ play }: DemoProps) {
  const [value, setValue] = useState(9);
  return (
    <div className="flex w-full max-w-64 flex-col items-center gap-5">
      <p className="text-4xl/none font-[525] tracking-[-0.02em] tabular-nums">
        {Math.round((value / MOST) * 100)}
      </p>
      <div className="relative flex h-11 w-full items-center justify-between rounded-full has-focus-visible:halo">
        {Array.from({ length: MOST + 1 }, (_, i) => (
          <span
            key={i}
            aria-hidden
            className={cn(
              "h-8 w-1 rounded-full transition-[scale,background-color] duration-150 ease-out",
              i <= value ? "bg-foreground" : "bg-fill",
              i === value ? "scale-y-125" : "scale-y-75",
            )}
          />
        ))}
        <input
          type="range"
          aria-label="Volume"
          min={0}
          max={MOST}
          value={value}
          onChange={(e) => {
            setValue(Number(e.target.value));
            play("slide");
          }}
          className="absolute -inset-x-2 inset-y-0 w-[calc(100%+16px)] cursor-ew-resize touch-pan-y opacity-0"
        />
      </div>
    </div>
  );
}

const GUESTS = 12;

export function Stepper({ play }: DemoProps) {
  const [count, setCount] = useState(2);
  const change = (by: 1 | -1) => {
    const next = count + by;
    // Not `disabled`, which would drop the focus at either end.
    if (next < 1 || next > GUESTS) return;
    setCount(next);
    play(by > 0 ? "step-up" : "step-down");
  };
  const round = "size-11 px-0 aria-disabled:text-label pointer-coarse:h-11";
  return (
    <div role="group" aria-label="Guests" className="flex items-center gap-5">
      <button
        type="button"
        aria-label="One less"
        aria-disabled={count === 1}
        onClick={() => change(-1)}
        className={buttonClass("quiet", round)}
      >
        <IconMinusMedium size={18} />
      </button>
      <output className="w-20 text-center text-[13px]/[1.5] text-muted-foreground">
        <span className="block text-5xl/none font-[525] tracking-[-0.02em] text-foreground tabular-nums">
          {count}
        </span>
        {count === 1 ? "guest" : "guests"}
      </output>
      <button
        type="button"
        aria-label="One more"
        aria-disabled={count === GUESTS}
        onClick={() => change(1)}
        className={buttonClass("quiet", round)}
      >
        <IconPlusMedium size={18} />
      </button>
    </div>
  );
}
