/**
 * The page furniture: heading, list, side menu, accent picker, segmented
 * switch (KAN-846).
 *
 * Five primitives nobody had written a test for, and all five are the kind
 * where the wrong version looks right. A heading that is a `<div>` reads
 * fine and leaves a screen reader without an outline. A list that is a
 * stack of `<div>`s loses "list, 4 items". A menu that marks the current
 * page with a colour and no `aria-current` says nothing about where you
 * are.
 *
 * What is measured is therefore the semantics, not the pixels: the element
 * a screen reader meets, the name it hears, and the state it is told.
 */
import { fireEvent, render, screen, within } from "@testing-library/react";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";

import {
  IngotAccentSwatches,
  IngotList,
  IngotPageHeader,
  IngotSegmented,
  IngotSideNav,
  type IngotNavItem,
} from "@/ingot";

describe("IngotPageHeader", () => {
  it("is the page's h1 and carries the actions next to it", () => {
    render(
      <IngotPageHeader
        title="Objednávky"
        description="Vše, co je rozpracované."
        actions={<button type="button">Nová objednávka</button>}
        testId="header"
      />,
    );

    const heading = screen.getByRole("heading", { level: 1, name: "Objednávky" });
    expect(heading).toBeInTheDocument();
    expect(screen.getByText("Vše, co je rozpracované.")).toBeInTheDocument();
    // The action belongs to the header, not to a floating bar somewhere:
    // that is the rule the layout guide states and nothing else enforces.
    expect(
      within(screen.getByTestId("header")).getByRole("button", {
        name: "Nová objednávka",
      }),
    ).toBeInTheDocument();
  });

  it("renders without a description or actions", () => {
    render(<IngotPageHeader title="Objednávky" />);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Objednávky");
  });
});

describe("IngotList", () => {
  it("is a real list, so a screen reader counts the items", () => {
    render(<IngotList items={["První", "Druhý", "Třetí"]} testId="list" />);

    const list = screen.getByRole("list");
    expect(within(list).getAllByRole("listitem")).toHaveLength(3);
  });

  it("an ordered list is <ol>, not a bullet list with numbers typed in", () => {
    render(<IngotList variant="ordered" items={["První", "Druhý"]} testId="steps" />);
    expect(screen.getByTestId("steps").tagName).toBe("OL");
  });

  it("takes nodes, not only strings", () => {
    render(<IngotList items={[<strong key="a">Tučně</strong>]} />);
    expect(screen.getByText("Tučně").tagName).toBe("STRONG");
  });
});

describe("IngotSideNav", () => {
  const ITEMS: IngotNavItem[] = [
    { label: "Úvod", href: "#/uvod" },
    { label: "Základy", href: "#/zaklady", current: true },
  ];

  it("is a named navigation and marks the current item with aria-current", () => {
    render(<IngotSideNav label="Obsah" items={ITEMS} testId="nav" />);

    const nav = screen.getByRole("navigation", { name: "Obsah" });
    expect(within(nav).getByRole("link", { name: /Základy/ })).toHaveAttribute(
      "aria-current",
      "page",
    );
    // Colour alone would leave a screen reader with two identical links.
    expect(within(nav).getByRole("link", { name: /Úvod/ })).not.toHaveAttribute(
      "aria-current",
    );
  });

  it("nests children under their parent in the DOM, not only visually", () => {
    render(
      <IngotSideNav
        label="Obsah"
        items={[
          {
            label: "Komponenty",
            href: "#/komponenty",
            children: [{ label: "Badge", href: "#/IngotBadge" }],
          },
        ]}
        testId="nav"
      />,
    );

    const parent = screen.getByRole("link", { name: /Komponenty/ }).closest("li");
    expect(
      within(parent as HTMLElement).getByRole("link", { name: "Badge" }),
    ).toBeInTheDocument();
  });
});

function Segmented({ initial = "light" }: { initial?: string }) {
  const [theme, setTheme] = useState(initial);
  return (
    <IngotSegmented
      options={[
        { value: "light", label: "Světlý" },
        { value: "dark", label: "Tmavý" },
        { value: "system", label: "Systém" },
      ]}
      value={theme}
      onChange={setTheme}
      label="Motiv"
      testId="theme"
    />
  );
}

describe("IngotSegmented", () => {
  it("is a named radio group and reports the new value", () => {
    const onChange = vi.fn();
    render(
      <IngotSegmented
        options={[
          { value: "light", label: "Světlý" },
          { value: "dark", label: "Tmavý" },
        ]}
        value="light"
        onChange={onChange}
        label="Motiv"
        testId="theme"
      />,
    );

    const group = screen.getByRole("radiogroup", { name: "Motiv" });
    expect(within(group).getByRole("radio", { name: "Světlý" })).toBeChecked();

    fireEvent.click(within(group).getByRole("radio", { name: "Tmavý" }));
    expect(onChange).toHaveBeenCalledWith("dark");
  });

  it("is one tab stop, entered at the selected choice", () => {
    render(<Segmented initial="system" />);

    const radios = screen.getAllByRole("radio");
    expect(radios.map((radio) => radio.tabIndex)).toEqual([-1, -1, 0]);
  });

  it("arrows, Home and End move the selection", () => {
    render(<Segmented />);
    const group = screen.getByRole("radiogroup", { name: "Motiv" });

    fireEvent.keyDown(group, { key: "ArrowRight" });
    expect(screen.getByRole("radio", { name: "Tmavý" })).toBeChecked();

    fireEvent.keyDown(group, { key: "End" });
    expect(screen.getByRole("radio", { name: "Systém" })).toBeChecked();

    fireEvent.keyDown(group, { key: "Home" });
    expect(screen.getByRole("radio", { name: "Světlý" })).toBeChecked();

    // The ends wrap, so a reader never lands on a dead key.
    fireEvent.keyDown(group, { key: "ArrowLeft" });
    expect(screen.getByRole("radio", { name: "Systém" })).toBeChecked();
  });

  it("moves focus with the selection, so the group is operable by keyboard alone", () => {
    render(<Segmented />);
    const group = screen.getByRole("radiogroup", { name: "Motiv" });

    fireEvent.keyDown(group, { key: "ArrowDown" });
    expect(document.activeElement).toBe(screen.getByRole("radio", { name: "Tmavý" }));
  });

  it("icon-only options keep their label as the accessible name and show it as a tooltip", () => {
    const onChange = vi.fn();
    render(
      <IngotSegmented
        options={[
          { value: "list", label: "List", icon: "list" },
          { value: "board", label: "Board", icon: "columns" },
        ]}
        value="list"
        onChange={onChange}
        label="View"
        iconOnly
        testId="view"
      />,
    );

    const group = screen.getByRole("radiogroup", { name: "View" });
    const list = within(group).getByRole("radio", { name: "List" });
    const board = within(group).getByRole("radio", { name: "Board" });
    expect(list).toBeChecked();
    // The label is not drawn as text, only the icon is.
    expect(list).not.toHaveTextContent("List");
    expect(list.querySelector("svg")).not.toBeNull();
    expect(board.querySelector("svg")).not.toBeNull();

    fireEvent.focus(board);
    expect(screen.getByRole("tooltip")).toHaveTextContent("Board");

    fireEvent.click(board);
    expect(onChange).toHaveBeenCalledWith("board");
  });

  it("an option with an icon keeps its text when the group is not icon-only", () => {
    render(
      <IngotSegmented
        options={[
          { value: "comfortable", label: "Comfortable", icon: "density-comfortable" },
          { value: "compact", label: "Compact" },
        ]}
        value="comfortable"
        onChange={() => undefined}
        label="Density"
      />,
    );

    const comfortable = screen.getByRole("radio", { name: "Comfortable" });
    expect(comfortable).toHaveTextContent("Comfortable");
    expect(comfortable.querySelector("svg")).not.toBeNull();
    expect(screen.queryByRole("tooltip")).toBeNull();
  });
});

describe("IngotAccentSwatches", () => {
  it("is a named radio group and hands the choice out", () => {
    const onChange = vi.fn();
    render(
      <IngotAccentSwatches
        value="blue"
        onChange={onChange}
        groupLabel="Akcent"
        optionLabel={(choice) => choice}
      />,
    );

    const group = screen.getByRole("radiogroup", { name: "Akcent" });
    const radios = within(group).getAllByRole("radio");
    expect(radios.length).toBeGreaterThan(1);
    expect(within(group).getByRole("radio", { name: "blue" })).toBeChecked();

    const other = radios.find(
      (radio) => radio !== screen.getByRole("radio", { name: "blue" }),
    );
    fireEvent.click(other as HTMLElement);
    expect(onChange).toHaveBeenCalled();
  });

  it("paints each dot from the family it advertises, not from a hex", () => {
    render(
      <IngotAccentSwatches
        value="blue"
        onChange={() => undefined}
        groupLabel="Akcent"
        optionLabel={(choice) => choice}
      />,
    );

    // Every dot carries data-accent and draws itself with var(--accent);
    // a hex here would be a second truth about what emerald looks like.
    const dots = screen
      .getByRole("radiogroup", { name: "Akcent" })
      .querySelectorAll("[data-accent]");
    expect(dots.length).toBeGreaterThan(1);
    for (const dot of dots) {
      expect(dot.getAttribute("style") ?? "").not.toMatch(/#[0-9a-f]{3,6}/i);
    }
  });
});
