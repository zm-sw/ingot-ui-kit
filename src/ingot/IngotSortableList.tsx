import {
  forwardRef,
  useEffect,
  useRef,
  useState,
  type JSX,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
} from "react";

import { cx } from "./cx";
import { IngotIcon } from "./IngotIcon";
import { useIngotLabels } from "./IngotProvider";
import { IngotSwitch } from "./IngotSwitch";
import { IngotTooltip } from "./IngotTooltip";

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
 * **Optional slots grow it into an editor's list** without changing the
 * plain one: a second line, a colour dot, a lock, a visibility switch, a
 * pin, a selected row and a trailing slot. Each appears only when the
 * caller gives it something to show. Visible up and down buttons on every
 * row move it one place for anyone who neither drags nor knows the grip's
 * arrow keys.
 *
 * `ref` reaches the `<ol>`.
 */

export interface IngotSortableListItem {
  value: string;
  /** Translated label of the row. */
  label: string;
  /** Second line under the label, muted and cut with an ellipsis. */
  sub?: ReactNode;
  /** A colour drawn as a small dot before the label (any CSS colour). */
  color?: string;
  /** The row cannot be removed or hidden. Draws a lock. */
  locked?: boolean;
  /** Translated hint on the lock, shown as its tooltip ("Always shown"). */
  lockedHint?: string;
  /** The row cannot move either, and no other row moves past it. */
  lockedOrder?: boolean;
  /** Shown or hidden — read only with `onToggleVisible`. Default `true`. */
  visible?: boolean;
  /** Pinned — read only with `onTogglePinned`. */
  pinned?: boolean;
  /** The row being edited — highlighted. Clicking a row reports it through `onSelect`. */
  selected?: boolean;
  /** Caller's content at the end of the row, before the row's own buttons. */
  trailing?: ReactNode;
}

/** Whether a move from `from` to `to` would shift a row whose order is locked. */
function crossesLocked(
  items: readonly IngotSortableListItem[],
  from: number,
  to: number,
): boolean {
  const low = Math.min(from, to);
  const high = Math.max(from, to);
  for (let index = low; index <= high; index += 1) {
    if (items[index]?.lockedOrder === true) return true;
  }
  return false;
}

type FocusControl = "move" | "remove" | "up" | "down";

/** The lock on a row; its hint, when there is one, is a tooltip. */
function Lock({ hint, name }: { hint?: string; name: string }): JSX.Element {
  const icon = (
    // Focusable so the keyboard reaches the tooltip too.
    // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex
    <span role="img" aria-label={name} tabIndex={hint != null ? 0 : undefined} className="grid h-6 w-4 shrink-0 place-items-center rounded-sm text-ink-3 focus-ring">
      <IngotIcon name="lock" size={12} />
    </span>
  );
  return hint != null ? <IngotTooltip text={hint}>{icon}</IngotTooltip> : icon;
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
    /**
     * Names a row's cross ("Remove PPL"). The cross is drawn only when this
     * is given, so a list that removes nothing simply leaves it out.
     */
    removeLabel?: (label: string) => string;
    /**
     * Turns on a visibility switch on every row. Gets the row's value and
     * its new state; a hidden row keeps its place and gets a muted label.
     */
    onToggleVisible?: (value: string, visible: boolean) => void;
    /** Turns on a pin button (`aria-pressed`) on every row. */
    onTogglePinned?: (value: string, pinned: boolean) => void;
    /** Clicking a row's label reports it — the caller marks it `selected`. */
    onSelect?: (value: string) => void;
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
  {
    items,
    onChange,
    label,
    moveLabel,
    removeLabel,
    onToggleVisible,
    onTogglePinned,
    onSelect,
    disabled = false,
    className,
    testId,
  },
  ref,
): JSX.Element | null {
  const labels = useIngotLabels();
  const [announcement, setAnnouncement] = useState("");
  const [drag, setDrag] = useState<{ from: number; to: number } | null>(null);

  const rows = useRef(new Map<string, HTMLLIElement>());
  const grips = useRef(new Map<string, HTMLButtonElement>());
  const removes = useRef(new Map<string, HTMLButtonElement>());
  const ups = useRef(new Map<string, HTMLButtonElement>());
  const downs = useRef(new Map<string, HTMLButtonElement>());
  // Which control gets focus once the caller has stored the new order. A
  // row that moves is a DOM node React moves, and a moved node loses focus
  // in some browsers — so focus is put back after the render, by value.
  const pendingFocus = useRef<{ value: string; control: FocusControl } | null>(null);

  useEffect(() => {
    const pending = pendingFocus.current;
    if (pending === null) return;
    const controls = { move: grips, remove: removes, up: ups, down: downs }[pending.control];
    let target = controls.current.get(pending.value);
    // An arrow button that reached the edge is disabled and cannot take
    // focus; the row's grip can.
    if (target?.disabled === true) target = grips.current.get(pending.value);
    if (target === undefined) return;
    pendingFocus.current = null;
    target.focus();
  }, [items]);

  const values = items.map((item) => item.value);

  function canMove(from: number, to: number): boolean {
    if (disabled || to < 0 || to >= items.length || from === to) return false;
    return !crossesLocked(items, from, to);
  }

  function move(from: number, to: number, control: FocusControl = "move"): void {
    if (!canMove(from, to)) return;
    const item = items[from];
    pendingFocus.current = { value: item.value, control };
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

  // Shared by every button in the row: a square icon button.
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
          const fixed = disabled || item.lockedOrder === true;
          const shown = item.visible !== false;
          // A hidden row is muted, never struck through: it is still in
          // the list and still in order, only switched off.
          const text = (
            <>
              <span className={cx("block truncate text-small", shown ? "text-ink" : "text-ink-3")}>
                {item.label}
              </span>
              {item.sub != null && (
                <span className="block truncate text-xs text-ink-3">{item.sub}</span>
              )}
            </>
          );
          return (
            <li
              key={item.value}
              ref={(node) => {
                if (node) rows.current.set(item.value, node);
                else rows.current.delete(item.value);
              }}
              aria-current={item.selected === true ? "true" : undefined}
              className={cx(
                "flex items-center gap-2 border-b border-border px-1.5 py-1 last:border-b-0",
                item.selected === true && "bg-accent-bg",
                drag !== null && drag.from === index && "opacity-50",
                drag !== null && drag.from !== index && drag.to === index && canMove(drag.from, index) && "bg-accent-bg",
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
                disabled={fixed}
                onKeyDown={(event) => onGripKeyDown(event, index)}
                onPointerDown={(event) => onGripPointerDown(event, index)}
                onPointerMove={onGripPointerMove}
                onPointerUp={onGripPointerUp}
                onPointerCancel={() => setDrag(null)}
                // `touch-none`, or a finger on the grip scrolls the page
                // instead of moving the row.
                className={cx(iconButton, "touch-none", !fixed && "cursor-grab")}
                data-testid={rowTestId === undefined ? undefined : `${rowTestId}-move`}
              >
                <IngotIcon name="drag" size={14} />
              </button>
              <span aria-hidden="true" className="w-5 shrink-0 font-mono text-[11.5px] tabular-nums text-ink-3">
                {index + 1}.
              </span>
              {item.color != null && (
                <span
                  aria-hidden="true"
                  className="h-2 w-2 shrink-0 rounded-full"
                  style={{ background: item.color }}
                />
              )}
              {onSelect != null ? (
                <button
                  type="button"
                  onClick={() => onSelect(item.value)}
                  className="min-w-0 flex-1 rounded-sm text-left focus-ring"
                  data-testid={rowTestId === undefined ? undefined : `${rowTestId}-select`}
                >
                  {text}
                </button>
              ) : (
                <span className="min-w-0 flex-1">{text}</span>
              )}
              {item.locked === true && (
                <Lock hint={item.lockedHint} name={labels.sortableLocked} />
              )}
              {item.trailing}
              {onTogglePinned != null && (
                <button
                  type="button"
                  aria-label={labels.sortablePin.replace("{label}", item.label)}
                  aria-pressed={item.pinned === true}
                  disabled={disabled}
                  onClick={() => onTogglePinned(item.value, item.pinned !== true)}
                  className={cx(iconButton, item.pinned === true && "text-accent")}
                  data-testid={testId === undefined ? undefined : `${testId}-pin-${item.value}`}
                >
                  <IngotIcon name="pin" size={12} />
                </button>
              )}
              {onToggleVisible != null && (
                <IngotSwitch
                  size="sm"
                  checked={shown}
                  onChange={(next) => onToggleVisible(item.value, next)}
                  label={
                    <span className="sr-only">
                      {labels.sortableShow.replace("{label}", item.label)}
                    </span>
                  }
                  disabled={disabled || item.locked === true}
                  className="shrink-0"
                  testId={testId === undefined ? undefined : `${testId}-toggle-${item.value}`}
                />
              )}
              <button
                type="button"
                ref={(node) => {
                  if (node) ups.current.set(item.value, node);
                  else ups.current.delete(item.value);
                }}
                aria-label={labels.sortableMoveUp.replace("{label}", item.label)}
                disabled={!canMove(index, index - 1)}
                onClick={() => move(index, index - 1, "up")}
                className={iconButton}
                data-testid={rowTestId === undefined ? undefined : `${rowTestId}-up`}
              >
                <IngotIcon name="arrow-up" size={12} />
              </button>
              <button
                type="button"
                ref={(node) => {
                  if (node) downs.current.set(item.value, node);
                  else downs.current.delete(item.value);
                }}
                aria-label={labels.sortableMoveDown.replace("{label}", item.label)}
                disabled={!canMove(index, index + 1)}
                onClick={() => move(index, index + 1, "down")}
                className={iconButton}
                data-testid={rowTestId === undefined ? undefined : `${rowTestId}-down`}
              >
                <IngotIcon name="arrow-down" size={12} />
              </button>
              {removeLabel != null && item.locked !== true && (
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
              )}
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
