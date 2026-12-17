import { useId, useRef, type JSX, type ReactNode } from "react";

import { cx } from "./cx";
import { IngotCountPill } from "./IngotCountPill";
import { IngotIcon, type IngotIconName } from "./IngotIcon";

/**
 * Switching views of the SAME record — spec Tabs v1.1.
 *
 * A controlled component: the caller holds ``value`` / ``onChange``. The
 * kit is deliberately router-free, so "the value in the URL" is NOT the
 * component's internal business — the admin consumer wires ``value`` to
 * its search params itself (sample snippet on the doc page). ``onChange``
 * does not move the page's scroll position: focus moves with
 * ``preventScroll`` on arrow keys.
 *
 * Rules from the spec (held by the doc page, not the code): at most 6
 * tabs, labels of 1–2 words; process steps = the steps pattern, filters =
 * chips — tabs are not for those.
 *
 * A11y: ``role="tablist"/"tab"/"tabpanel"``, roving tabindex (Tab stops
 * only on the active tab), arrows + Home/End switch. The active tab is
 * recognisable without colour: underline + weight.
 */

export interface IngotTabItem {
  /** View key — the value for ``value`` / ``onChange`` (and the caller's URL). */
  key: string;
  /** Label, 1–2 words, supplied translated. */
  label: string;
  /** Record count in the view — drawn next to the label as a count pill. */
  count?: number;
  /**
   * Glyph before the label, hidden from screen readers — the state it
   * shows (a lock on a read-only view) must also be said in words nearby.
   */
  icon?: IngotIconName;
}

export function IngotTabs({
  items,
  value,
  onChange,
  children,
  label,
  panelId: externalPanelId,
  testId,
}: {
  /** The views. At most 6 — more views is another page, not a tab. */
  items: readonly IngotTabItem[];
  /** Key of the active view. Controlled from outside — typically the caller's URL. */
  value: string;
  /** Switch of view. Must not change the page's scroll position. */
  onChange: (key: string) => void;
  /** Content of the active view — rendered as the ``tabpanel``. */
  children?: ReactNode;
  /** Translated ``aria-label`` of the tab list — the kit has no translations. */
  label?: string;
  /**
   * Id of a panel the caller renders elsewhere (a dialog body under its
   * header). Every tab's `aria-controls` points at it; ignored when
   * `children` are given, which render their own panel.
   */
  panelId?: string;
  /** `data-testid` of the tablist; a tab gets `${testId}-tab-${key}`. */
  testId?: string;
}): JSX.Element {
  const baseId = useId();
  const listRef = useRef<HTMLDivElement>(null);
  const activeIndex = Math.max(
    0,
    items.findIndex((item) => item.key === value),
  );
  const panelId = `${baseId}-panel`;
  const tabId = (key: string) => `${baseId}-tab-${key}`;

  const moveTo = (index: number) => {
    const item = items[(index + items.length) % items.length];
    onChange(item.key);
    const next = listRef.current?.querySelector<HTMLElement>(
      `[id="${tabId(item.key)}"]`,
    );
    // preventScroll: switching views must not scroll the page elsewhere.
    next?.focus({ preventScroll: true });
  };

  const onKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    switch (event.key) {
      case "ArrowRight":
        event.preventDefault();
        moveTo(activeIndex + 1);
        break;
      case "ArrowLeft":
        event.preventDefault();
        moveTo(activeIndex - 1);
        break;
      case "Home":
        event.preventDefault();
        moveTo(0);
        break;
      case "End":
        event.preventDefault();
        moveTo(items.length - 1);
        break;
    }
  };

  return (
    <div>
      {/* The tablist itself is not a tab stop (ARIA practices): the roving
          tabindex puts focus on the active tab, and the key handler sits on
          the container so arrows work from any of them. */}
      {/* eslint-disable-next-line jsx-a11y/interactive-supports-focus */}
      <div
        ref={listRef}
        role="tablist"
        aria-label={label}
        onKeyDown={onKeyDown}
        className="flex gap-1 overflow-x-auto border-b border-border [scrollbar-width:none]"
        data-testid={testId}
      >
        {items.map((item) => {
          const active = item.key === value;
          return (
            <button
              key={item.key}
              id={tabId(item.key)}
              type="button"
              role="tab"
              aria-selected={active}
              aria-controls={children === undefined ? externalPanelId : panelId}
              tabIndex={active ? 0 : -1}
              onClick={() => onChange(item.key)}
              className={cx(
                "-mb-px inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap border-b-2 px-3 py-2 text-sm",
                // A label never wraps: a narrow bar scrolls sideways instead
                // of breaking a two-word label over two lines (KAN-2687).
                // Vertical only — tabs stand 4 px apart.
                "touch-target-y",
                // The ring is on the tab, not on the bar: the roving
                // tabindex means only one tab is ever focusable, and it is
                // the one the reader is standing on.
                "focus-ring",
                active
                  ? "border-ink font-semibold text-ink"
                  : "border-transparent text-ink-3 hover:text-ink",
              )}
              data-testid={testId ? `${testId}-tab-${item.key}` : undefined}
            >
              {item.icon !== undefined && <IngotIcon name={item.icon} size={14} />}
              {item.label}
              {/* The count comes from the kit's own pill rather than from a
                  span of its own: it is the same element a section heading
                  draws, and two definitions of it drift. No label here —
                  the pill sits inside the tab, so a screen reader reads
                  "Items 12" and a second name would only repeat it. */}
              {item.count !== undefined && (
                <IngotCountPill>{item.count}</IngotCountPill>
              )}
            </button>
          );
        })}
      </div>
      {children !== undefined && (
        <div
          id={panelId}
          role="tabpanel"
          aria-labelledby={tabId(items[activeIndex]?.key ?? "")}
          className="pt-4"
          data-testid={testId ? `${testId}-panel` : undefined}
        >
          {children}
        </div>
      )}
    </div>
  );
}
