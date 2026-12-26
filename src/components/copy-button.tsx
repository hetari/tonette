"use client";

import {
  IconCheckmark2Medium,
  IconSquareBehindSquare1,
} from "@/components/icons";
import { buttonClass } from "@/components/button";
import { Swap } from "@/components/swap";
import { useCopy } from "@/lib/use-copy";

/** Copies text, and says so for two seconds. */
export function CopyButton({
  text,
  label,
  onCopied,
  variant = "quiet",
  className,
}: {
  text: () => string;
  label: string;
  onCopied?: () => void;
  variant?: "primary" | "quiet";
  className?: string;
}) {
  const { copy, told, failed } = useCopy(text, onCopied);
  return (
    <button
      type="button"
      data-sound="copy"
      onClick={copy}
      className={buttonClass(variant, className)}
    >
      <Swap
        swapped={told}
        to={
          failed ? (
            "Couldn’t copy"
          ) : (
            <>
              <IconCheckmark2Medium size={18} />
              Copied
            </>
          )
        }
      >
        <IconSquareBehindSquare1 size={18} />
        {label}
      </Swap>
      <span aria-live="polite" className="sr-only">
        {told && (failed ? "Couldn’t copy" : "Copied")}
      </span>
    </button>
  );
}
