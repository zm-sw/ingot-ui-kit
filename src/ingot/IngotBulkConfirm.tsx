import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type JSX,
  type ReactNode,
} from "react";

import { Button } from "./Button";
import { IngotCallout } from "./IngotCallout";
import { IngotDisclosure } from "./IngotDisclosure";
import { IngotModal } from "./IngotModal";
import type { IngotTone } from "./vocabulary";

/**
 * Confirmation of one action over many selected records, where some of
 * them cannot take part.
 *
 * A bulk action that silently skips records, or refuses the whole batch
 * because of one, leaves the operator guessing. This dialog says up front
 * what will change and what will be left out and why, and — in its result
 * phase — what actually happened.
 *
 * Built on `IngotModal`, so the accessibility bar comes with the shell.
 * The kit has no translations: every label arrives translated, and the
 * count-bearing ones are functions so the caller can pick the plural form.
 */

/** A record the action will change. */
export interface IngotBulkItem {
  key: string;
  /** What the record is called ("2026-0012"). */
  label: ReactNode;
  /** What will happen to it ("Paid → In production"). */
  detail?: ReactNode;
}

/** A record the action leaves out, and why. */
export interface IngotBulkSkippedItem {
  key: string;
  label: ReactNode;
  /** Why it cannot take part — in words the operator can act on. */
  reason: ReactNode;
}

/** What happened, shown in place of the question once the action ran. */
export interface IngotBulkResult {
  /** One line: "3 done, 2 skipped". */
  summary: ReactNode;
  /** Records the action did not change, with their reasons. */
  skipped: readonly IngotBulkSkippedItem[];
  /** Translated label of the button that closes the dialog. */
  dismissLabel: string;
  /** Takes the whole action back. */
  undo?: { label: string; onUndo: () => void };
}

/** Rows shown before a list collapses behind "and N more". */
const PREVIEW = 5;

function BulkList({
  items,
  moreLabel,
  testId,
}: {
  items: readonly { key: string; label: ReactNode; note?: ReactNode }[];
  moreLabel: (count: number) => string;
  testId?: string;
}): JSX.Element {
  const [expanded, setExpanded] = useState(false);
  const shown = expanded ? items : items.slice(0, PREVIEW);
  const hidden = items.length - shown.length;
  return (
    <>
      <ul className="m-0 list-none divide-y divide-border p-0" data-testid={testId}>
        {shown.map((item) => (
          <li key={item.key} className="py-1.5 text-sm">
            <span className="text-ink">{item.label}</span>
            {item.note !== undefined && (
              <span className="block text-xs text-ink-3">{item.note}</span>
            )}
          </li>
        ))}
      </ul>
      {hidden > 0 && (
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setExpanded(true)}
          data-testid={testId ? `${testId}-more` : undefined}
        >
          {moreLabel(hidden)}
        </Button>
      )}
    </>
  );
}

export function IngotBulkConfirm({
  title,
  description,
  applicable,
  skipped,
  applicableLabel,
  skippedLabel,
  moreLabel,
  emptyReason,
  confirmLabel,
  cancelLabel,
  closeLabel,
  onConfirm,
  onClose,
  tone = "neutral",
  busy: busyProp = false,
  result,
  testId,
}: {
  /** Short title ("Move to production?"). `aria-labelledby` points at it. */
  title: string;
  /** What the action does, before the lists. */
  description?: ReactNode;
  /** Records the action will change. Empty → the confirm button is disabled. */
  applicable: readonly IngotBulkItem[];
  /** Records it will leave out. Empty → the section is not drawn. */
  skipped: readonly IngotBulkSkippedItem[];
  /** Heading of the applicable list: `(3) => "3 will change"`. */
  applicableLabel: (count: number) => ReactNode;
  /** Heading of the skipped list: `(2) => "2 will be skipped"`. */
  skippedLabel: (count: number) => ReactNode;
  /** The button that unfolds a long list: `(7) => "and 7 more"`. */
  moreLabel: (count: number) => string;
  /** Why nothing can be confirmed, shown when `applicable` is empty. */
  emptyReason: ReactNode;
  confirmLabel: string;
  cancelLabel: string;
  /** Translated `aria-label` of the cross in the header. */
  closeLabel: string;
  /**
   * Runs the action. While a returned promise is pending the dialog is
   * busy: nothing closes it and both buttons are inert. A rejected promise
   * only ends the busy state — reporting the error is the caller's.
   */
  onConfirm: () => void | Promise<void>;
  /** Cancel · ESC · cross · backdrop · the result's dismiss button. */
  onClose: () => void;
  /** `danger` for an action that destroys or cannot be taken back. */
  tone?: Extract<IngotTone, "neutral" | "danger">;
  /** Busy from outside — for a caller that tracks the request itself. */
  busy?: boolean;
  /** Once set, the dialog shows what happened instead of the question. */
  result?: IngotBulkResult;
  /**
   * `data-testid` of the overlay; parts get `-applicable`, `-skipped`,
   * `-empty`, `-confirm`, `-cancel`, `-result`, `-undo`, `-dismiss`.
   */
  testId?: string;
}): JSX.Element {
  const [running, setRunning] = useState(false);
  const busy = busyProp || running;
  const emptyId = useId();
  const nothing = applicable.length === 0;
  const part = (name: string) => (testId ? `${testId}-${name}` : undefined);

  const confirm = useCallback(async () => {
    const pending = onConfirm();
    if (!(pending instanceof Promise)) return;
    setRunning(true);
    try {
      await pending;
    } catch {
      // The caller reports its own error; the dialog only stops waiting.
    } finally {
      setRunning(false);
    }
  }, [onConfirm]);

  // The confirm button that held focus is gone once the result shows, so
  // focus moves to the result's way out instead of falling to the page.
  const dismissRef = useRef<HTMLButtonElement>(null);
  const hasResult = result !== undefined;
  useEffect(() => {
    if (hasResult) dismissRef.current?.focus();
  }, [hasResult]);

  // One shell for both phases: swapping dialogs would drop focus, re-run
  // the scroll lock and lift the result onto a new layer.
  const resultFooter = result !== undefined && (
    <div className="flex w-full justify-end gap-2">
      {result.undo !== undefined && (
        <Button
          variant="secondary"
          size="sm"
          onClick={result.undo.onUndo}
          data-testid={part("undo")}
        >
          {result.undo.label}
        </Button>
      )}
      <Button
        ref={dismissRef}
        variant="primary"
        size="sm"
        onClick={onClose}
        data-testid={part("dismiss")}
      >
        {result.dismissLabel}
      </Button>
    </div>
  );
  const resultBody = result !== undefined && (
    <div className="space-y-3" data-testid={part("result")}>
      <IngotCallout tone={result.skipped.length === 0 ? "ok" : "warn"}>
        {result.summary}
      </IngotCallout>
      {result.skipped.length > 0 && (
        <IngotDisclosure title={skippedLabel(result.skipped.length)}>
          <BulkList
            items={result.skipped.map((item) => ({
              key: item.key,
              label: item.label,
              note: item.reason,
            }))}
            moreLabel={moreLabel}
            testId={part("result-skipped")}
          />
        </IngotDisclosure>
      )}
    </div>
  );

  return (
    <IngotModal
      title={title}
      onClose={onClose}
      closeLabel={closeLabel}
      width={520}
      busy={result === undefined && busy}
      testId={testId}
      footer={
        resultFooter || (
          <div className="flex w-full justify-end gap-2">
            <Button
              variant="secondary"
              size="sm"
              onClick={onClose}
              disabled={busy}
              data-testid={part("cancel")}
            >
              {cancelLabel}
            </Button>
            <Button
              variant={tone === "danger" ? "danger" : "primary"}
              size="sm"
              onClick={() => void confirm()}
              disabled={busy || nothing}
              loading={busy}
              aria-describedby={nothing ? emptyId : undefined}
              data-testid={part("confirm")}
            >
              {confirmLabel}
            </Button>
          </div>
        )
      }
    >
      {resultBody || (
        <div className="space-y-4">
          {description !== undefined && (
            <div className="text-sm text-ink-2">{description}</div>
          )}
          {nothing ? (
            <div id={emptyId} data-testid={part("empty")}>
              <IngotCallout tone="warn">{emptyReason}</IngotCallout>
            </div>
          ) : (
            <section>
              <h3 className="m-0 mb-1 text-sm font-semibold text-ink">
                {applicableLabel(applicable.length)}
              </h3>
              <BulkList
                items={applicable.map((item) => ({
                  key: item.key,
                  label: item.label,
                  note: item.detail,
                }))}
                moreLabel={moreLabel}
                testId={part("applicable")}
              />
            </section>
          )}
          {skipped.length > 0 && (
            <section>
              <h3 className="m-0 mb-1 text-sm font-semibold text-ink">
                {skippedLabel(skipped.length)}
              </h3>
              <BulkList
                items={skipped.map((item) => ({
                  key: item.key,
                  label: item.label,
                  note: item.reason,
                }))}
                moreLabel={moreLabel}
                testId={part("skipped")}
              />
            </section>
          )}
        </div>
      )}
    </IngotModal>
  );
}
