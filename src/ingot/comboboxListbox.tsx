import type { JSX, ReactNode } from "react";

import { cx } from "./cx";
import { useIngotLabels } from "./IngotProvider";
import { menuRowClass } from "./menuRow";

/**
 * The drop-down list of a search picker — shared by `IngotCombobox` and
 * `IngotMultiCombobox`.
 *
 * Internal module, not public API. It exists so that the two pickers draw
 * ONE list: the same rows, the same "no matches" line, the same note about
 * the cut. Two copies would drift the first time one of them is touched,
 * and a reader who meets both pickers on one screen would see two lists
 * that almost agree.
 *
 * The list owns no state. Which row is highlighted, what was typed and
 * what happens on a pick all stay with the picker, because only the picker
 * knows whether a pick closes the list (one value) or keeps it open for
 * the next one (a set).
 */

export interface ComboboxListboxOption {
  value: string;
  label: string;
  secondary?: string;
  icon?: ReactNode;
}

/** The DOM id of the row at `index` — what `aria-activedescendant` names. */
export function comboboxOptionId(listboxId: string, index: number): string {
  return `${listboxId}-opt-${index}`;
}

export function ComboboxListbox<T extends ComboboxListboxOption>({
  id,
  label,
  options,
  activeIndex,
  onActiveIndexChange,
  onPick,
  isSelected,
  truncatedAt,
}: {
  id: string;
  /** Translated name of the list — the picker's own label. */
  label: string;
  /** The rows to draw, already filtered and ranked. */
  options: readonly T[];
  activeIndex: number;
  onActiveIndexChange: (index: number) => void;
  onPick: (option: T) => void;
  isSelected: (option: T) => boolean;
  /** When set, the list was cut at this many rows and says so in its last one. */
  truncatedAt: number | null;
}): JSX.Element {
  const labels = useIngotLabels();
  return (
    <ul
      id={id}
      role="listbox"
      aria-label={label}
      className="absolute left-0 right-0 top-full z-30 mt-1 max-h-72 overflow-auto rounded-lg border border-border bg-surface py-1 shadow-lg"
    >
      {options.map((option, index) => {
        const selected = isSelected(option);
        return (
          <li
            key={option.value}
            id={comboboxOptionId(id, index)}
            role="option"
            aria-selected={selected}
            onMouseEnter={() => onActiveIndexChange(index)}
            // `mousedown`, not `click`: the picker closes on a mousedown
            // outside itself, and a `click` would arrive after the list is
            // gone. `preventDefault` keeps focus in the field.
            onMouseDown={(event) => {
              event.preventDefault();
              onPick(option);
            }}
            className={cx(
              "cursor-pointer px-3 py-2 text-sm",
              menuRowClass({ current: index === activeIndex }),
              selected && "font-medium text-ink",
            )}
          >
            <span className="flex items-center gap-2">
              {option.icon}
              <span className="block min-w-0 truncate">{option.label}</span>
            </span>
            {option.secondary !== undefined && (
              <span className="block truncate text-xs text-ink-3">{option.secondary}</span>
            )}
          </li>
        );
      })}
      {options.length === 0 && (
        <li className="px-3 py-2 text-sm text-ink-3">{labels.comboboxNoMatches}</li>
      )}
      {truncatedAt !== null && (
        <li className="border-t border-border px-3 py-2 text-xs text-ink-3">
          {labels.comboboxTruncated.replace("{count}", String(truncatedAt))}
        </li>
      )}
    </ul>
  );
}
