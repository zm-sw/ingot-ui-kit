/**
 * The sortable list — measured where a wrong version still looks right.
 *
 * - **Focus follows the moved row.** A row that moves while focus stays on
 *   the grip of the row that took its place makes a second key press move
 *   the wrong row, and nothing on screen says so.
 * - **Every move is announced.** A screen reader user who moves a row and
 *   hears nothing cannot tell whether anything happened.
 * - **Dragging drops where the pointer is.** Measured with row geometry
 *   faked, because jsdom lays nothing out.
 */
import { useState } from "react";
import { act, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeAll, describe, expect, it, vi } from "vitest";

import { IngotProvider, IngotSortableList, type IngotSortableListItem } from "@/ingot";

const CARRIERS: IngotSortableListItem[] = [
  { value: "ppl", label: "PPL" },
  { value: "dpd", label: "DPD" },
  { value: "packeta", label: "Packeta" },
];

function Harness({ initial = CARRIERS }: { initial?: IngotSortableListItem[] }) {
  const [items, setItems] = useState(initial);
  return (
    <IngotSortableList
      items={items}
      onChange={(values) =>
        setItems(values.map((value) => initial.find((item) => item.value === value)!))
      }
      label="Carrier order"
      moveLabel={(label, position) => `Move ${label} (position ${position})`}
      removeLabel={(label) => `Remove ${label}`}
      testId="carriers"
    />
  );
}

// jsdom has no PointerEvent, so `fireEvent.pointerDown` would build a bare
// Event without `button` or `clientY`. A MouseEvent carries both.
beforeAll(() => {
  if (typeof window.PointerEvent === "undefined") {
    class PointerEventShim extends MouseEvent {
      pointerId: number;
      constructor(type: string, init: PointerEventInit = {}) {
        super(type, init);
        this.pointerId = init.pointerId ?? 0;
      }
    }
    window.PointerEvent = PointerEventShim as unknown as typeof PointerEvent;
  }
});

function order(): string[] {
  return screen
    .getAllByRole("listitem")
    .map((row) => row.textContent?.replace(/^\d+\./, "") ?? "");
}

describe("IngotSortableList", () => {
  it("draws a named ordered list with the position of every row", () => {
    render(<Harness />);
    const list = screen.getByRole("list", { name: "Carrier order" });
    expect(list.tagName).toBe("OL");
    expect(screen.getAllByRole("listitem").map((row) => row.textContent)).toEqual([
      "1.PPL",
      "2.DPD",
      "3.Packeta",
    ]);
    expect(
      screen.getByRole("button", { name: "Move DPD (position 2)" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Remove Packeta" })).toBeInTheDocument();
  });

  it("renders nothing for an empty list", () => {
    const { container } = render(
      <IngotSortableList
        items={[]}
        onChange={() => {}}
        label="Carrier order"
        moveLabel={() => ""}
        removeLabel={() => ""}
      />,
    );
    expect(container).toBeEmptyDOMElement();
  });

  it("moves a row with the arrow keys and keeps focus on the moved row", async () => {
    const user = userEvent.setup();
    render(<Harness />);
    screen.getByRole("button", { name: "Move PPL (position 1)" }).focus();

    await user.keyboard("{ArrowDown}");
    expect(order()).toEqual(["DPD", "PPL", "Packeta"]);
    expect(document.activeElement).toBe(
      screen.getByRole("button", { name: "Move PPL (position 2)" }),
    );

    // The same key again moves the SAME row on.
    await user.keyboard("{ArrowDown}");
    expect(order()).toEqual(["DPD", "Packeta", "PPL"]);
    expect(document.activeElement).toBe(
      screen.getByRole("button", { name: "Move PPL (position 3)" }),
    );

    // Past the end nothing moves.
    await user.keyboard("{ArrowDown}");
    expect(order()).toEqual(["DPD", "Packeta", "PPL"]);

    await user.keyboard("{ArrowUp}");
    expect(order()).toEqual(["DPD", "PPL", "Packeta"]);
  });

  it("announces a move in the provider's language", async () => {
    const user = userEvent.setup();
    const { container } = render(
      <IngotProvider lang="cs">
        <Harness />
      </IngotProvider>,
    );
    screen.getByRole("button", { name: "Move DPD (position 2)" }).focus();
    await user.keyboard("{ArrowUp}");
    const live = container.querySelector("[aria-live='polite']");
    expect(live?.textContent).toMatch(/^DPD .* 1\.$/);
    expect(live?.textContent).not.toBe("DPD moved to position 1.");
  });

  it("announces in English without a provider", async () => {
    const user = userEvent.setup();
    const { container } = render(<Harness />);
    screen.getByRole("button", { name: "Move DPD (position 2)" }).focus();
    await user.keyboard("{ArrowUp}");
    expect(container.querySelector("[aria-live='polite']")?.textContent).toBe(
      "DPD moved to position 1.",
    );
  });

  it("removes a row and moves focus to the neighbour's cross", async () => {
    const user = userEvent.setup();
    render(<Harness />);
    await user.click(screen.getByRole("button", { name: "Remove DPD" }));
    expect(order()).toEqual(["PPL", "Packeta"]);
    expect(document.activeElement).toBe(
      screen.getByRole("button", { name: "Remove Packeta" }),
    );
  });

  it("hands back the whole new order on a removal", async () => {
    const onChange = vi.fn();
    render(
      <IngotSortableList
        items={CARRIERS}
        onChange={onChange}
        label="Carrier order"
        moveLabel={(label) => `Move ${label}`}
        removeLabel={(label) => `Remove ${label}`}
      />,
    );
    await userEvent.click(screen.getByRole("button", { name: "Remove PPL" }));
    expect(onChange).toHaveBeenCalledWith(["dpd", "packeta"]);
  });

  it("moves a dragged row to the row it is dropped on", () => {
    render(<Harness />);
    // jsdom lays nothing out: give each row a 30px band.
    screen.getAllByRole("listitem").forEach((row, index) => {
      row.getBoundingClientRect = () =>
        ({ top: index * 30, bottom: (index + 1) * 30, height: 30 }) as DOMRect;
    });
    const grip = screen.getByRole("button", { name: "Move PPL (position 1)" });
    act(() => {
      fireEvent.pointerDown(grip, { button: 0, pointerId: 1, clientY: 10 });
    });
    act(() => {
      fireEvent.pointerMove(grip, { pointerId: 1, clientY: 75 });
    });
    act(() => {
      fireEvent.pointerUp(grip, { pointerId: 1, clientY: 75 });
    });
    expect(order()).toEqual(["DPD", "Packeta", "PPL"]);
  });

  it("neither moves nor removes when disabled", () => {
    render(
      <IngotSortableList
        items={CARRIERS}
        onChange={() => {}}
        label="Carrier order"
        moveLabel={(label) => `Move ${label}`}
        removeLabel={(label) => `Remove ${label}`}
        disabled
      />,
    );
    expect(screen.getByRole("button", { name: "Move PPL" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Remove PPL" })).toBeDisabled();
  });

  it("forwards ref to the list element", () => {
    const ref = { current: null as HTMLOListElement | null };
    render(
      <IngotSortableList
        ref={ref}
        items={CARRIERS}
        onChange={() => {}}
        label="Carrier order"
        moveLabel={(label) => `Move ${label}`}
        removeLabel={(label) => `Remove ${label}`}
      />,
    );
    expect(ref.current?.tagName).toBe("OL");
  });
});
