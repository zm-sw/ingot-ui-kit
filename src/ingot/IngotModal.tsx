import {
  createContext,
  useCallback,
  useContext,
  useId,
  useMemo,
  useRef,
  type JSX,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";

import { cx } from "./cx";
import { IngotCallout } from "./IngotCallout";
import { IngotTabs } from "./IngotTabs";
import { ModalDepthProvider } from "./ModalDepthContext";
import { OverlayHeader } from "./OverlayHeader";
import type { IngotSize } from "./vocabulary";
import { useModalLayer } from "./modalLayer";
import {
  trapOverlayTab,
  useOverlayFocusReturn,
  useOverlayInitialFocus,
  useOverlayScrollLock,
} from "./overlayChrome";

/**
 * The shared dialog shell.
 *
 * It exists because the product once had fifty hand-rolled
 * `fixed inset-0` overlays and not one shared shell — and the missing
 * shell blocked a central fix: `ModalDepthContext` had to stay a fail-open
 * context that every modal wrapped by hand, because there was nowhere to
 * plug it in. This shell is that place: `ModalDepthProvider` is inside, so
 * depth applies to every dialog above it without the caller remembering.
 *
 * ## Designed from the hardest cases, not the first customer
 *
 * Two things the most complex screen taught, which a simple one never
 * would:
 *
 * - **Portal into `document.body`.** Rendered inline, the overlay's
 *   z-index only counts inside the nearest stacking context — a modal
 *   opened from a sticky matrix cell hid under the sticky cells of the
 *   rows below it.
 * - **`max-h-[90dvh]` + the panel's own scroll** with a sticky header, so
 *   long content does not scroll the page under the overlay. The unit is
 *   `dvh` rather than `vh` because on iOS Safari `vh` is measured with the
 *   browser chrome retracted: with the bar out, a panel at `90vh` reaches
 *   past the bottom edge and takes its sticky footer — the one holding
 *   Save — with it.
 *
 * ## Accessibility bar (owner's decision, 2026-08-25)
 *
 * Applies to EVERY overlay primitive, not only the modal: focus trap · ESC
 * closes · background scroll lock · `role="dialog"` + `aria-modal` +
 * `aria-labelledby` · focus returned to the opener.
 *
 * The kit has no i18n namespace of its own, so the translated label of the
 * close button comes from the caller.
 */

// Trap, scroll lock and focus return live in overlayChrome.ts, shared with
// IngotDrawer so the scroll-lock counter spans both kinds of overlay.

/**
 * How the dialog closes. Both or neither: a close button needs its label,
 * and a dialog without `onClose` is one the operator may not dismiss at all
 * (ESC and the backdrop do nothing, there is no close button) — an account
 * that is suspended, a step that must be finished.
 */
type IngotModalClose =
  | {
      /** Called by ESC, a click on the backdrop and the close button. */
      onClose: () => void;
      /** Translated `aria-label` of the close button — the kit has no translations. */
      closeLabel: string;
    }
  | { onClose?: undefined; closeLabel?: undefined };

/**
 * One scope of a dialog with tabs — "for the whole shop" next to "my view".
 */
export interface IngotModalTab {
  /** Tab key — the value of `activeTab` / `onTabChange` (and the caller's URL). */
  key: string;
  /** Label, 1–2 words, supplied translated. */
  label: string;
  /**
   * The operator may look but not change. The tab shows a lock and the
   * body opens with `readOnlyHint`. The kit does NOT disable the caller's
   * inputs — it cannot know them; the caller disables them, reading the
   * flag from its own `tabs` or from `useIngotModalTab()`.
   */
  readOnly?: boolean;
  /** Why the tab is read-only, in words — shown at the top of the body. */
  readOnlyHint?: ReactNode;
  /** Record count in the scope — drawn next to the label. */
  count?: number;
}

/**
 * Tabs in the header. All four or none: a tab list needs its active key,
 * its switch and the name a screen reader announces for it.
 */
type IngotModalTabs =
  | {
      tabs: readonly IngotModalTab[];
      /** Key of the active tab. Controlled — the caller may keep it in the URL. */
      activeTab: string;
      onTabChange: (key: string) => void;
      /** Translated `aria-label` of the tab list. */
      tabsLabel: string;
    }
  | {
      tabs?: undefined;
      activeTab?: undefined;
      onTabChange?: undefined;
      tabsLabel?: undefined;
    };

/** What the body of a tabbed dialog may read about the tab it renders. */
export interface IngotModalTabState {
  key: string;
  readOnly: boolean;
}

const ModalTabContext = createContext<IngotModalTabState | null>(null);

/**
 * The active tab of the nearest tabbed `IngotModal`, `null` outside one.
 * A form deep in the body reads `readOnly` here to disable its inputs
 * without the flag being threaded through every component in between.
 */
export function useIngotModalTab(): IngotModalTabState | null {
  return useContext(ModalTabContext);
}

/** Named panel widths; `width` in px wins over them. */
const SIZE: Record<Extract<IngotSize, "md" | "lg">, number> = { md: 480, lg: 820 };

/** The dim backdrop, and the veil that blurs and desaturates the page instead. */
const BACKDROP = {
  dim: "bg-black/40",
  veil: "bg-[color-mix(in_oklab,var(--bg)_70%,transparent)] backdrop-blur-[5px] backdrop-saturate-[0.4]",
} as const;

/**
 * Below `sm` the panel is the screen: a 16 px gap and a 90 % cap cost a
 * phone a tenth of its height and buy nothing. The column layout lets the
 * footer sit on the bottom edge when the content is short.
 */
const NARROW_FULLSCREEN =
  "max-sm:flex max-sm:h-[100dvh] max-sm:max-h-none max-sm:!max-w-none max-sm:flex-col max-sm:rounded-none max-sm:border-0";

export function IngotModal({
  title,
  subtitle,
  onClose,
  children,
  footer,
  closeLabel,
  width,
  size = "md",
  layout = "single",
  aside,
  tabs,
  activeTab,
  onTabChange,
  tabsLabel,
  bodyClassName = "p-4",
  busy = false,
  headless = false,
  role = "dialog",
  backdrop = "dim",
  narrow = "fullscreen",
  testId,
}: {
  /** Rendered into the `<h2>` that `aria-labelledby` points at. */
  title: ReactNode;
  /**
   * Second header line — a breadcrumb trail, the context you are
   * departing from.
   *
   * **Not part of `aria-labelledby`.** The dialog's accessible name should
   * be short and stable; a breadcrumb trail ("Warehouse Prague / Rack 1 /
   * Shelf 2") would turn it into a paragraph the reader hears every time
   * focus returns to the dialog. The subtitle therefore carries
   * `aria-describedby`, not `-labelledby`.
   */
  subtitle?: ReactNode;
  children: ReactNode;
  /**
   * Action bar under the content, separated by a line. Does not scroll
   * with the content (`sticky bottom-0`) — on a tall form "Save" would
   * otherwise be below the fold and the operator scrolls to find it.
   *
   * A function receives the active tab's key (`""` without tabs), so each
   * scope can offer its own actions.
   */
  footer?: ReactNode | ((tab: string) => ReactNode);
  /** Maximum panel width in px. Wins over `size` when both are given. */
  width?: number;
  /** Named width: `md` 480 px (default), `lg` 820 px for settings and split dialogs. */
  size?: keyof typeof SIZE;
  /**
   * `split` puts `aside` — a list, ~280 px, scrolling on its own — left of
   * the body, which scrolls separately; header and footer stay put.
   * `single` is the plain body.
   */
  layout?: "single" | "split";
  /** The list pane of the `split` layout. Ignored by `single`. */
  aside?: ReactNode;
  /**
   * Classes of the content wrapper. The default `p-4` suits forms; a
   * two-column layout where each column carries its own padding and the
   * divider must run edge to edge passes `""`.
   */
  bodyClassName?: string;
  /**
   * While `true`, nothing closes the dialog — not ESC, not the backdrop, not
   * the close button, which stays visible but inert. For the moment a save
   * is in flight: closing then would drop the result on the floor.
   */
  busy?: boolean;
  /**
   * No header: the caller draws its own (a panel that is also a page column
   * keeps its toolbar). `title` still names the dialog — it is rendered for
   * screen readers only — and the caller owns the way out.
   */
  headless?: boolean;
  /** `alertdialog` for a dialog that interrupts the work with something urgent. */
  role?: "dialog" | "alertdialog";
  /** `veil` blurs and desaturates the page instead of dimming it. */
  backdrop?: keyof typeof BACKDROP;
  /**
   * What the dialog does below the `sm` breakpoint. `fullscreen` (default)
   * drops the gap, the border and the radius and takes the whole viewport,
   * with the footer on the bottom edge. `inset` keeps the floating panel —
   * for a dialog that is two lines and two buttons.
   */
  narrow?: "fullscreen" | "inset";
  /** `data-testid` of the overlay; the panel gets `${testId}-panel`. */
  testId?: string;
} & IngotModalClose &
  IngotModalTabs): JSX.Element {
  const panelRef = useRef<HTMLDivElement>(null);
  const titleId = useId();
  // The last opened dialog lies on top — a fixed ``z-50`` on all of them
  // let the DOM order decide, which does not follow the opening order.
  const layer = useModalLayer();
  const subtitleId = `${titleId}-sub`;
  const panelId = `${titleId}-tabpanel`;
  const split = layout === "split";
  const fullscreen = narrow === "fullscreen";
  const active =
    tabs === undefined
      ? undefined
      : (tabs.find((tab) => tab.key === activeTab) ?? tabs[0]);
  const tabState = useMemo<IngotModalTabState | null>(
    () =>
      active === undefined
        ? null
        : { key: active.key, readOnly: active.readOnly === true },
    [active],
  );

  useOverlayFocusReturn();
  useOverlayScrollLock();
  useOverlayInitialFocus(panelRef);

  // Every way out funnels through here, so `busy` and a dialog without
  // `onClose` hold for ESC, the backdrop and the close button alike.
  const requestClose = useCallback(() => {
    if (!busy) onClose?.();
  }, [busy, onClose]);

  const onKeyDown = useCallback(
    (event: React.KeyboardEvent<HTMLDivElement>) => {
      if (event.key === "Escape") {
        // Stopped even when nothing closes: the dialog underneath must not
        // take an ESC meant for the one on top.
        event.stopPropagation();
        requestClose();
        return;
      }
      trapOverlayTab(event, panelRef.current);
    },
    [requestClose],
  );

  // The body is the tab panel the tab list's `aria-controls` points at.
  const tabPanel =
    active === undefined
      ? {}
      : { id: panelId, role: "tabpanel", "aria-label": active.label };
  const readOnlyHint =
    active?.readOnly && active.readOnlyHint !== undefined ? (
      <div className="mb-4" data-testid={testId ? `${testId}-readonly` : undefined}>
        <IngotCallout>{active.readOnlyHint}</IngotCallout>
      </div>
    ) : null;
  const footerContent =
    typeof footer === "function" ? footer(active?.key ?? "") : footer;

  return createPortal(
    // The backdrop is a mouse convenience; the keyboard path is ESC and the
    // close button, both measured in tests/IngotModal.test.tsx.
    // eslint-disable-next-line jsx-a11y/no-static-element-interactions
    <div
      className={cx(
        "fixed inset-0 flex animate-ingot-fade-in items-center justify-center p-4 motion-reduce:animate-none",
        fullscreen && "max-sm:p-0",
        BACKDROP[backdrop],
      )}
      style={{ zIndex: layer }}
      // Caught on the overlay, not on the document: two open dialogs on top
      // of each other would otherwise both close on one ESC. Focus is inside
      // the panel, so the event bubbles here only from the top one — and
      // that one stops it.
      onKeyDown={onKeyDown}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) requestClose();
      }}
      data-testid={testId}
    >
      <div
        ref={panelRef}
        role={role}
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={subtitle === undefined ? undefined : subtitleId}
        tabIndex={-1}
        style={{ maxWidth: width ?? SIZE[size] }}
        // Split: the panes scroll, the panel does not — the list and the
        // detail each keep their place while the other one moves.
        className={cx(
          split
            ? "flex max-h-[90dvh] w-full animate-ingot-scale-in flex-col overflow-hidden rounded-lg border border-border bg-surface shadow-lg outline-none motion-reduce:animate-none"
            : "max-h-[90dvh] w-full animate-ingot-scale-in overflow-auto rounded-lg border border-border bg-surface shadow-lg outline-none motion-reduce:animate-none",
          // `!max-w-none` because the width cap is an inline style.
          fullscreen && NARROW_FULLSCREEN,
        )}
        data-testid={testId ? `${testId}-panel` : undefined}
      >
        {headless ? (
          <>
            <h2 id={titleId} className="sr-only">
              {title}
            </h2>
            {subtitle !== undefined && (
              <div id={subtitleId} className="sr-only">
                {subtitle}
              </div>
            )}
          </>
        ) : (
          <OverlayHeader
            title={title}
            subtitle={subtitle}
            titleId={titleId}
            subtitleId={subtitleId}
            onClose={onClose === undefined ? undefined : requestClose}
            closeLabel={closeLabel}
            closeDisabled={busy}
            sticky={!split}
            below={
              tabs === undefined ? undefined : (
                <IngotTabs
                  items={tabs.map((tab) => ({
                    key: tab.key,
                    label: tab.label,
                    count: tab.count,
                    icon: tab.readOnly ? "lock" : undefined,
                  }))}
                  value={active?.key ?? ""}
                  onChange={onTabChange}
                  label={tabsLabel}
                  panelId={panelId}
                  testId={testId ? `${testId}-tabs` : undefined}
                />
              )
            }
            testId={testId}
          />
        )}
        <ModalDepthProvider>
          <ModalTabContext.Provider value={tabState}>
            {split ? (
              <div
                className="flex min-h-0 flex-1 flex-col sm:flex-row"
                {...tabPanel}
              >
                {aside !== undefined && (
                  <div
                    className="max-h-[36dvh] shrink-0 overflow-y-auto border-b border-border sm:max-h-none sm:w-[280px] sm:border-b-0 sm:border-r"
                    data-testid={testId ? `${testId}-aside` : undefined}
                  >
                    {aside}
                  </div>
                )}
                <div
                  className={cx("min-w-0 flex-1 overflow-y-auto", bodyClassName)}
                  data-testid={testId ? `${testId}-detail` : undefined}
                >
                  {readOnlyHint}
                  {children}
                </div>
              </div>
            ) : (
              <div className={bodyClassName} {...tabPanel}>
                {readOnlyHint}
                {children}
              </div>
            )}
          </ModalTabContext.Provider>
          {footerContent !== undefined && (
            <div
              className={cx(
                split ? "shrink-0" : "sticky bottom-0 z-10",
                "flex flex-wrap items-center gap-2 border-t border-border bg-surface px-4 py-3",
                fullscreen &&
                  "max-sm:mt-auto max-sm:pb-[max(0.75rem,env(safe-area-inset-bottom,0px))]",
              )}
              data-testid={testId ? `${testId}-footer` : undefined}
            >
              {footerContent}
            </div>
          )}
        </ModalDepthProvider>
      </div>
    </div>,
    document.body,
  );
}
