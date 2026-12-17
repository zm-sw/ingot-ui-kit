import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type JSX,
  type ReactNode,
  type RefObject,
} from "react";

import { cx } from "./cx";
import type { IngotTone } from "./vocabulary";
import { IngotIcon, type IngotIconName } from "./IngotIcon";
import { eyebrowClass } from "./IngotEyebrow";
import { IngotPopover } from "./IngotPopover";
import { menuRowClass } from "./menuRow";
import type { IngotPlacement } from "./placement";

/**
 * A list of actions in a popover — the "…" of a row, the account menu, the
 * three commands that do not fit in a toolbar.
 *
 * It stands on ``IngotPopover`` and adds what a MENU has to have on top of
 * a panel: the ARIA roles, the arrow keys, and the two behaviours the
 * roles then promise.
 *
 * **Arrows walk, Tab leaves.** A menu is one tab stop: focus enters the
 * open menu, arrows move within it, Home and End jump to the ends, and Tab
 * closes the menu and carries on through the page. That is the ARIA
 * practice, and it is also the only version a keyboard user can escape
 * without learning a trick.
 *
 * **Type-ahead**, because a menu of a dozen entries is faster to type at
 * than to walk. Letters typed within a second are one prefix; a pause
 * starts a new one.
 *
 * **A disabled item stays visible and stays announced.** Hiding it would
 * move everything below it and leave the operator wondering whether they
 * misremembered the menu; ``aria-disabled`` says it is there and not
 * available, which is the truth.
 *
 * **A submenu is an entry with `children`.** It opens to the side on
 * hover or click; ArrowRight opens it and moves focus to its first item,
 * ArrowLeft and Escape close it and put focus back on the entry that
 * opened it. The nested list is a `role="menu"` of its own with the same
 * keyboard as the top level.
 *
 * The kit has no i18n namespace of its own — labels arrive translated.
 */

export interface IngotMenuItem {
  key: string;
  /** Translated label. Required — a nameless menu item is a nameless action. */
  label: string;
  onSelect: () => void;
  icon?: IngotIconName;
  disabled?: boolean;
  /** Irreversible action — red, and always last in its group. */
  /** Two of the shared six: an item is ordinary, or it destroys something. */
  tone?: Extract<IngotTone, "neutral" | "danger">;
  /** Draws a divider above this item; a group boundary, not decoration. */
  separatorBefore?: boolean;
  /**
   * Translated name of the group this item belongs to ("Part", "Bill of
   * materials"). Consecutive items carrying the same name form one group:
   * the menu draws its name as an eyebrow above them and wraps them in a
   * `role="group"` labelled by it, so a screen reader announces the
   * section rather than a run of unrelated actions.
   *
   * The menu does NOT reorder items — the order of `items` decides, like
   * everywhere else in the kit; it only notices where the name changes.
   */
  group?: string;
  /**
   * Muted text at the right end of the row: a count ("3 of 5") or, on a
   * disabled item, the reason it is unavailable. Translated by the caller.
   */
  hint?: ReactNode;
  /** A leaf runs `onSelect`; only a {@link IngotMenuSubmenuItem} has children. */
  children?: undefined;
  testId?: string;
}

/**
 * An entry that opens a nested menu instead of running an action. It has
 * no `onSelect`: choosing it opens `children`.
 */
export type IngotMenuSubmenuItem = Omit<IngotMenuItem, "onSelect" | "children"> & {
  children: readonly IngotMenuEntry[];
  onSelect?: undefined;
};

/** What `items` takes: an action, or an entry that opens a submenu. */
export type IngotMenuEntry = IngotMenuItem | IngotMenuSubmenuItem;

const TYPE_AHEAD_RESET_MS = 1000;

/** Items of `list` itself that the arrows may land on — not those of a nested submenu. */
function enabledIn(list: HTMLElement | null): HTMLElement[] {
  return Array.from(
    list?.querySelectorAll<HTMLElement>('[role="menuitem"]:not([aria-disabled="true"])') ?? [],
  ).filter((item) => item.closest('[role="menu"]') === list);
}

/**
 * Consecutive items with the same `group` as one run. A run without a
 * group keeps the flat shape the menu has always had, so a caller that
 * never passes `group` renders byte for byte what it did before.
 */
function groupRuns(
  list: readonly IngotMenuEntry[],
): { group: string | undefined; items: IngotMenuEntry[] }[] {
  const runs: { group: string | undefined; items: IngotMenuEntry[] }[] = [];
  for (const item of list) {
    const last = runs[runs.length - 1];
    if (last !== undefined && last.group === item.group) last.items.push(item);
    else runs.push({ group: item.group, items: [item] });
  }
  return runs;
}

export function IngotMenu({
  open,
  anchorRef,
  onClose,
  items,
  label,
  placement = "bottom-end",
  className,
  testId,
}: {
  open: boolean;
  anchorRef: RefObject<HTMLElement | null>;
  onClose: () => void;
  items: readonly IngotMenuEntry[];
  /** Translated name of the menu — what a screen reader announces on open. */
  label: string;
  placement?: IngotPlacement;
  /** Layout only — typically a width. */
  className?: string;
  testId?: string;
}): JSX.Element {
  const listRef = useRef<HTMLDivElement>(null);

  // Focus enters the menu on open — otherwise the panel is visible, focus
  // is still on the button, and an arrow key only scrolls the page.
  useEffect(() => {
    if (!open) return;
    enabledIn(listRef.current)[0]?.focus();
  }, [open]);

  const select = (action: () => void) => {
    action();
    onClose();
    anchorRef.current?.focus();
  };

  return (
    <IngotPopover
      open={open}
      anchorRef={anchorRef}
      onClose={onClose}
      placement={placement}
      label={label}
      className={cx("min-w-[12rem] p-1", className)}
      testId={testId}
    >
      <MenuList
        listRef={listRef}
        items={items}
        label={label}
        onSelect={select}
        onTab={onClose}
        className="flex flex-col"
      />
    </IngotPopover>
  );
}

/**
 * One level of the menu: the top level inside the popover, or a submenu
 * hanging off one of its entries. Each level owns its own arrows and its
 * own open submenu; keys it handles do not reach the level above.
 */
function MenuList({
  listRef,
  items,
  label,
  onSelect,
  onTab,
  onCloseSelf,
  id,
  className,
}: {
  listRef: RefObject<HTMLDivElement>;
  items: readonly IngotMenuEntry[];
  label: string;
  onSelect: (action: () => void) => void;
  /** Top level only: Tab closes the whole menu. */
  onTab?: () => void;
  /** Present on a submenu: closes it and returns focus to its entry. */
  onCloseSelf?: () => void;
  id?: string;
  className: string;
}): JSX.Element {
  const typed = useRef({ prefix: "", at: 0 });
  const subId = useId();
  const subRef = useRef<HTMLDivElement>(null);
  const [sub, setSub] = useState<{ key: string; focus: boolean } | null>(null);

  useEffect(() => {
    if (sub?.focus === true) enabledIn(subRef.current)[0]?.focus();
  }, [sub]);

  const move = (step: number) => {
    const list = enabledIn(listRef.current);
    if (list.length === 0) return;
    const index = list.indexOf(document.activeElement as HTMLElement);
    const from = index === -1 ? (step === 1 ? -1 : 0) : index;
    list[(from + step + list.length) % list.length]?.focus();
  };

  const jump = (to: "first" | "last") => {
    const list = enabledIn(listRef.current);
    (to === "first" ? list[0] : list[list.length - 1])?.focus();
  };

  const typeAhead = (key: string) => {
    const now = Date.now();
    const prefix =
      now - typed.current.at > TYPE_AHEAD_RESET_MS
        ? key.toLowerCase()
        : typed.current.prefix + key.toLowerCase();
    typed.current = { prefix, at: now };
    const match = enabledIn(listRef.current).find((item) =>
      (item.textContent ?? "").trim().toLowerCase().startsWith(prefix),
    );
    match?.focus();
  };

  const focusedEntry = (): IngotMenuEntry | undefined => {
    const key = (document.activeElement as HTMLElement | null)?.dataset.ingotMenuKey;
    return items.find((item) => item.key === key);
  };

  function renderItem(item: IngotMenuEntry): JSX.Element {
    const parent = item.children !== undefined;
    const expanded = parent && sub?.key === item.key;
    const button = (
      <button
        type="button"
        role="menuitem"
        aria-disabled={item.disabled === true ? true : undefined}
        aria-haspopup={parent ? "menu" : undefined}
        aria-expanded={parent ? expanded : undefined}
        aria-controls={expanded ? subId : undefined}
        // A disabled item keeps its place in the tab order of the menu
        // it belongs to, so arrows skip it but a screen reader can
        // still find it and say it is unavailable.
        tabIndex={-1}
        onClick={() => {
          if (item.disabled === true) return;
          if (item.children !== undefined) setSub({ key: item.key, focus: true });
          else onSelect(item.onSelect);
        }}
        onFocus={() => {
          if (sub !== null && sub.key !== item.key) setSub(null);
        }}
        className={cx(
          "flex items-center gap-2 rounded px-2 py-1.5 text-left text-sm",
          menuRowClass({ surface: "panel", open: expanded }),
          item.tone === "danger" && "text-danger hover:bg-danger-bg",
          item.disabled === true && "cursor-not-allowed text-ink-4 hover:bg-transparent",
        )}
        data-ingot-menu-key={parent ? item.key : undefined}
        data-testid={item.testId}
      >
        {item.icon !== undefined && (
          <span className="shrink-0 text-ink-4">
            <IngotIcon name={item.icon} size={15} />
          </span>
        )}
        {item.label}
        {(item.hint != null || parent) && (
          <span className="ml-auto flex shrink-0 items-center gap-2 pl-4 text-xs text-ink-4">
            {item.hint}
            {parent && <IngotIcon name="chevron-right" size={13} />}
          </span>
        )}
      </button>
    );

    if (item.children === undefined) {
      return (
        <div key={item.key} className="contents">
          {item.separatorBefore === true && <hr className="my-1 border-t border-border" />}
          {button}
        </div>
      );
    }

    const children = item.children;
    return (
      <div key={item.key} className="contents">
        {item.separatorBefore === true && <hr className="my-1 border-t border-border" />}
        {/* The entry and its submenu share one box, so moving the pointer
            from one into the other never leaves it. */}
        <div
          className="relative flex flex-col"
          onMouseEnter={() => {
            if (item.disabled !== true && sub?.key !== item.key) {
              setSub({ key: item.key, focus: false });
            }
          }}
          onMouseLeave={(event) => {
            // A submenu the keyboard is inside stays open under a wandering pointer.
            if (!event.currentTarget.contains(document.activeElement)) setSub(null);
          }}
        >
          {button}
          {expanded && (
            <Submenu
              id={subId}
              listRef={subRef}
              items={children}
              label={item.label}
              onSelect={onSelect}
              onCloseSelf={() => {
                setSub(null);
                listRef.current
                  ?.querySelector<HTMLElement>(`[data-ingot-menu-key="${CSS.escape(item.key)}"]`)
                  ?.focus();
              }}
            />
          )}
        </div>
      </div>
    );
  }

  return (
    // The container holds the key handler because the arrows move
    // between its items; focus itself lives on the items, which is what
    // the ARIA practice asks for and what the tests measure.
    // eslint-disable-next-line jsx-a11y/interactive-supports-focus
    <div
      ref={listRef}
      id={id}
      role="menu"
      aria-label={label}
      onKeyDown={(event) => {
        const submenu = onCloseSelf !== undefined;
        let handled = true;
        switch (event.key) {
          case "ArrowDown":
            event.preventDefault();
            move(1);
            break;
          case "ArrowUp":
            event.preventDefault();
            move(-1);
            break;
          case "Home":
            event.preventDefault();
            jump("first");
            break;
          case "End":
            event.preventDefault();
            jump("last");
            break;
          case "ArrowRight": {
            const entry = focusedEntry();
            if (entry?.children === undefined || entry.disabled === true) {
              handled = false;
              break;
            }
            event.preventDefault();
            setSub({ key: entry.key, focus: true });
            break;
          }
          case "ArrowLeft":
          case "Escape":
            if (onCloseSelf === undefined) {
              handled = false;
              break;
            }
            event.preventDefault();
            onCloseSelf();
            break;
          case "Tab":
            // Tab leaves the menu; it does not cycle inside it. A menu is
            // one stop on the way through the page. A submenu lets it
            // bubble to the top level, which closes the whole menu.
            if (!submenu) onTab?.();
            handled = false;
            break;
          default:
            if (event.key.length === 1 && !event.metaKey && !event.ctrlKey) {
              typeAhead(event.key);
            } else {
              handled = false;
            }
        }
        // A key a submenu handled is not handled again by the level above.
        if (handled && submenu) event.stopPropagation();
      }}
      className={className}
    >
      {groupRuns(items).map((run) =>
        run.group === undefined ? (
          <div key={run.items[0]?.key} className="contents">
            {run.items.map(renderItem)}
          </div>
        ) : (
          <div
            key={run.items[0]?.key}
            role="group"
            aria-label={run.group}
            className="flex flex-col"
          >
            <span
              aria-hidden="true"
              className={cx(eyebrowClass({ size: "sm", tone: "muted" }), "px-2 pb-1 pt-1.5")}
            >
              {run.group}
            </span>
            {run.items.map(renderItem)}
          </div>
        ),
      )}
    </div>
  );
}

/**
 * The panel a submenu sits in, beside its entry. It opens to the right and
 * moves to the left when the right edge of the window is too close.
 */
function Submenu(props: {
  id: string;
  listRef: RefObject<HTMLDivElement>;
  items: readonly IngotMenuEntry[];
  label: string;
  onSelect: (action: () => void) => void;
  onCloseSelf: () => void;
}): JSX.Element {
  const { listRef } = props;

  useLayoutEffect(() => {
    const panel = listRef.current;
    if (!panel) return;
    if (panel.getBoundingClientRect().right > window.innerWidth - SUBMENU_EDGE) {
      panel.style.left = "auto";
      panel.style.right = "100%";
    }
  }, [listRef]);

  return (
    <MenuList
      {...props}
      className="absolute left-full top-[-0.3125rem] flex min-w-[12rem] flex-col rounded-lg border border-border bg-surface p-1 shadow-lg"
    />
  );
}

/** Space kept between a submenu and the right edge of the window, in px. */
const SUBMENU_EDGE = 8;
