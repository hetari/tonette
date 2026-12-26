"use client";

import { useRef, useState } from "react";
import { buttonClass } from "@/components/button";
import {
  IconFileText,
  IconFileZip,
  IconLightBulb,
  IconLock,
  IconSettingsSliderHor,
  IconUnlocked,
  IconUser,
} from "@/components/icons";
import { cn } from "@/lib/utils";
import type { DemoProps } from "../kinds";
import { move } from "./kit";

const ROOMS = ["Kitchen", "Hall", "Study", "Porch"];

export function LightSwitch({ play }: DemoProps) {
  const [on, setOn] = useState([true, false, false, false]);
  return (
    <div className="grid w-full max-w-68 grid-cols-2 gap-2">
      {ROOMS.map((room, i) => (
        <button
          key={room}
          type="button"
          role="switch"
          aria-checked={on[i]}
          aria-label={`${room} light`}
          onClick={() => {
            setOn(on.with(i, !on[i]));
            play(on[i] ? "light-off" : "light-on");
          }}
          className={cn(
            "flex h-22 flex-col justify-between rounded-[20px] p-3.5 text-left text-[13px]/[1.4] transition-[background-color,color,scale] duration-100 ease-out active:scale-[0.97]",
            on[i]
              ? "bg-primary text-primary-foreground"
              : "bg-control text-muted-foreground inner-ring hover:bg-control-hover",
          )}
        >
          <IconLightBulb size={20} />
          <span className="flex w-full items-baseline justify-between">
            <span className={cn("text-sm", !on[i] && "text-foreground")}>
              {room}
            </span>
            {on[i] ? "On" : "Off"}
          </span>
        </button>
      ))}
    </div>
  );
}

const WISHES = [
  { name: "Sea view", leaves: 5 },
  { name: "Breakfast", leaves: 7 },
  { name: "Late checkout", leaves: 4 },
];
const STAYS = 12;

export function Drawer({ play }: DemoProps) {
  const [open, setOpen] = useState(false);
  const [wanted, setWanted] = useState<string[]>([]);
  const count = WISHES.reduce(
    (least, { name, leaves }) =>
      wanted.includes(name) ? Math.min(least, leaves) : least,
    STAYS,
  );
  const slide = (to: boolean) => {
    setOpen(to);
    play(to ? "drawer-open" : "drawer-close");
  };
  return (
    <div className="relative h-50 w-full max-w-72 overflow-hidden rounded-card bg-control inner-ring">
      <div
        inert={open}
        className={cn(
          "flex h-full flex-col items-center justify-center gap-5 transition-[opacity,translate] ease-drawer",
          open ? "-translate-y-6 opacity-0 duration-300" : "duration-260",
        )}
      >
        <p className="text-center text-[13px]/[1.5] text-muted-foreground">
          <span className="block pb-1 text-5xl/none font-[525] tracking-[-0.03em] text-foreground tabular-nums">
            {count}
          </span>
          rooms in Lisbon
        </p>
        <button
          type="button"
          aria-expanded={open}
          onClick={() => slide(true)}
          className={buttonClass("quiet", "pl-2.5")}
        >
          <IconSettingsSliderHor size={18} />
          Filters
        </button>
      </div>
      <div
        inert={!open}
        className={cn(
          "absolute inset-x-1 bottom-1 flex flex-col gap-3 rounded-3xl bg-toast p-2 inner-ring transition-[translate] ease-drawer pointer-coarse:p-1",
          open
            ? "translate-y-0 duration-300"
            : "translate-y-[calc(100%+8px)] duration-260",
        )}
      >
        <p className="px-3 pt-2.5 text-sm">Only with</p>
        <div className="flex flex-wrap gap-1.5">
          {WISHES.map(({ name }) => {
            const isWanted = wanted.includes(name);
            return (
              <button
                key={name}
                type="button"
                aria-pressed={isWanted}
                onClick={() => {
                  play("knob-tick");
                  setWanted(
                    isWanted
                      ? wanted.filter((other) => other !== name)
                      : [...wanted, name],
                  );
                }}
                className={buttonClass(
                  isWanted ? "primary" : "quiet",
                  "px-3 pointer-coarse:h-9",
                )}
              >
                {name}
              </button>
            );
          })}
        </div>
        <button
          type="button"
          onClick={() => slide(false)}
          className={buttonClass("primary", "w-full")}
        >
          Show {count} rooms
        </button>
      </div>
    </div>
  );
}

const CODE = [4, 1, 7];
/** How high a number on a wheel is, in pixels. */
const ROW = 40;
const digitOf = (at: number) => ((Math.round(at) % 10) + 10) % 10;

export function Safe({ play }: DemoProps) {
  /** How far each wheel is turned. It never goes back the long way. */
  const [at, setAt] = useState([0, 0, 0]);
  const [open, setOpen] = useState(false);
  const [isWrong, setWrong] = useState(false);
  const wheels = useRef<HTMLDivElement>(null);
  const turn = (i: number, to: number) => {
    if (Math.round(to) !== Math.round(at[i])) play("safe-tick");
    setAt(at.with(i, to));
    setWrong(false);
  };
  const press = () => {
    if (open) {
      setOpen(false);
      return void play("door-close");
    }
    if (at.every((to, i) => digitOf(to) === CODE[i])) {
      setOpen(true);
      return void play("safe-open");
    }
    setWrong(true);
    play("safe-stuck");
    move(
      wheels.current,
      [0, 3, -2, 2, -1, 0].map((x) => ({ translate: `${x}px 0` })),
      280,
    );
  };
  return (
    <div className="flex flex-col items-center gap-3.5">
      <p
        role="status"
        className="flex items-center gap-2 text-[13px] text-muted-foreground tabular-nums"
      >
        {open ? <IconUnlocked size={18} /> : <IconLock size={18} />}
        {open
          ? "It’s open"
          : isWrong
            ? "Not that one"
            : `It’s ${CODE.join("")}`}
      </p>
      <div
        ref={wheels}
        className="relative h-30 w-44 overflow-hidden rounded-3xl bg-control inner-ring"
      >
        <span
          aria-hidden
          className="absolute inset-x-2 top-10 h-10 rounded-full bg-fill"
        />
        <div
          role="group"
          aria-label="Combination"
          className="flex h-full mask-y-from-65% mask-y-to-98% px-4"
        >
          {CODE.map((_, i) => (
            <Wheel
              key={i}
              label={`Number ${i + 1}`}
              at={at[i]}
              isStuck={open}
              onTurn={(to) => turn(i, to)}
            />
          ))}
        </div>
      </div>
      <button
        type="button"
        onClick={press}
        className={buttonClass(open ? "quiet" : "primary", "min-w-24")}
      >
        {open ? "Lock it" : "Open"}
      </button>
    </div>
  );
}

/** Ten numbers round a wheel, to drag or to press the next one of. */
function Wheel({
  label,
  at,
  isStuck,
  onTurn,
}: {
  label: string;
  at: number;
  isStuck: boolean;
  onTurn: (to: number) => void;
}) {
  const [held, setHeld] = useState<{ y: number; at: number } | null>(null);
  const here = Math.round(at);
  const release = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!held) return;
    setHeld(null);
    if (Math.abs(e.clientY - held.y) > 4) return onTurn(here);
    const { top, height } = e.currentTarget.getBoundingClientRect();
    onTurn(here + Math.round((e.clientY - top - height / 2) / ROW));
  };
  return (
    <div
      role="spinbutton"
      tabIndex={isStuck ? -1 : 0}
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={9}
      aria-valuenow={digitOf(at)}
      aria-disabled={isStuck}
      onKeyDown={(e) => {
        const by = { ArrowUp: 1, ArrowDown: -1 }[e.key];
        if (!by || isStuck) return;
        e.preventDefault();
        onTurn(here + by);
      }}
      onPointerDown={(e) => {
        if (isStuck || e.button !== 0) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        setHeld({ y: e.clientY, at });
      }}
      onPointerMove={(e) => {
        if (held) onTurn(held.at - (e.clientY - held.y) / ROW);
      }}
      onPointerUp={release}
      onPointerCancel={() => {
        setHeld(null);
        onTurn(here);
      }}
      className={cn(
        "relative flex-1 touch-none rounded-2xl select-none focus-visible:halo-inside",
        !isStuck && "cursor-grab active:cursor-grabbing",
      )}
    >
      <div
        className={cn(
          "absolute inset-0",
          !held && "transition-[translate] duration-150 ease-out",
        )}
        style={{ translate: `0 ${-at * ROW}px` }}
      >
        {[-2, -1, 0, 1, 2].map((by) => (
          <span
            key={here + by}
            className={cn(
              "absolute inset-x-0 flex h-10 items-center justify-center text-2xl/none font-[525] tabular-nums transition-[color] duration-150 ease-out",
              by && "text-label",
            )}
            style={{ top: (here + by + 1) * ROW }}
          >
            {digitOf(here + by)}
          </span>
        ))}
      </div>
    </div>
  );
}

const VISITORS = ["Theo", "Ana", "Mira"];
const DOOR = {
  shut: { says: "Nobody is waiting", act: "Knock" },
  asked: { says: "Wants to come in", act: "Let in" },
  open: { says: "Is in the room", act: "Leave" },
};

export function WaitingRoom({ play }: DemoProps) {
  const [state, setState] = useState<keyof typeof DOOR>("shut");
  const [visit, setVisit] = useState(0);
  const { says, act } = DOOR[state];
  const name = VISITORS[visit % VISITORS.length];
  const face = useRef<HTMLSpanElement>(null);
  const press = () => {
    if (state === "shut") {
      play("door-knock");
      move(
        face.current,
        [1, 1.1, 1, 1.1, 1].map((scale) => ({ scale })),
        380,
      );
      return setState("asked");
    }
    play(state === "asked" ? "door-open" : "door-close");
    if (state === "open") setVisit(visit + 1);
    setState(state === "asked" ? "open" : "shut");
  };
  const isThere = state !== "shut";
  return (
    <div className="flex h-16 w-full max-w-72 items-center gap-3 rounded-full bg-control pr-4 pl-2 inner-ring pointer-coarse:pr-3">
      <span
        ref={face}
        aria-hidden
        className={cn(
          "flex size-12 shrink-0 items-center justify-center rounded-full text-sm font-[525] transition-[background-color,color] duration-200 ease-out",
          state === "open"
            ? "bg-primary text-primary-foreground"
            : isThere
              ? "bg-fill"
              : "bg-control text-label",
        )}
      >
        {isThere ? name[0] : <IconUser size={20} />}
      </span>
      <p role="status" className="min-w-0 flex-1 text-[13px]/[1.45]">
        {isThere && <span className="block text-sm">{name}</span>}
        <span className="block truncate text-muted-foreground">{says}</span>
      </p>
      <button
        type="button"
        onClick={press}
        className={buttonClass(
          state === "asked" ? "primary" : "quiet",
          "pointer-coarse:h-10",
        )}
      >
        {act}
      </button>
    </div>
  );
}

const FILES = [-76, 0, 76];

export function ZipUp({ play }: DemoProps) {
  const [closed, setClosed] = useState(false);
  return (
    <div className="flex flex-col items-center gap-5">
      <div aria-hidden className="relative h-16 w-54">
        {FILES.map((x) => (
          <span
            key={x}
            className={cn(
              "absolute left-1/2 -ml-8 flex size-16 items-center justify-center rounded-[20px] bg-toast inner-ring transition-[translate] ease-drawer",
              closed ? "duration-240" : "duration-280",
            )}
            style={{ translate: closed ? "0 0" : `${x}px 0` }}
          >
            <IconFileText size={22} className="text-muted-foreground" />
          </span>
        ))}
        <span
          className={cn(
            "absolute left-1/2 -ml-8 flex size-16 items-center justify-center rounded-[20px] bg-primary text-primary-foreground transition-[opacity,scale] ease-out",
            closed
              ? "delay-140 duration-200"
              : "scale-90 opacity-0 duration-100",
          )}
        >
          <IconFileZip size={24} />
        </span>
      </div>
      <p role="status" className="text-center text-sm/[1.5]">
        {closed ? "Trip.zip" : "Three files"}
        <span className="block text-[13px]/[1.5] text-muted-foreground tabular-nums">
          {closed ? "1.2 MB" : "2.8 MB"}
        </span>
      </p>
      <button
        type="button"
        onClick={() => {
          setClosed(!closed);
          play(closed ? "zip-down" : "zip-up");
        }}
        className={buttonClass("quiet", "h-10 min-w-26 text-sm")}
      >
        {closed ? "Unpack" : "Compress"}
      </button>
    </div>
  );
}
