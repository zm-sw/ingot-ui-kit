import {
  forwardRef,
  useEffect,
  useRef,
  useState,
  type JSX,
  type KeyboardEvent,
  type PointerEvent,
} from "react";

import { cx } from "./cx";
import { IngotIcon } from "./IngotIcon";
import { useIngotLabels } from "./IngotProvider";

/**
 * A short list whose ORDER is the value — carriers in the order the first
 * available one is preselected, fallbacks in the order they are tried,
 * steps in the order they run.
 *
 * Each row carries a grip, its position, its label and a cross. The
 * position is drawn, not left to the reader's eye, because the order is
 * the whole point: "PPL is second" has to be readable without counting.
 *
 * **Moving works with the mouse AND with the keyboard, and neither is an
 * afterthought.** Dragging the grip moves the row to where it is dropped.
 * With the grip focused, the up and down arrows move the row one place,
 * and focus stays on the grip of the row that moved — so pressing the
 * arrow three times moves the same row three places, which is what a
 * person holding the key means. Every move is announced through a live
 * region, in a sentence from the `IngotProvider` dictionary, because a
 * screen reader user otherwise moves a row and hears nothing.
 *
 * **Dragging is built on pointer events, not on HTML drag and drop.** The
 * native API will not start a drag from a `<button>` in every browser, has
 * no touch support worth the name, and draws a ghost image the kit cannot
 * style. A pointer captured by the grip does all three jobs with less
 * code.
 *
 * **It is controlled.** `onChange` hands back the whole new order, after a
 * move and after a removal alike; nothing moves until the caller stores
 * it. An empty list renders nothing at all: what an empty list SAYS ("no
 * carriers yet — add one") belongs to the screen, not to the primitive.
 *
 * `ref` reaches the `<ol>`.
 */

export interface IngotSortableListItem {
  value: string;
  /** Translated label of the row. */
  label: string;
}

function moved(values: readonly string[], from: number, to: number): string[] {
  const next = [...values];
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item);
  return next;
}

export const IngotSortableList = forwardRef<
  HTMLOListElement,
  {
    items: readonly IngotSortableListItem[];
    /** The whole new order — after a move and after a removal alike. */
    onChange: (values: string[]) => void;
    /** Translated `aria-label` of the list. Required. */
    label: string;
    /**
     * Names a row's grip for a screen reader, from the row's label and its
     * 1-based position ("Move PPL (position 1)"). Required: the grip is an
     * icon, and an icon button without a name is a button nobody can find.
     */
    moveLabel: (label: string, position: number) => string;
    /** Names a row's cross ("Remove PPL"). Required, for the same reason. */
    removeLabel: (label: string) => string;
    /** No moving, no removing — the order is shown, not edited. */
    disabled?: boolean;
    /** Layout only — the screen sets the width, the primitive the look. */
    className?: string;
    /**
     * Anchor for tests, on the `<ol>`. Each row carries
     * `${testId}-item-${value}`, its grip `-move` and its cross `-remove`
     * on top of that.
     */
    testId?: string;
  }
>(function IngotSortableList(
  { items, onChange, label, moveLabel, removeLabel, disabled = false, className, testId },
  ref,
): JSX.Element | null {
  const labels = useIngotLabels();
  const [announcement, setAnnouncement] = useState("");
  const [drag, setDrag] = useState<{ from: number; to: number } | null>(null);

  const rows = useRef(new Map<string, HTMLLIElement>());
  const grips = useRef(new Map<string, HTMLButtonElement>());
  const removes = useRef(new Map<string, HTMLButtonElement>());
  // Which control gets focus once the caller has stored the new order. A
  // row that moves is a DOM node React moves, and a moved node loses focus
  // in some browsers — so focus is put back after the render, by value.
  const pendingFocus = useRef<{ value: string; control: "move" | "remove" } | null>(null);

  useEffect(() => {
    const pending = pendingFocus.current;
    if (pending === null) return;
    const target = (pending.control === "move" ? grips : removes).current.get(pending.value);
    if (target === undefined) return;
    pendingFocus.current = null;
    target.focus();
  }, [items]);

  const values = items.map((item) => item.value);

  function move(from: number, to: number): void {
    if (to < 0 || to >= items.length || from === to) return;
    const item = items[from];
    pendingFocus.current = { value: item.value, control: "move" };
    setAnnouncement(
      labels.sortableMoved
        .replace("{label}", item.label)
        .replace("{position}", String(to + 1)),
    );
    onChange(moved(values, from, to));
  }

  function remove(index: number): void {
    // Focus goes to the cross of the row that takes this one's place, or
    // of the one above when the last row went — never to the document.
    const neighbour = items[index + 1] ?? items[index - 1];
    pendingFocus.current =
      neighbour === undefined ? null : { value: neighbour.value, control: "remove" };
    onChange(values.filter((_, at) => at !== index));
  }

  function onGripKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number): void {
    if (event.key === "ArrowUp") {
      event.preventDefault();
      move(index, index - 1);
    } else if (event.key === "ArrowDown") {
      event.preventDefault();
      move(index, index + 1);
    }
  }

  /** The row under a pointer at `clientY`; above the first is 0, below the last is the last. */
  function indexAt(clientY: number): number {
    for (let index = 0; index < items.length; index += 1) {
      const row = rows.current.get(items[index].value);
      if (row === undefined) continue;
      if (clientY < row.getBoundingClientRect().bottom) return index;
    }
    return items.length - 1;
  }

  function onGripPointerDown(event: PointerEvent<HTMLButtonElement>, index: number): void {
    if (disabled || event.button !== 0) return;
    event.currentTarget.setPointerCapture?.(event.pointerId);
    setDrag({ from: index, to: index });
  }

  function onGripPointerMove(event: PointerEvent<HTMLButtonElement>): void {
    if (drag === null) return;
    const to = indexAt(event.clientY);
    if (to !== drag.to) setDrag({ from: drag.from, to });
  }

  function onGripPointerUp(): void {
    if (drag === null) return;
    setDrag(null);
    move(drag.from, drag.to);
  }

  if (items.length === 0) return null;

  // Shared by the grip and the cross: a square icon button in the row.
  const iconButton =
    "grid h-6 w-6 shrink-0 place-items-center rounded-sm text-ink-3 hover:bg-surface-2 hover:text-ink focus-ring disabled:cursor-not-allowed disabled:opacity-50";

  return (
    <>
      <ol
        ref={ref}
        aria-label={label}
        className={cx("rounded-sm border border-border bg-surface", className)}
        data-testid={testId}
      >
        {items.map((item, index) => {
          const rowTestId = testId === undefined ? undefined : `${testId}-item-${item.value}`;
          return (
            <li
              key={item.value}
              ref={(node) => {
                if (node) rows.current.set(item.value, node);
                else rows.current.delete(item.value);
              }}
              className={cx(
                "flex items-center gap-2 border-b border-border px-1.5 py-1 last:border-b-0",
                drag !== null && drag.from === index && "opacity-50",
                drag !== null && drag.from !== index && drag.to === index && "bg-accent-bg",
              )}
              data-testid={rowTestId}
            >
              <button
                type="button"
                ref={(node) => {
                  if (node) grips.current.set(item.value, node);
                  else grips.current.delete(item.value);
                }}
                aria-label={moveLabel(item.label, index + 1)}
                disabled={disabled}
                onKeyDown={(event) => onGripKeyDown(event, index)}
                onPointerDown={(event) => onGripPointerDown(event, index)}
                onPointerMove={onGripPointerMove}
                onPointerUp={onGripPointerUp}
                onPointerCancel={() => setDrag(null)}
                // `touch-none`, or a finger on the grip scrolls the page
                // instead of moving the row.
                className={cx(iconButton, "touch-none", !disabled && "cursor-grab")}
                data-testid={rowTestId === undefined ? undefined : `${rowTestId}-move`}
              >
                <IngotIcon name="drag" size={14} />
              </button>
              <span aria-hidden="true" className="w-5 shrink-0 font-mono text-[11.5px] tabular-nums text-ink-3">
                {index + 1}.
              </span>
              <span className="min-w-0 flex-1 truncate text-small text-ink">{item.label}</span>
              <button
                type="button"
                ref={(node) => {
                  if (node) removes.current.set(item.value, node);
                  else removes.current.delete(item.value);
                }}
                aria-label={removeLabel(item.label)}
                disabled={disabled}
                onClick={() => remove(index)}
                className={iconButton}
                data-testid={rowTestId === undefined ? undefined : `${rowTestId}-remove`}
              >
                <IngotIcon name="close" size={12} />
              </button>
            </li>
          );
        })}
      </ol>
      <span aria-live="polite" className="sr-only">
        {announcement}
      </span>
    </>
  );
});
