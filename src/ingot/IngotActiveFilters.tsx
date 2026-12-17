import type { JSX, ReactNode } from "react";

import { Button } from "./Button";
import { cx } from "./cx";
import { IngotChip } from "./IngotChip";

/**
 * One filter currently narrowing a list, as the row under the filter bar
 * shows it.
 */
export interface IngotActiveFilter {
  /** Stable key of the filter (React key, not a label). */
  key: string;
  /** What the filter says, already translated: "Status: Paid". */
  label: ReactNode;
  /** Drops this one filter. */
  onRemove: () => void;
}

/**
 * The row of filters currently narrowing a list — each a removable chip —
 * with "Clear all" at the end.
 *
 * It sits under the filter bar (`IngotToolbar`) and answers the question a
 * filter popover cannot: what is narrowing this list right now, with the
 * popover closed. A filter that narrows the list out of sight is how a
 * user ends up reporting missing records.
 *
 * **It renders nothing when nothing is active.** An empty row would still
 * hold its height and a "Clear all" that clears nothing; a list without
 * filters has no reason to reserve the space.
 *
 * The chips are `IngotChip`'s removable variant, so a chip here and a chip
 * in a multi-picker are one element. `removeLabel` is a required function
 * of the item: the kit cannot compose "Remove: Status: Paid" itself, it
 * neither knows the language nor the text inside `label`.
 */
export function IngotActiveFilters({
  items,
  label,
  onClearAll,
  clearAllLabel,
  removeLabel,
  trailing,
  className,
  testId,
}: {
  items: readonly IngotActiveFilter[];
  /** Translated name of the row ("Active filters") for a screen reader. */
  label: string;
  /** Drops every filter at once. */
  onClearAll: () => void;
  /** Translated text of the "Clear all" action. */
  clearAllLabel: string;
  /** Names each chip's cross: "Remove: Status: Paid". Translated. */
  removeLabel: (item: IngotActiveFilter) => string;
  /** The right end of the row — typically "Save as view". */
  trailing?: ReactNode;
  /** Layout only — placement and spacing around the row. */
  className?: string;
  testId?: string;
}): JSX.Element | null {
  if (items.length === 0) return null;
  return (
    <div
      role="group"
      aria-label={label}
      className={cx("flex flex-wrap items-center gap-1.5", className)}
      data-testid={testId}
    >
      {items.map((item) => (
        <IngotChip
          key={item.key}
          onRemove={item.onRemove}
          removeLabel={removeLabel(item)}
          testId={testId ? `${testId}-${item.key}` : undefined}
        >
          {item.label}
        </IngotChip>
      ))}
      <Button
        variant="ghost"
        size="sm"
        onClick={onClearAll}
        data-testid={testId ? `${testId}-clear` : undefined}
      >
        {clearAllLabel}
      </Button>
      {trailing != null && (
        <div className="ml-auto flex items-center gap-2">{trailing}</div>
      )}
    </div>
  );
}
