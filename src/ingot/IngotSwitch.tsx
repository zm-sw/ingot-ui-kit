import { forwardRef, useId, type ReactNode } from "react";

import { cx } from "./cx";
import type { IngotSize } from "./vocabulary";

/**
 * A setting that takes effect the moment it is flipped.
 *
 * **The difference from ``IngotCheckbox`` is a promise, not a shape.** A
 * checkbox is a choice inside a form: it takes effect when the form is
 * applied, and until then nothing has happened. A switch says the opposite
 * — it is on now. Drawing one and meaning the other is how an operator
 * ends up believing a machine was switched off because the toggle moved,
 * while the change waits behind an unsaved form.
 *
 * So the rule that goes with it: **a switch belongs where the caller saves
 * immediately.** If saving needs an "Apply", the control is a checkbox.
 *
 * The label is part of the primitive and always a ``<label>`` wrapping the
 * control, so clicking the text flips it and the accessible name comes for
 * free. ``role="switch"`` makes a screen reader say "on" or "off" instead
 * of "checked", which is the same difference in words.
 *
 * ``size="sm"`` draws a 30 x 18 track for dense lists — a column picker, a
 * long settings list — where the default track would outweigh the label.
 *
 * The kit has no i18n namespace of its own — the label arrives translated.
 */
export const IngotSwitch = forwardRef<
  HTMLButtonElement,
  {
    checked: boolean;
    onChange: (next: boolean) => void;
    /** Translated visible label. It names the control — hence required. */
    label: ReactNode;
    /**
     * One sentence under the label: what happens when it is on. Bound with
     * ``aria-describedby``, so a screen reader hears it with the switch.
     */
    hint?: ReactNode;
    disabled?: boolean;
    /** `sm` is a 30 x 18 track for dense lists; the default `md` is 36 x 20. */
    size?: Extract<IngotSize, "sm" | "md">;
    /** Layout only — margins and alignment of the row. */
    className?: string;
    testId?: string;
  }
>(function IngotSwitch(
  { checked, onChange, label, hint, disabled = false, size = "md", className, testId },
  ref,
) {
  const generated = useId();
  const hintId = hint != null ? `${testId ?? generated}-hint` : undefined;
  const small = size === "sm";

  return (
    <div className={cx("text-sm", className)}>
      <label
        className={cx(
          "flex items-center gap-3",
          disabled ? "cursor-not-allowed text-ink-4" : "cursor-pointer text-ink-2",
        )}
      >
      <button
        ref={ref}
        type="button"
        role="switch"
        aria-checked={checked}
        aria-describedby={hintId}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={cx(
          "relative shrink-0 rounded-full transition-colors",
          small ? "h-[18px] w-[30px]" : "h-5 w-9",
          "focus-ring",
          // The track is 20 x 36; on a finger the hit area is 44 x 44.
          "touch-target",
          "disabled:cursor-not-allowed disabled:opacity-50",
          checked ? "bg-accent" : "bg-border-strong",
        )}
        data-testid={testId}
      >
        {/* The knob is drawn, not typed: a shape that moves says "on" to
            anyone who cannot tell the two colours apart. */}
        <span
          aria-hidden="true"
          className={cx(
            "absolute top-0.5 rounded-full bg-surface shadow-sm transition-all",
            small ? "h-3.5 w-3.5" : "h-4 w-4",
            checked ? (small ? "left-3.5" : "left-[1.125rem]") : "left-0.5",
          )}
        />
      </button>
        <span>{label}</span>
      </label>
      {/* Outside the label on purpose: inside it the hint would become part
          of the control's NAME, and a screen reader would read it twice —
          once as the name, once as the description. */}
      {hint != null && (
        <p
          id={hintId}
          className={cx(small ? "ml-[2.625rem]" : "ml-12", "mt-0.5 text-xs text-ink-3")}
        >
          {hint}
        </p>
      )}
    </div>
  );
});
