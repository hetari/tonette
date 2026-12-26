import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * A button's content that gives way to another for a moment. Both take up
 * room, so the button keeps its size, and a slight blur turns the two into
 * one change instead of an overlap.
 */
export function Swap({
  swapped,
  align = "center",
  children,
  to,
}: {
  swapped: boolean;
  /** Where the shorter of the two is, or both from one edge to the other. */
  align?: "center" | "end" | "both";
  children: ReactNode;
  to: ReactNode;
}) {
  return (
    <span
      className={cn(
        "grid items-center",
        align === "end" && "justify-items-end",
        align === "center" && "justify-items-center",
      )}
    >
      {[children, to].map((content, i) => {
        const shown = swapped === (i === 1);
        return (
          <span
            key={i}
            aria-hidden={!shown}
            className={cn(
              "col-start-1 row-start-1 flex items-center gap-1.5 transition-[opacity,filter,scale] duration-200 ease-out motion-reduce:transition-opacity",
              align === "both" && "min-w-0 justify-between",
              !shown && "scale-95 opacity-0 blur-[2px]",
            )}
          >
            {content}
          </span>
        );
      })}
    </span>
  );
}
