import { forwardRef, useId, type ReactNode } from "react";

import { cx } from "./cx";
import { INPUT_PAD, inputFrameChrome } from "./inputChrome";

/** A numeric range; a missing end is an open end. */
export interface IngotNumberRange {
  from?: number;
  to?: number;
}

/** "" and anything that is not a number are an open end, not zero. */
function parseEnd(raw: string): number | undefined {
  if (raw.trim() === "") return undefined;
  const parsed = Number(raw);
  return Number.isFinite(parsed) ? parsed : undefined;
}

/**
 * A "from – to" filter over a number: price, weight, piece count.
 *
 * A standalone, controlled control on purpose. The same filter appears in
 * a filter popover and in a table column's `filter` slot, and both places
 * own the filter state — so the control holds none of its own.
 *
 * Either end may stay empty, which means "no bound": `{ from: 1000 }` is
 * "1000 and more". The value is emitted as numbers, never as the strings
 * the inputs hold, so a caller does not parse "" into 0 by accident.
 *
 * An inverted range (from above to) is not corrected — the user may be
 * halfway through typing — but both inputs turn invalid and `invalidHint`
 * appears under them, bound to both through `aria-describedby`.
 *
 * `ref` points at the "from" input: the one a popover focuses when it
 * opens.
 */
export const IngotRangeFilter = forwardRef<
  HTMLInputElement,
  {
    value: IngotNumberRange;
    onChange: (next: IngotNumberRange) => void;
    /** Translated name of the lower input ("Price from"). */
    fromLabel: string;
    /** Translated name of the upper input ("Price to"). */
    toLabel: string;
    /** Translated hint shown when the lower end is above the upper one. */
    invalidHint: string;
    /** Unit drawn inside both inputs ("CZK", "kg"), already translated. */
    unit?: ReactNode;
    min?: number;
    max?: number;
    /** Step of the inputs; default `"any"`. */
    step?: number | "any";
    disabled?: boolean;
    /** Layout only — width and placement. */
    className?: string;
    testId?: string;
  }
>(function IngotRangeFilter(
  {
    value,
    onChange,
    fromLabel,
    toLabel,
    invalidHint,
    unit,
    min,
    max,
    step = "any",
    disabled = false,
    className,
    testId,
  },
  ref,
) {
  const id = useId();
  const hintId = `${id}-hint`;
  const unitId = `${id}-unit`;
  const inverted =
    value.from !== undefined && value.to !== undefined && value.from > value.to;
  const describedBy =
    cx(unit != null && unitId, inverted && hintId) || undefined;

  const end = (
    which: "from" | "to",
    label: string,
    inputRef?: typeof ref,
  ) => (
    <div
      className={cx(
        "flex min-w-0 flex-1 items-center",
        inputFrameChrome({ error: inverted }),
      )}
    >
      <input
        ref={inputRef}
        type="number"
        inputMode="decimal"
        min={min}
        max={max}
        step={step}
        disabled={disabled}
        aria-label={label}
        aria-invalid={inverted || undefined}
        aria-describedby={describedBy}
        value={value[which] ?? ""}
        onChange={(ev) =>
          onChange({ ...value, [which]: parseEnd(ev.target.value) })
        }
        className={cx(
          "w-full min-w-0 bg-transparent tabular-nums outline-none placeholder:text-ink-4 disabled:cursor-not-allowed disabled:text-ink-4",
          INPUT_PAD,
        )}
        data-testid={testId ? `${testId}-${which}` : undefined}
      />
      {unit != null && (
        // The unit is named once for both inputs (`aria-describedby`);
        // the second copy is only drawn.
        <span
          id={which === "from" ? unitId : undefined}
          aria-hidden={which === "to" || undefined}
          className="shrink-0 pr-3 text-xs text-ink-3"
        >
          {unit}
        </span>
      )}
    </div>
  );

  return (
    <div className={cx("space-y-1", className)} data-testid={testId}>
      <div className="flex items-center gap-2">
        {end("from", fromLabel, ref)}
        <span aria-hidden className="text-ink-3">
          –
        </span>
        {end("to", toLabel)}
      </div>
      {inverted && (
        <p
          id={hintId}
          className="text-xs text-danger"
          data-testid={testId ? `${testId}-hint` : undefined}
        >
          {invalidHint}
        </p>
      )}
    </div>
  );
});
