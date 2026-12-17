import { useRef, useState, type JSX, type ReactNode } from "react";

import { Button } from "./Button";
import { cx } from "./cx";
import { IconButton } from "./IconButton";
import { IngotIcon } from "./IngotIcon";
import { IngotMenu, type IngotMenuItem } from "./IngotMenu";
import { IngotPopover } from "./IngotPopover";
import { useIngotLabels } from "./IngotProvider";
import { IngotSearchInput } from "./IngotSearchInput";
import { IngotSortableList } from "./IngotSortableList";

/**
 * The pieces of `IngotTable` that let a user arrange the columns: the
 * picker, the column menu and the resize handle, plus the pure functions
 * that turn a stored layout into the columns on screen.
 *
 * Internal — not exported from the barrel. The public surface is the
 * `layout` / `onLayoutChange` pair on the table and the `IngotTableLayout`
 * type.
 */

/**
 * How one user arranged one table. Controlled from outside: the table
 * never stores it, so where it lives (a user's settings on a server, or
 * nowhere) is the caller's decision.
 *
 * A stored layout outlives the code that wrote it, so the table reads it
 * defensively: a key no column has is ignored, a column the layout does
 * not name keeps its default place at the end, and a column that may not
 * be hidden is shown whatever the layout says.
 */
export interface IngotTableLayout {
  /** Column keys in display order — hidden columns keep their slot too. */
  order?: readonly string[];
  /** Keys of the columns the user hid. */
  hidden?: readonly string[];
  /** Widths in pixels the user dragged columns to. */
  widths?: Readonly<Record<string, number>>;
  /**
   * Keys of the columns stuck to the left edge while the table scrolls
   * sideways. They are drawn first, in layout order, after the selection
   * checkbox.
   */
  pinned?: readonly string[];
}

export type MoveTarget = "first" | "left" | "right" | "last";

/** Every column key in display order, the stored order first. */
export function orderedKeys(
  keys: readonly string[],
  layout: IngotTableLayout | undefined,
): string[] {
  const known = new Set(keys);
  const stored = (layout?.order ?? []).filter((key, index, all) =>
    known.has(key) && all.indexOf(key) === index,
  );
  const placed = new Set(stored);
  return [...stored, ...keys.filter((key) => !placed.has(key))];
}

/** The order on screen: pinned columns first, each part in layout order. */
export function pinnedFirst(order: readonly string[], pinned: ReadonlySet<string>): string[] {
  return [...order.filter((key) => pinned.has(key)), ...order.filter((key) => !pinned.has(key))];
}

/**
 * The full order after a subset of it was reordered: the subset's keys take
 * the slots they held before, in their new order. A picker narrowed by a
 * search reorders only what it lists.
 */
export function mergeSubsetOrder(order: readonly string[], subset: readonly string[]): string[] {
  const moved = new Set(subset);
  let slot = 0;
  return order.map((key) => (moved.has(key) ? subset[slot++] : key));
}

/** Keys hidden by the layout, minus the columns that may not be hidden. */
export function hiddenKeys(
  layout: IngotTableLayout | undefined,
  locked: ReadonlySet<string>,
): Set<string> {
  return new Set((layout?.hidden ?? []).filter((key) => !locked.has(key)));
}

/**
 * The full order after moving `key` among the VISIBLE columns. Hidden
 * columns keep their slots, so a column shown again comes back where it
 * was rather than at the end.
 */
export function moveKey(
  order: readonly string[],
  hidden: ReadonlySet<string>,
  key: string,
  to: MoveTarget | number,
): string[] {
  const visible = order.filter((item) => !hidden.has(item));
  const from = visible.indexOf(key);
  if (from === -1) return [...order];
  const target =
    to === "first"
      ? 0
      : to === "last"
        ? visible.length - 1
        : to === "left"
          ? from - 1
          : to === "right"
            ? from + 1
            : to;
  const clamped = Math.max(0, Math.min(visible.length - 1, target));
  const next = [...visible];
  next.splice(from, 1);
  next.splice(clamped, 0, key);
  let slot = 0;
  return order.map((item) => (hidden.has(item) ? item : next[slot++]));
}

/** The smallest width a drag or the keyboard may shrink a column to. */
export const MIN_COLUMN_WIDTH = 64;
const KEYBOARD_STEP = 16;

/** One entry of the picker — the column's name as plain text. */
export interface PickerColumn {
  key: string;
  label: string;
  locked: boolean;
}

/**
 * The column picker: a button at the end of the header that opens a panel
 * with a search field and the columns as a sortable list — drag or arrow
 * to reorder, a switch to show or hide, a pin to stick to the left edge.
 */
export function ColumnPicker({
  columns,
  hidden,
  pinned,
  onToggle,
  onReorder,
  onTogglePin,
  onReset,
  testId,
}: {
  /** In display order. */
  columns: readonly PickerColumn[];
  hidden: ReadonlySet<string>;
  pinned: ReadonlySet<string>;
  onToggle: (key: string) => void;
  /** The whole new order of the keys listed in `columns`. */
  onReorder: (order: string[]) => void;
  onTogglePin: (key: string) => void;
  onReset?: () => void;
  testId?: string;
}): JSX.Element {
  const labels = useIngotLabels();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const anchorRef = useRef<HTMLButtonElement>(null);

  const needle = query.trim().toLocaleLowerCase();
  const shown = columns.filter((col) => !hidden.has(col.key));
  const listed = needle
    ? columns.filter((col) => col.label.toLocaleLowerCase().includes(needle))
    : columns;
  const all = columns.map((col) => col.key);

  return (
    <>
      <IconButton
        ref={anchorRef}
        label={labels.tableColumns}
        size="sm"
        aria-expanded={open}
        aria-haspopup="dialog"
        onClick={() => setOpen((value) => !value)}
        data-testid={testId}
      >
        <IngotIcon name="grid" />
      </IconButton>
      <IngotPopover
        open={open}
        anchorRef={anchorRef}
        onClose={() => setOpen(false)}
        label={labels.tableColumns}
        placement="bottom-end"
        className="w-80 p-0"
        testId={testId ? `${testId}-panel` : undefined}
      >
        <div className="border-b border-border p-3">
          <IngotSearchInput
            value={query}
            onChange={setQuery}
            label={labels.tableColumnsSearch}
            placeholder={labels.tableColumnsSearch}
          />
        </div>
        <div className="max-h-72 overflow-y-auto p-2">
          <IngotSortableList
            items={listed.map((col) => {
              const visible = !hidden.has(col.key);
              // The last visible column cannot go: a table without columns
              // is a blank box with no way back to the picker's reason.
              const last = visible && shown.length === 1;
              return {
                value: col.key,
                label: col.label,
                visible,
                pinned: pinned.has(col.key),
                locked: col.locked || last,
                lockedHint: col.locked
                  ? labels.tableColumnAlwaysShown
                  : last
                    ? labels.tableColumnLastVisible
                    : undefined,
              };
            })}
            onChange={(values) => onReorder(mergeSubsetOrder(all, values))}
            label={labels.tableColumns}
            moveLabel={(label, position) =>
              labels.tableColumnMove
                .replace("{label}", label)
                .replace("{position}", String(position))
            }
            onToggleVisible={(key) => onToggle(key)}
            onTogglePinned={(key) => onTogglePin(key)}
            testId={testId}
          />
        </div>
        <div className="flex items-center gap-2 border-t border-border px-3 py-2">
          {onReset != null && (
            <Button
              size="sm"
              variant="ghost"
              onClick={onReset}
              data-testid={testId ? `${testId}-reset` : undefined}
            >
              {labels.tableReset}
            </Button>
          )}
          <span className="ml-auto font-mono text-xs tabular-nums text-ink-3">
            {shown.length} / {columns.length}
          </span>
        </div>
      </IngotPopover>
    </>
  );
}

/**
 * The `⋯` button in a header cell and the menu it opens: sort, move, hide,
 * and — when the column has one — its filter in a popover of its own.
 */
export function ColumnMenu({
  columnLabel,
  sortable,
  onSort,
  onAddSort,
  pinned,
  onTogglePin,
  canMove,
  onMove,
  canHide,
  onHide,
  filter,
  filterActive,
  testId,
}: {
  columnLabel: string;
  sortable: boolean;
  onSort: (dir: "asc" | "desc") => void;
  /** Adds the column as the next sort key; the item is offered only with it. */
  onAddSort?: () => void;
  pinned: boolean;
  onTogglePin: () => void;
  canMove: { left: boolean; right: boolean };
  onMove: (to: MoveTarget) => void;
  canHide: boolean;
  onHide: () => void;
  filter?: ReactNode;
  filterActive: boolean;
  testId?: string;
}): JSX.Element {
  const labels = useIngotLabels();
  const [menuOpen, setMenuOpen] = useState(false);
  const [filterOpen, setFilterOpen] = useState(false);
  const anchorRef = useRef<HTMLButtonElement>(null);

  const items: IngotMenuItem[] = [];
  if (sortable) {
    items.push(
      { key: "asc", label: labels.tableSortAsc, onSelect: () => onSort("asc") },
      { key: "desc", label: labels.tableSortDesc, onSelect: () => onSort("desc") },
    );
    if (onAddSort != null) {
      items.push({ key: "add-sort", label: labels.tableSortAddNext, onSelect: onAddSort });
    }
  }
  if (filter != null) {
    items.push({
      key: "filter",
      label: labels.tableFilter,
      icon: "search",
      separatorBefore: items.length > 0,
      onSelect: () => setFilterOpen(true),
    });
  }
  items.push(
    {
      key: "pin",
      label: pinned ? labels.tableUnpinColumn : labels.tablePinColumn,
      icon: "pin",
      separatorBefore: items.length > 0,
      onSelect: onTogglePin,
    },
    {
      key: "first",
      label: labels.tableMoveFirst,
      disabled: !canMove.left,
      onSelect: () => onMove("first"),
    },
    { key: "left", label: labels.tableMoveLeft, disabled: !canMove.left, onSelect: () => onMove("left") },
    { key: "right", label: labels.tableMoveRight, disabled: !canMove.right, onSelect: () => onMove("right") },
    { key: "last", label: labels.tableMoveLast, disabled: !canMove.right, onSelect: () => onMove("last") },
  );
  if (canHide) {
    items.push({ key: "hide", label: labels.tableHideColumn, separatorBefore: true, onSelect: onHide });
  }

  return (
    <>
      <IconButton
        ref={anchorRef}
        label={`${labels.tableColumnMenu}: ${columnLabel}`}
        size="sm"
        aria-haspopup="menu"
        aria-expanded={menuOpen}
        onClick={() => setMenuOpen((value) => !value)}
        // Quiet until the header is hovered or the button focused; on a
        // device without hover it is always shown, so touch can reach it.
        className={cx(
          "relative opacity-0 focus-visible:opacity-100 group-hover:opacity-100 [@media(hover:none)]:opacity-100",
          (menuOpen || filterOpen || filterActive) && "opacity-100",
        )}
        data-testid={testId}
      >
        <IngotIcon name="more" />
        {filterActive && (
          <span aria-hidden="true" className="absolute right-0.5 top-0.5 h-1.5 w-1.5 rounded-full bg-accent" />
        )}
      </IconButton>
      <IngotMenu
        open={menuOpen}
        anchorRef={anchorRef}
        onClose={() => setMenuOpen(false)}
        items={items}
        label={`${labels.tableColumnMenu}: ${columnLabel}`}
        testId={testId ? `${testId}-menu` : undefined}
      />
      {filter != null && (
        <IngotPopover
          open={filterOpen}
          anchorRef={anchorRef}
          onClose={() => setFilterOpen(false)}
          label={`${labels.tableFilter}: ${columnLabel}`}
          placement="bottom-end"
          className="w-64"
          testId={testId ? `${testId}-filter` : undefined}
        >
          {filter}
        </IngotPopover>
      )}
    </>
  );
}

/**
 * The drag handle on a header cell's right edge. A pointer drags it; the
 * keyboard moves it in 16px steps with the arrow keys — a width that only
 * a mouse can change is a column a keyboard user cannot read.
 *
 * While dragging, the width lives here and is reported through `onDrag`
 * on every move (the table draws it), and `onCommit` fires once at the
 * end — a caller saving the layout to a server is called once, not sixty
 * times a second.
 */
export function ResizeHandle({
  columnLabel,
  width,
  measure,
  onDrag,
  onCommit,
  testId,
}: {
  columnLabel: string;
  /** Current width, or undefined while the column is sized by its content. */
  width: number | undefined;
  /** Reads the column's rendered width when a drag starts from auto. */
  measure: () => number;
  onDrag: (width: number) => void;
  onCommit: (width: number) => void;
  testId?: string;
}): JSX.Element {
  const labels = useIngotLabels();
  const drag = useRef<{ startX: number; startWidth: number; last: number } | null>(null);

  return (
    // A focusable separator is the ARIA "window splitter" pattern — an
    // interactive widget the a11y lint reads as a static element.
    // eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions
    <div
      role="separator"
      aria-orientation="vertical"
      aria-label={`${labels.tableResize}: ${columnLabel}`}
      aria-valuenow={width ?? measure()}
      aria-valuemin={MIN_COLUMN_WIDTH}
      // Same widget: the splitter must be reachable from the keyboard.
      // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex
      tabIndex={0}
      className="absolute inset-y-0 right-0 z-10 w-2 cursor-col-resize touch-none select-none focus-ring after:absolute after:inset-y-2 after:right-0 after:w-px after:bg-border hover:after:bg-accent"
      onPointerDown={(event) => {
        event.preventDefault();
        event.currentTarget.setPointerCapture(event.pointerId);
        const startWidth = width ?? measure();
        drag.current = { startX: event.clientX, startWidth, last: startWidth };
      }}
      onPointerMove={(event) => {
        if (drag.current == null) return;
        const next = Math.max(
          MIN_COLUMN_WIDTH,
          Math.round(drag.current.startWidth + event.clientX - drag.current.startX),
        );
        drag.current.last = next;
        onDrag(next);
      }}
      onPointerUp={() => {
        if (drag.current == null) return;
        const { last, startWidth } = drag.current;
        drag.current = null;
        if (last !== startWidth) onCommit(last);
      }}
      onKeyDown={(event) => {
        if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
        event.preventDefault();
        const current = width ?? measure();
        const step = event.key === "ArrowLeft" ? -KEYBOARD_STEP : KEYBOARD_STEP;
        onCommit(Math.max(MIN_COLUMN_WIDTH, current + step));
      }}
      data-testid={testId}
    />
  );
}
