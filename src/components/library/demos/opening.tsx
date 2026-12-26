"use client";

import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { buttonClass } from "@/components/button";
import { Collapse } from "@/components/collapse";
import {
  IconChevronDownMedium,
  IconPencilLine,
  IconSquareBehindSquare1,
  IconTrashCan,
} from "@/components/icons";
import { cn } from "@/lib/utils";
import type { DemoProps } from "./kinds";

const ACTIONS = [
  { name: "Rename", Icon: IconPencilLine },
  { name: "Duplicate", Icon: IconSquareBehindSquare1 },
  { name: "Delete", Icon: IconTrashCan },
];

export function Menu({ play }: DemoProps) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const toggle = (next: boolean) => {
    // The focus was inside the menu, which is about to go.
    if (!next && root.current?.contains(document.activeElement))
      button.current?.focus({ preventScroll: true });
    setOpen(next);
    play(next ? "open" : "close");
  };
  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as Element;
      if (root.current?.contains(target)) return;
      setOpen(false);
      // Something else was pressed, which has a sound of its own.
      if (!target.closest("button, label, input, a")) play("close");
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (root.current?.contains(document.activeElement))
        button.current?.focus({ preventScroll: true });
      setOpen(false);
      play("close");
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open, play]);

  return (
    <div ref={root} className="flex h-46 w-48 flex-col items-center gap-2">
      <button
        ref={button}
        type="button"
        aria-expanded={open}
        onClick={() => toggle(!open)}
        className={buttonClass("quiet", "h-10 pr-2.5 pl-4 text-sm")}
      >
        Options
        <IconChevronDownMedium
          size={18}
          className={cn(
            "transition-[rotate] duration-150 ease-out",
            open && "rotate-180",
          )}
        />
      </button>
      <ul
        className={cn(
          "w-full origin-top rounded-3xl bg-toast p-1 inner-ring transition-[opacity,scale,display] transition-discrete ease-out motion-reduce:transition-[opacity,display]",
          open
            ? "duration-180 starting:scale-95 starting:opacity-0"
            : "hidden scale-95 opacity-0 duration-120",
        )}
      >
        {ACTIONS.map(({ name, Icon }) => (
          <li key={name}>
            <button
              type="button"
              onClick={() => toggle(false)}
              className="flex h-10 w-full items-center gap-2.5 rounded-full px-3.5 text-sm transition-[background-color,scale] duration-150 ease-out hover:bg-control-hover active:scale-[0.97]"
            >
              <Icon size={18} className="text-muted-foreground" />
              {name}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

const QUESTIONS = [
  ["When does it ship?", "Tomorrow, if you order before noon."],
  ["Can I send it back?", "Yes, for thirty days, at no cost."],
  ["Is it repairable?", "Every part is, and we sell them all."],
];

export function Accordion({ play }: DemoProps) {
  const [open, setOpen] = useState<number | null>(null);
  return (
    // As tall as with one open, so nothing in it moves.
    <div className="h-46 w-full max-w-72">
      {QUESTIONS.map(([question, answer], i) => {
        const shown = open === i;
        return (
          <div key={question} className="border-b last:border-0">
            <button
              type="button"
              aria-expanded={shown}
              onClick={() => {
                setOpen(shown ? null : i);
                play(shown ? "collapse" : "expand");
              }}
              className="flex h-12 w-full items-center justify-between text-left text-sm"
            >
              {question}
              <IconChevronDownMedium
                size={18}
                className={cn(
                  "text-muted-foreground transition-[rotate] duration-250 ease-out",
                  shown && "rotate-180",
                )}
              />
            </button>
            <Collapse open={shown}>
              <p className="pb-3 text-body">{answer}</p>
            </Collapse>
          </div>
        );
      })}
    </div>
  );
}

export function Dialog({ play }: DemoProps) {
  const [open, setOpen] = useState(false);
  const opener = useRef<HTMLButtonElement>(null);
  const keep = useRef<HTMLButtonElement>(null);
  // Drawn first, as what's inert can't take the focus.
  const close = () => {
    play("click");
    flushSync(() => setOpen(false));
    opener.current?.focus({ preventScroll: true });
  };
  return (
    <div className="grid w-full place-items-center">
      <button
        ref={opener}
        type="button"
        inert={open}
        onClick={() => {
          play("dialog");
          flushSync(() => setOpen(true));
          keep.current?.focus({ preventScroll: true });
        }}
        className={cn(
          buttonClass("quiet", "col-start-1 row-start-1 h-10 text-sm"),
          "transition-[background-color,opacity,scale]",
          open && "scale-95 opacity-0",
        )}
      >
        Leave the band
      </button>
      <div
        role="dialog"
        aria-label="Leave the band?"
        inert={!open}
        onKeyDown={(e) => e.key === "Escape" && close()}
        className={cn(
          "col-start-1 row-start-1 flex w-full max-w-64 flex-col gap-5 rounded-card bg-toast p-3 inner-ring transition-[opacity,scale] ease-out motion-reduce:transition-opacity pointer-coarse:p-2",
          open ? "duration-200" : "scale-95 opacity-0 duration-120",
        )}
      >
        <p className="px-2.5 pt-2 text-body text-balance pointer-coarse:px-3.5 pointer-coarse:pt-3">
          <span className="block text-title">Leave the band?</span>
          You’d have to give the drums back.
        </p>
        <div className="grid grid-cols-2 gap-2">
          <button
            ref={keep}
            type="button"
            onClick={close}
            className={buttonClass("quiet")}
          >
            Stay
          </button>
          <button
            type="button"
            onClick={close}
            className={buttonClass("primary")}
          >
            Leave
          </button>
        </div>
      </div>
    </div>
  );
}
