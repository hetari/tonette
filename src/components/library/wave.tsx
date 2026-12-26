"use client";

import { memo, useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

/** How long the light takes to go once the sound has, in milliseconds. */
const FADE = 300;

/**
 * A sound as it is in its file. It lights up from left to right each time
 * `plays` goes up.
 */
export function Wave({
  bars,
  ms,
  plays,
  className,
}: {
  bars: string;
  ms: number;
  plays: number;
  className?: string;
}) {
  const lit = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!plays) return;
    const whole = ms + FADE;
    const sweep = lit.current?.animate(
      [
        { clipPath: "inset(0 100% 0 0)", opacity: 1 },
        { clipPath: "inset(0 0% 0 0)", opacity: 1, offset: ms / whole },
        { clipPath: "inset(0 0% 0 0)", opacity: 0 },
      ],
      { duration: whole },
    );
    return () => sweep?.cancel();
  }, [plays, ms]);

  return (
    <div
      aria-hidden
      className={cn("relative h-6 shrink-0 text-label", className)}
    >
      <Bars bars={bars} />
      <div ref={lit} className="absolute inset-0 text-foreground opacity-0">
        <Bars bars={bars} />
      </div>
    </div>
  );
}

/** Its height on screen, in the bars' own units. */
const HIGH = 24;

// There are thousands on the page, so only what changed is drawn again.
const Bars = memo(function Bars({ bars }: { bars: string }) {
  return (
    <svg
      viewBox={`0 0 ${bars.length * 3 - 1.5} ${HIGH}`}
      className="size-full"
      fill="currentColor"
    >
      {[...bars].map((bar, i) => {
        const height = Math.max((parseInt(bar, 36) / 35) * HIGH, 1.5);
        return (
          <rect
            key={i}
            x={i * 3}
            width={1.5}
            rx={0.75}
            className="transition-[y,height] duration-200 ease-out"
            style={{ y: `${(HIGH - height) / 2}px`, height: `${height}px` }}
          />
        );
      })}
    </svg>
  );
});
