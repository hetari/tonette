import { useEffect, useRef, useState } from "react";

/** Copies text, and says for two seconds whether that worked. */
export function useCopy(text: string | (() => string), onCopied?: () => void) {
  const [told, setTold] = useState(false);
  const [failed, setFailed] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(
        typeof text === "string" ? text : text(),
      );
      setFailed(false);
      onCopied?.();
    } catch {
      setFailed(true);
    }
    setTold(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setTold(false), 2000);
  };
  return { copy, told, failed };
}
