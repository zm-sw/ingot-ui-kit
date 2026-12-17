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

describe("IngotSortableList optional slots", () => {
  it("moves a row with its up and down buttons and disables the edge ones", async () => {
    const user = userEvent.setup();
    render(<Harness />);

    expect(screen.getByRole("button", { name: "Move PPL up" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Move Packeta down" })).toBeDisabled();

    await user.click(screen.getByRole("button", { name: "Move PPL down" }));
    expect(order()).toEqual(["DPD", "PPL", "Packeta"]);
    expect(document.activeElement).toBe(
      screen.getByRole("button", { name: "Move PPL down" }),
    );

    await user.click(screen.getByRole("button", { name: "Move Packeta up" }));
    expect(order()).toEqual(["DPD", "Packeta", "PPL"]);
  });

  it("draws no cross without removeLabel", () => {
    render(
      <IngotSortableList
        items={CARRIERS}
        onChange={() => {}}
        label="Carrier order"
        moveLabel={(label) => `Move ${label}`}
      />,
    );
    expect(screen.queryByRole("button", { name: /^Remove/ })).toBeNull();
  });

  it("neither removes nor hides a locked row, and a locked order does not move", () => {
    const onToggleVisible = vi.fn();
    render(
      <IngotSortableList
        items={[
          { value: "ppl", label: "PPL", locked: true, lockedHint: "Always shown" },
          { value: "dpd", label: "DPD", lockedOrder: true },
          { value: "packeta", label: "Packeta" },
        ]}
        onChange={() => {}}
        label="Carrier order"
        moveLabel={(label) => `Move ${label}`}
        removeLabel={(label) => `Remove ${label}`}
        onToggleVisible={onToggleVisible}
        testId="c"
      />,
    );

    expect(screen.queryByRole("button", { name: "Remove PPL" })).toBeNull();
    expect(screen.getByRole("button", { name: "Remove DPD" })).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "Locked" })).toBeInTheDocument();
    expect(screen.getByTestId("c-toggle-ppl")).toBeDisabled();
    fireEvent.click(screen.getByTestId("c-toggle-ppl"));
    expect(onToggleVisible).not.toHaveBeenCalled();

    expect(screen.getByRole("button", { name: "Move DPD" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Move DPD up" })).toBeDisabled();
    // Packeta would push DPD down, so it cannot move past it.
    expect(screen.getByRole("button", { name: "Move Packeta up" })).toBeDisabled();
  });

  it("reports the visibility switch and mutes a hidden row without striking it", () => {
    const onToggleVisible = vi.fn();
    render(
      <IngotSortableList
        items={[
          { value: "ppl", label: "PPL" },
          { value: "dpd", label: "DPD", visible: false },
        ]}
        onChange={() => {}}
        label="Carrier order"
        moveLabel={(label) => `Move ${label}`}
        onToggleVisible={onToggleVisible}
      />,
    );

    const hiddenSwitch = screen.getByRole("switch", { name: "Show DPD" });
    expect(hiddenSwitch).toHaveAttribute("aria-checked", "false");
    const hiddenLabel = screen.getByText("DPD");
    expect(hiddenLabel).toHaveClass("text-ink-3");
    expect(hiddenLabel.className).not.toMatch(/line-through/);
    expect(screen.getByText("PPL")).toHaveClass("text-ink");

    fireEvent.click(hiddenSwitch);
    expect(onToggleVisible).toHaveBeenCalledWith("dpd", true);
  });

  it("carries aria-pressed on the pin and reports a selected row", () => {
    const onTogglePinned = vi.fn();
    const onSelect = vi.fn();
    render(
      <IngotSortableList
        items={[
          { value: "ppl", label: "PPL", pinned: true, selected: true, sub: "Next day" },
          { value: "dpd", label: "DPD", color: "#f00", trailing: <span>extra</span> },
        ]}
        onChange={() => {}}
        label="Carrier order"
        moveLabel={(label) => `Move ${label}`}
        onTogglePinned={onTogglePinned}
        onSelect={onSelect}
      />,
    );

    expect(screen.getByRole("button", { name: "Pin PPL" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    const dpdPin = screen.getByRole("button", { name: "Pin DPD" });
    expect(dpdPin).toHaveAttribute("aria-pressed", "false");
    fireEvent.click(dpdPin);
    expect(onTogglePinned).toHaveBeenCalledWith("dpd", true);

    expect(screen.getAllByRole("listitem")[0]).toHaveAttribute("aria-current", "true");
    expect(screen.getByText("Next day")).toBeInTheDocument();
    expect(screen.getByText("extra")).toBeInTheDocument();
    fireEvent.click(screen.getByText("DPD"));
    expect(onSelect).toHaveBeenCalledWith("dpd");
  });
});
