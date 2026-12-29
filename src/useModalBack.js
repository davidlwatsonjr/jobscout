import { useLayoutEffect, useRef } from "react";
import { flushSync } from "react-dom";
import { registerModalBack } from "./modal-history.js";

// Registration tracks visibility; the callback always uses the latest guard/state.
export function useModalBack(open, dismiss) {
  const current = useRef(dismiss);
  useLayoutEffect(() => { current.current = dismiss; }, [dismiss]);
  useLayoutEffect(() => {
    if (!open) return undefined;
    return registerModalBack(() => flushSync(() => current.current()));
  }, [open]);
}
