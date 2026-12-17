/**
 * IngotTable v4 — multi-column sort, pinned columns, select all matching,
 * and the column picker built on the sortable list.
 */

import { fireEvent, render, screen, within } from "@testing-library/react";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";

import {
  IngotTable,
  type IngotColumn,
  type IngotSort,
  type IngotTableLayout,
  type IngotTableSelectAllMatching,
} from "@/ingot";

interface Row {
  id: string;
  name: string;
  state: string;
  count: number;
}

const ROWS: Row[] = [
  { id: "a", name: "Alpha", state: "open", count: 2 },
  { id: "b", name: "Beta", state: "closed", count: 40 },
];

const COLUMNS: IngotColumn<Row>[] = [
  {
    key: "name",
    header: "Name",
    cell: (row) => row.name,
    sortable: true,
    hideable: false,
  },
  { key: "state", header: "State", cell: (row) => row.state, sortable: true },
  { key: "count", header: "Count", cell: (row) => row.count, sortable: true },
];

function headers(): string[] {
  return screen
    .getAllByRole("columnheader")
    .map((th) => th.getAttribute("data-testid") ?? "")
    .filter((id) => id.startsWith("t-head-"))
    .map((id) => id.slice("t-head-".length));
}

function sortButton(name: string): HTMLElement {
  return screen.getByRole("button", { name: new RegExp(`^${name}`) });
}

describe("multi-column sort", () => {
  it("a plain click sorts by that column alone and Shift+click appends it", () => {
    const onSortsChange = vi.fn();
    const sorts: IngotSort[] = [{ key: "name", dir: "asc" }];
    render(
      <IngotTable<Row>
        columns={COLUMNS}
        rows={ROWS}
        rowKey={(row) => row.id}
        sorts={sorts}
        onSortsChange={onSortsChange}
      />,
    );

    fireEvent.click(sortButton("State"), { shiftKey: true });
    expect(onSortsChange).toHaveBeenLastCalledWith([
      { key: "name", dir: "asc" },
      { key: "state", dir: "asc" },
    ]);

    fireEvent.click(sortButton("State"));
    expect(onSortsChange).toHaveBeenLastCalledWith([{ key: "state", dir: "asc" }]);

    fireEvent.click(sortButton("Name"));
    expect(onSortsChange).toHaveBeenLastCalledWith([{ key: "name", dir: "desc" }]);
  });

  it("Shift+click flips a secondary key, then drops it", () => {
    const onSortsChange = vi.fn();
    const { rerender } = render(
      <IngotTable<Row>
        columns={COLUMNS}
        rows={ROWS}
        rowKey={(row) => row.id}
        sorts={[
          { key: "name", dir: "asc" },
          { key: "state", dir: "asc" },
        ]}
        onSortsChange={onSortsChange}
      />,
    );
    fireEvent.click(sortButton("State"), { shiftKey: true });
    expect(onSortsChange).toHaveBeenLastCalledWith([
      { key: "name", dir: "asc" },
      { key: "state", dir: "desc" },
    ]);

    rerender(
      <IngotTable<Row>
        columns={COLUMNS}
        rows={ROWS}
        rowKey={(row) => row.id}
        sorts={[
          { key: "name", dir: "asc" },
          { key: "state", dir: "desc" },
        ]}
        onSortsChange={onSortsChange}
      />,
    );
    fireEvent.click(sortButton("State"), { shiftKey: true });
    expect(onSortsChange).toHaveBeenLastCalledWith([{ key: "name", dir: "asc" }]);
  });

  it("puts aria-sort on the primary column only and numbers the keys", () => {
    render(
      <IngotTable<Row>
        columns={COLUMNS}
        rows={ROWS}
        rowKey={(row) => row.id}
        sorts={[
          { key: "count", dir: "desc" },
          { key: "name", dir: "asc" },
        ]}
        onSortsChange={() => {}}
      />,
    );

    expect(screen.getByRole("columnheader", { name: /Count/ })).toHaveAttribute(
      "aria-sort",
      "descending",
    );
    expect(screen.getByRole("columnheader", { name: /Name/ })).not.toHaveAttribute(
      "aria-sort",
    );
    expect(sortButton("Count").textContent).toBe("Count↓1");
    expect(sortButton("Name").textContent).toBe("Name↑2");
  });

  it("Shift+click without onSortsChange still sorts by one column", () => {
    const onSortChange = vi.fn();
    render(
      <IngotTable<Row>
        columns={COLUMNS}
        rows={ROWS}
        rowKey={(row) => row.id}
        sort={{ key: "name", dir: "asc" }}
        onSortChange={onSortChange}
      />,
    );
    fireEvent.click(sortButton("State"), { shiftKey: true });
    expect(onSortChange).toHaveBeenCalledWith({ key: "state", dir: "asc" });
    expect(sortButton("Name").textContent).toBe("Name↑");
  });

  it("the column menu adds the column as the next sort key", () => {
    const onSortsChange = vi.fn();
    render(
      <IngotTable<Row>
        columns={COLUMNS}
        rows={ROWS}
        rowKey={(row) => row.id}
        sorts={[{ key: "name", dir: "asc" }]}
        onSortsChange={onSortsChange}
        onLayoutChange={() => {}}
        testId="t"
      />,
    );
    fireEvent.click(screen.getByTestId("t-col-count"));
    fireEvent.click(
      within(screen.getByTestId("t-col-count-menu")).getByRole("menuitem", {
        name: "Add as next sort",
      }),
    );
    expect(onSortsChange).toHaveBeenCalledWith([
      { key: "name", dir: "asc" },
      { key: "count", dir: "asc" },
    ]);
  });
});

function Harness({
  initial = {},
  onChange,
}: {
  initial?: IngotTableLayout;
  onChange?: (layout: IngotTableLayout) => void;
}) {
  const [layout, setLayout] = useState<IngotTableLayout>(initial);
  return (
    <IngotTable<Row>
      columns={COLUMNS}
      rows={ROWS}
      rowKey={(row) => row.id}
      layout={layout}
      onLayoutChange={(next) => {
        setLayout(next);
        onChange?.(next);
      }}
      testId="t"
    />
  );
}

describe("pinned columns", () => {
  it("draws pinned columns first and sticks them to the left edge", () => {
    render(<Harness initial={{ pinned: ["count"] }} />);

    expect(headers()).toEqual(["count", "name", "state"]);
    const head = screen.getByTestId("t-head-count");
    expect(head.style.position).toBe("sticky");
    expect(head.style.left).toBe("var(--ingot-pin-0, 0px)");
    expect(screen.getByTestId("t-head-name").style.position).toBe("");
    const cell = screen.getByText("40").closest("td");
    expect(cell?.style.position).toBe("sticky");
  });

  it("ignores pinned columns without the arranging UI", () => {
    render(
      <IngotTable<Row>
        columns={COLUMNS}
        rows={ROWS}
        rowKey={(row) => row.id}
        layout={{ pinned: ["count"] }}
        testId="t"
      />,
    );
    expect(headers()).toEqual(["name", "state", "count"]);
    expect(screen.getByTestId("t-head-count").style.position).toBe("");
  });

  it("pins and unpins through the column menu", () => {
    const onChange = vi.fn();
    render(<Harness onChange={onChange} />);

    fireEvent.click(screen.getByTestId("t-col-state"));
    fireEvent.click(
      within(screen.getByTestId("t-col-state-menu")).getByRole("menuitem", {
        name: "Pin column",
      }),
    );
    expect(onChange).toHaveBeenLastCalledWith(
      expect.objectContaining({ pinned: ["state"] }),
    );
    expect(headers()).toEqual(["state", "name", "count"]);

    fireEvent.click(screen.getByTestId("t-col-state"));
    fireEvent.click(
      within(screen.getByTestId("t-col-state-menu")).getByRole("menuitem", {
        name: "Unpin column",
      }),
    );
    expect(onChange).toHaveBeenLastCalledWith(expect.objectContaining({ pinned: [] }));
  });

  it("pins from the column picker, whose pin carries aria-pressed", () => {
    render(<Harness initial={{ pinned: ["count"] }} />);
    fireEvent.click(screen.getByRole("button", { name: "Columns" }));
    const panel = screen.getByTestId("t-columns-panel");

    expect(within(panel).getByRole("button", { name: "Pin Count" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    fireEvent.click(within(panel).getByRole("button", { name: "Pin State" }));
    // Pinned columns keep their layout order among themselves.
    expect(headers()).toEqual(["count", "state", "name"]);
  });
});

describe("the column picker as a sortable list", () => {
  it("reorders columns with the row buttons", () => {
    const onChange = vi.fn();
    render(<Harness onChange={onChange} />);
    fireEvent.click(screen.getByRole("button", { name: "Columns" }));

    fireEvent.click(screen.getByRole("button", { name: "Move Name down" }));
    expect(headers()).toEqual(["state", "name", "count"]);
    expect(onChange).toHaveBeenLastCalledWith({ order: ["state", "name", "count"] });
  });

  it("reorders only the listed columns while searching", () => {
    render(<Harness />);
    fireEvent.click(screen.getByRole("button", { name: "Columns" }));
    const panel = screen.getByTestId("t-columns-panel");
    fireEvent.change(within(panel).getByRole("searchbox"), { target: { value: "n" } });

    // "Name" and "Count" match; "State" keeps its slot.
    fireEvent.click(within(panel).getByRole("button", { name: "Move Count up" }));
    expect(headers()).toEqual(["count", "state", "name"]);
  });

  it("locks the column that may not be hidden", () => {
    render(<Harness />);
    fireEvent.click(screen.getByRole("button", { name: "Columns" }));
    expect(screen.getByTestId("t-columns-toggle-name")).toBeDisabled();
    expect(screen.getByTestId("t-columns-toggle-state")).toBeEnabled();
  });
});

describe("select all matching", () => {
  function MatchingHarness({
    initial,
    offer,
  }: {
    initial: string[];
    offer: Omit<
      IngotTableSelectAllMatching,
      "selectLabel" | "selectedLabel" | "clearLabel"
    >;
  }) {
    const [keys, setKeys] = useState<ReadonlySet<string>>(new Set(initial));
    return (
      <IngotTable<Row>
        columns={COLUMNS}
        rows={ROWS}
        rowKey={(row) => row.id}
        selectedKeys={keys}
        onSelectedKeysChange={setKeys}
        selectAllLabel="Select all"
        selectRowLabel={(row) => `Select ${row.name}`}
        bulkbar={<span>{keys.size} selected</span>}
        selectAllMatching={{
          ...offer,
          selectLabel: (total) => `Select all ${total} matching`,
          selectedLabel: (total) => `All ${total} matching selected`,
          clearLabel: "Clear selection",
        }}
        testId="t"
      />
    );
  }

  const base = { total: 120, onSelect: () => {}, onClear: () => {} };

  it("appears only once every visible row is selected", () => {
    render(<MatchingHarness initial={["a"]} offer={{ ...base, selected: false }} />);
    expect(screen.getByText("1 selected")).toBeInTheDocument();
    expect(screen.queryByTestId("t-select-matching")).toBeNull();

    fireEvent.click(screen.getByRole("checkbox", { name: "Select Beta" }));
    expect(screen.getByTestId("t-select-matching")).toHaveTextContent(
      "Select all 120 matching",
    );
  });

  it("calls back and shows the selected state with a way to clear", () => {
    const onSelect = vi.fn();
    const onClear = vi.fn();
    const { rerender } = render(
      <MatchingHarness
        initial={["a", "b"]}
        offer={{ total: 120, onSelect, onClear, selected: false }}
      />,
    );
    fireEvent.click(screen.getByTestId("t-select-matching"));
    expect(onSelect).toHaveBeenCalled();

    rerender(
      <MatchingHarness
        initial={["a", "b"]}
        offer={{ total: 120, onSelect, onClear, selected: true }}
      />,
    );
    expect(screen.getByTestId("t-all-matching")).toHaveTextContent(
      "All 120 matching selected",
    );
    fireEvent.click(screen.getByRole("button", { name: "Clear selection" }));
    expect(onClear).toHaveBeenCalled();
  });

  it("is not offered when every match is already on screen", () => {
    render(
      <MatchingHarness
        initial={["a", "b"]}
        offer={{ ...base, total: 2, selected: false }}
      />,
    );
    expect(screen.queryByTestId("t-select-matching")).toBeNull();
  });
});
