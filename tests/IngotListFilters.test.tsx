/**
 * Filter primitives of a list screen: the chip count, the active-filter
 * row and the two range controls.
 *
 * What is measured is the half a screenshot cannot show: a count that is
 * part of the chip's name, a row that does not exist when nothing filters,
 * a range emitted as numbers rather than as the inputs' text, and a preset
 * that knows it is the active one.
 */

import { createRef, useState } from "react";

import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import {
  IngotActiveFilters,
  IngotChip,
  IngotDateRangeFilter,
  IngotRangeFilter,
  type IngotNumberRange,
} from "@/ingot";

describe("IngotChip count", () => {
  it("is part of the accessible name, after the label", () => {
    render(
      <IngotChip pressed={false} onToggle={() => undefined} count={3} testId="chip">
        Awaiting balance
      </IngotChip>,
    );
    expect(screen.getByRole("button", { name: "Awaiting balance 3" })).toHaveAttribute(
      "aria-pressed",
      "false",
    );
    expect(screen.getByTestId("chip-count")).toHaveTextContent("3");
  });

  it("renders a zero count, and no count element without the prop", () => {
    const { rerender } = render(
      <IngotChip pressed onToggle={() => undefined} count={0} testId="chip">
        Paid
      </IngotChip>,
    );
    expect(screen.getByRole("button", { name: "Paid 0" })).toBeInTheDocument();

    rerender(
      <IngotChip pressed onToggle={() => undefined} testId="chip">
        Paid
      </IngotChip>,
    );
    expect(screen.getByRole("button", { name: "Paid" })).toBeInTheDocument();
    expect(screen.queryByTestId("chip-count")).toBeNull();
  });
});

describe("IngotActiveFilters", () => {
  const base = {
    label: "Active filters",
    clearAllLabel: "Clear all",
    removeLabel: (item: { label: unknown }) => `Remove: ${String(item.label)}`,
  };

  it("renders nothing when no filter is active", () => {
    const { container } = render(
      <IngotActiveFilters
        {...base}
        items={[]}
        onClearAll={() => undefined}
        trailing={<span>Save as view</span>}
        testId="active"
      />,
    );
    expect(container).toBeEmptyDOMElement();
    expect(screen.queryByText("Clear all")).toBeNull();
  });

  it("removes one filter through its named cross and clears all", async () => {
    const user = userEvent.setup();
    const removePaid = vi.fn();
    const removePrice = vi.fn();
    const onClearAll = vi.fn();
    render(
      <IngotActiveFilters
        {...base}
        items={[
          { key: "paid", label: "Status: Paid", onRemove: removePaid },
          { key: "price", label: "Price: 100 – 200", onRemove: removePrice },
        ]}
        onClearAll={onClearAll}
        trailing={<span>Save as view</span>}
        testId="active"
      />,
    );

    expect(screen.getByRole("group", { name: "Active filters" })).toBeInTheDocument();
    expect(screen.getByText("Save as view")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Remove: Status: Paid" }));
    expect(removePaid).toHaveBeenCalledOnce();
    expect(removePrice).not.toHaveBeenCalled();

    await user.click(screen.getByRole("button", { name: "Clear all" }));
    expect(onClearAll).toHaveBeenCalledOnce();
  });
});

describe("IngotRangeFilter", () => {
  function Harness({ onChange }: { onChange: (next: IngotNumberRange) => void }) {
    const [value, setValue] = useState<IngotNumberRange>({});
    return (
      <IngotRangeFilter
        value={value}
        onChange={(next) => {
          setValue(next);
          onChange(next);
        }}
        fromLabel="Price from"
        toLabel="Price to"
        invalidHint="The lower bound is above the upper one."
        unit="CZK"
        testId="price"
      />
    );
  }

  it("emits numbers, and an emptied input as an open bound", () => {
    const onChange = vi.fn();
    render(<Harness onChange={onChange} />);

    fireEvent.change(screen.getByRole("spinbutton", { name: "Price from" }), {
      target: { value: "1500" },
    });
    expect(onChange).toHaveBeenLastCalledWith({ from: 1500 });

    fireEvent.change(screen.getByRole("spinbutton", { name: "Price to" }), {
      target: { value: "2500.5" },
    });
    expect(onChange).toHaveBeenLastCalledWith({ from: 1500, to: 2500.5 });

    fireEvent.change(screen.getByRole("spinbutton", { name: "Price from" }), {
      target: { value: "" },
    });
    expect(onChange).toHaveBeenLastCalledWith({ from: undefined, to: 2500.5 });
  });

  it("shows the hint and marks both inputs invalid when the range is inverted", () => {
    const { rerender } = render(
      <IngotRangeFilter
        value={{ from: 10, to: 20 }}
        onChange={() => undefined}
        fromLabel="Price from"
        toLabel="Price to"
        invalidHint="The lower bound is above the upper one."
        testId="price"
      />,
    );
    expect(screen.queryByTestId("price-hint")).toBeNull();

    rerender(
      <IngotRangeFilter
        value={{ from: 30, to: 20 }}
        onChange={() => undefined}
        fromLabel="Price from"
        toLabel="Price to"
        invalidHint="The lower bound is above the upper one."
        testId="price"
      />,
    );
    const from = screen.getByRole("spinbutton", { name: "Price from" });
    const to = screen.getByRole("spinbutton", { name: "Price to" });
    expect(from).toHaveAttribute("aria-invalid", "true");
    expect(to).toHaveAttribute("aria-invalid", "true");
    expect(from).toHaveAccessibleDescription("The lower bound is above the upper one.");
    expect(to).toHaveAccessibleDescription("The lower bound is above the upper one.");
  });

  it("forwards its ref to the lower input", () => {
    const ref = createRef<HTMLInputElement>();
    render(
      <IngotRangeFilter
        ref={ref}
        value={{}}
        onChange={() => undefined}
        fromLabel="Price from"
        toLabel="Price to"
        invalidHint="Inverted"
      />,
    );
    expect(ref.current).toBe(screen.getByRole("spinbutton", { name: "Price from" }));
  });
});

describe("IngotDateRangeFilter", () => {
  const presets = [
    {
      key: "week",
      label: "Last 7 days",
      range: () => ({ from: "2026-12-11", to: "2026-12-17" }),
    },
    {
      key: "month",
      label: "This month",
      range: () => ({ from: "2026-12-01", to: "2026-12-31" }),
    },
  ];

  it("a preset click emits its range", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <IngotDateRangeFilter
        value={{}}
        onChange={onChange}
        fromLabel="Created from"
        toLabel="Created to"
        presets={presets}
        presetsLabel="Quick ranges"
      />,
    );

    expect(screen.getByRole("group", { name: "Quick ranges" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "This month" }));
    expect(onChange).toHaveBeenCalledWith({ from: "2026-12-01", to: "2026-12-31" });
  });

  it("marks the preset whose range equals the value, and clears it on a second press", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <IngotDateRangeFilter
        value={{ from: "2026-12-11", to: "2026-12-17" }}
        onChange={onChange}
        fromLabel="Created from"
        toLabel="Created to"
        presets={presets}
        presetsLabel="Quick ranges"
      />,
    );

    const week = screen.getByRole("button", { name: "Last 7 days" });
    expect(week).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("button", { name: "This month" })).toHaveAttribute(
      "aria-pressed",
      "false",
    );

    await user.click(week);
    expect(onChange).toHaveBeenCalledWith({});
  });

  it("emits ISO dates from the inputs, and each bound limits the other", () => {
    const onChange = vi.fn();
    render(
      <IngotDateRangeFilter
        value={{ from: "2026-12-01" }}
        onChange={onChange}
        fromLabel="Created from"
        toLabel="Created to"
        testId="created"
      />,
    );
    const to = screen.getByTestId("created-to");
    expect(to).toHaveAttribute("min", "2026-12-01");
    expect(to).toHaveAccessibleName("Created to");

    fireEvent.change(to, { target: { value: "2026-12-24" } });
    expect(onChange).toHaveBeenLastCalledWith({ from: "2026-12-01", to: "2026-12-24" });
    expect(screen.queryByRole("group")).toBeNull();
  });
});
