import { forwardRef } from "react";

import { cx } from "./cx";
import { IngotChip, IngotChipGroup } from "./IngotChip";
import { inputChrome } from "./inputChrome";

/** A range of calendar days as ISO dates (`2026-12-17`); a missing end is open. */
export interface IngotDateRange {
  from?: string;
  to?: string;
}

/** A named range the user can pick in one click: "This month", "Last 7 days". */
export interface IngotDateRangePreset {
  /** Stable key (React key, not a label). */
  key: string;
  /** Translated text of the preset. */
  label: string;
  /**
   * The range the preset stands for, computed by the caller when asked.
   * A function rather than a value so "today" is read when the user
   * clicks, not when the screen was opened.
   */
  range: () => { from: string; to: string };
}

type PresetProps =
  | {
      /** One-click ranges drawn as chips above the inputs. */
      presets: readonly IngotDateRangePreset[];
      /** Translated name of the preset row ("Quick ranges"). */
      presetsLabel: string;
    }
  | { presets?: undefined; presetsLabel?: undefined };

/**
 * A "from – to" filter over calendar days, with optional one-click
 * presets.
 *
 * Controlled and standalone, like `IngotRangeFilter`: the same control
 * serves a filter popover and a table column's `filter` slot, and the
 * caller owns the state in both.
 *
 * **The kit computes no dates.** What "this week" means — the first day of
 * the week, the time zone, the calendar — is the caller's, and so is the
 * text. A preset arrives as a label and a function returning its range;
 * the kit only compares that range with the current value to mark the
 * active preset (`aria-pressed`, the same inverted chip as any toggle).
 * Pressing the active preset again clears the range.
 *
 * The inputs are native `<input type="date">` in the kit's input chrome:
 * the browser brings the picker, the keyboard handling and the locale's
 * date order. Each end limits the other through `min` / `max`, so the
 * picker does not offer an inverted range in the first place.
 *
 * `ref` points at the "from" input.
 */
export const IngotDateRangeFilter = forwardRef<
  HTMLInputElement,
  {
    value: IngotDateRange;
    onChange: (next: IngotDateRange) => void;
    /** Translated name of the first-day input ("Created from"). */
    fromLabel: string;
    /** Translated name of the last-day input ("Created to"). */
    toLabel: string;
    disabled?: boolean;
    /** Layout only — width and placement. */
    className?: string;
    testId?: string;
  } & PresetProps
>(function IngotDateRangeFilter(
  {
    value,
    onChange,
    fromLabel,
    toLabel,
    presets,
    presetsLabel,
    disabled = false,
    className,
    testId,
  },
  ref,
) {
  const inputClass = cx("min-w-0 flex-1 tabular-nums", inputChrome());

  return (
    <div className={cx("space-y-2", className)} data-testid={testId}>
      {presets && presets.length > 0 && (
        <IngotChipGroup
          label={presetsLabel ?? ""}
          testId={testId ? `${testId}-presets` : undefined}
        >
          {presets.map((preset) => {
            const range = preset.range();
            const active = value.from === range.from && value.to === range.to;
            return (
              <IngotChip
                key={preset.key}
                pressed={active}
                onToggle={() => onChange(active ? {} : preset.range())}
                disabled={disabled}
                testId={testId ? `${testId}-preset-${preset.key}` : undefined}
              >
                {preset.label}
              </IngotChip>
            );
          })}
        </IngotChipGroup>
      )}
      <div className="flex items-center gap-2">
        <input
          ref={ref}
          type="date"
          aria-label={fromLabel}
          value={value.from ?? ""}
          max={value.to}
          disabled={disabled}
          onChange={(ev) =>
            onChange({ ...value, from: ev.target.value || undefined })
          }
          className={inputClass}
          data-testid={testId ? `${testId}-from` : undefined}
        />
        <span aria-hidden className="text-ink-3">
          –
        </span>
        <input
          type="date"
          aria-label={toLabel}
          value={value.to ?? ""}
          min={value.from}
          disabled={disabled}
          onChange={(ev) => onChange({ ...value, to: ev.target.value || undefined })}
          className={inputClass}
          data-testid={testId ? `${testId}-to` : undefined}
        />
      </div>
    </div>
  );
});
