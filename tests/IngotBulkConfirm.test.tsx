/**
 * Bulk confirmation: what will change, what is skipped and why, the busy
 * state while the action runs, and the result in the same shell.
 */
import { act, fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import {
  IngotBulkConfirm,
  type IngotBulkItem,
  type IngotBulkResult,
  type IngotBulkSkippedItem,
} from "@/ingot";

const APPLICABLE: IngotBulkItem[] = [
  { key: "a", label: "2026-0012", detail: "Zaplaceno → Ve výrobě" },
  { key: "b", label: "2026-0015", detail: "Zaplaceno → Ve výrobě" },
];
const SKIPPED: IngotBulkSkippedItem[] = [
  { key: "c", label: "2026-0013", reason: "Čeká na platbu" },
];

function renderBulk(
  props: Partial<React.ComponentProps<typeof IngotBulkConfirm>> = {},
) {
  const onClose = vi.fn();
  render(
    <IngotBulkConfirm
      title="Poslat do výroby?"
      applicable={APPLICABLE}
      skipped={SKIPPED}
      applicableLabel={(count) => `Změní se ${count}`}
      skippedLabel={(count) => `Vynechá se ${count}`}
      moreLabel={(count) => `a dalších ${count}`}
      emptyReason="Nic není zaplacené"
      confirmLabel="Poslat"
      cancelLabel="Zrušit"
      closeLabel="Zavřít"
      onConfirm={vi.fn()}
      onClose={onClose}
      testId="bulk"
      {...props}
    />,
  );
  return { onClose };
}

describe("IngotBulkConfirm — the question", () => {
  it("shows the counts, the changes and the reasons", () => {
    renderBulk();
    expect(
      screen.getByRole("dialog", { name: "Poslat do výroby?" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Změní se 2")).toBeInTheDocument();
    expect(screen.getByText("Vynechá se 1")).toBeInTheDocument();
    expect(screen.getByTestId("bulk-applicable")).toHaveTextContent("2026-0012");
    expect(screen.getByTestId("bulk-applicable")).toHaveTextContent(
      "Zaplaceno → Ve výrobě",
    );
    expect(screen.getByTestId("bulk-skipped")).toHaveTextContent("2026-0013");
    expect(screen.getByTestId("bulk-skipped")).toHaveTextContent("Čeká na platbu");
    expect(screen.getByTestId("bulk-confirm")).toBeEnabled();
  });

  it("draws no skipped section when nothing is skipped", () => {
    renderBulk({ skipped: [] });
    expect(screen.queryByTestId("bulk-skipped")).toBeNull();
  });

  it("disables the confirmation and says why when nothing applies", () => {
    const onConfirm = vi.fn();
    renderBulk({ applicable: [], onConfirm });
    const confirm = screen.getByTestId("bulk-confirm");
    expect(confirm).toBeDisabled();
    const reason = screen.getByTestId("bulk-empty");
    expect(reason).toHaveTextContent("Nic není zaplacené");
    expect(confirm).toHaveAttribute("aria-describedby", reason.id);
    fireEvent.click(confirm);
    expect(onConfirm).not.toHaveBeenCalled();
  });

  it("collapses a long list behind the more button", () => {
    const many = Array.from({ length: 8 }, (_, index) => ({
      key: String(index),
      label: `Z-${index}`,
    }));
    renderBulk({ applicable: many });
    const list = screen.getByTestId("bulk-applicable");
    expect(list.querySelectorAll("li")).toHaveLength(5);
    fireEvent.click(screen.getByTestId("bulk-applicable-more"));
    expect(list.querySelectorAll("li")).toHaveLength(8);
    expect(screen.queryByTestId("bulk-applicable-more")).toBeNull();
  });

  it("the more button carries the hidden count", () => {
    const many = Array.from({ length: 7 }, (_, index) => ({
      key: String(index),
      label: `Z-${index}`,
    }));
    renderBulk({ applicable: many });
    expect(screen.getByTestId("bulk-applicable-more")).toHaveTextContent("a dalších 2");
  });

  it("is busy while the onConfirm promise is pending", async () => {
    let resolve: () => void = () => {};
    const onConfirm = vi.fn(
      () =>
        new Promise<void>((done) => {
          resolve = done;
        }),
    );
    const { onClose } = renderBulk({ onConfirm });
    fireEvent.click(screen.getByTestId("bulk-confirm"));
    expect(onConfirm).toHaveBeenCalledTimes(1);
    expect(screen.getByTestId("bulk-confirm")).toBeDisabled();
    expect(screen.getByTestId("bulk-cancel")).toBeDisabled();
    fireEvent.keyDown(screen.getByRole("dialog"), { key: "Escape" });
    expect(onClose).not.toHaveBeenCalled();

    await act(async () => {
      resolve();
    });
    expect(screen.getByTestId("bulk-confirm")).toBeEnabled();
    fireEvent.keyDown(screen.getByRole("dialog"), { key: "Escape" });
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("a rejected promise ends the busy state", async () => {
    const onConfirm = vi.fn(() => Promise.reject(new Error("boom")));
    renderBulk({ onConfirm });
    await act(async () => {
      fireEvent.click(screen.getByTestId("bulk-confirm"));
    });
    expect(screen.getByTestId("bulk-confirm")).toBeEnabled();
  });
});

describe("IngotBulkConfirm — the result", () => {
  const RESULT: IngotBulkResult = {
    summary: "2 hotové, 1 vynechaná",
    skipped: SKIPPED,
    dismissLabel: "Hotovo",
  };

  it("shows done and skipped with the reasons in place of the question", () => {
    renderBulk({ result: RESULT });
    const result = screen.getByTestId("bulk-result");
    expect(result).toHaveTextContent("2 hotové, 1 vynechaná");
    expect(screen.getByRole("alert")).toHaveTextContent("2 hotové, 1 vynechaná");
    expect(screen.getByText("Vynechá se 1")).toBeInTheDocument();
    expect(screen.getByTestId("bulk-result-skipped")).toHaveTextContent(
      "Čeká na platbu",
    );
    expect(screen.queryByTestId("bulk-confirm")).toBeNull();
    expect(screen.queryByTestId("bulk-applicable")).toBeNull();
  });

  it("a clean result is not an alert and has no reasons", () => {
    renderBulk({ result: { ...RESULT, summary: "2 hotové", skipped: [] } });
    expect(screen.queryByRole("alert")).toBeNull();
    expect(screen.queryByTestId("bulk-result-skipped")).toBeNull();
  });

  it("dismiss closes and undo calls back", () => {
    const onUndo = vi.fn();
    const { onClose } = renderBulk({
      result: { ...RESULT, undo: { label: "Vrátit", onUndo } },
    });
    fireEvent.click(screen.getByTestId("bulk-undo"));
    expect(onUndo).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByTestId("bulk-dismiss"));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("keeps the same dialog when the result arrives", () => {
    const props = {
      title: "Poslat do výroby?",
      applicable: APPLICABLE,
      skipped: SKIPPED,
      applicableLabel: (count: number) => `Změní se ${count}`,
      skippedLabel: (count: number) => `Vynechá se ${count}`,
      moreLabel: (count: number) => `a dalších ${count}`,
      emptyReason: "Nic",
      confirmLabel: "Poslat",
      cancelLabel: "Zrušit",
      closeLabel: "Zavřít",
      onConfirm: vi.fn(),
      onClose: vi.fn(),
      testId: "bulk",
    };
    const { rerender } = render(<IngotBulkConfirm {...props} />);
    const dialog = screen.getByRole("dialog");
    rerender(<IngotBulkConfirm {...props} result={RESULT} />);
    expect(screen.getByRole("dialog")).toBe(dialog);
    expect(screen.getByTestId("bulk-dismiss")).toHaveFocus();
  });
});
