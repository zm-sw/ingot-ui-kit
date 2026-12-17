/**
 * The menu's keyboard (KAN-847).
 *
 * A menu is where the roles promise behaviour: once something says
 * `role="menu"`, a screen reader user expects arrows to walk it, Home and
 * End to jump, typing to find, and Tab to LEAVE. A panel that carries the
 * role without the behaviour is worse than one that carries neither,
 * because the promise is what the reader acts on.
 *
 * The trap this pins down: focus has to enter the menu on open. Without
 * that the panel is visible, focus is still on the button, and an arrow
 * key only scrolls the page — which looks, from the keyboard, exactly like
 * a menu that did not open.
 */
import { useRef, useState } from "react";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { IngotMenu, type IngotMenuEntry, type IngotMenuItem } from "@/ingot";

function Harness({ items }: { items: readonly IngotMenuEntry[] }) {
  const [open, setOpen] = useState(false);
  const anchorRef = useRef<HTMLButtonElement>(null);
  return (
    <div>
      <button
        ref={anchorRef}
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
      >
        Akce
      </button>
      <IngotMenu
        open={open}
        anchorRef={anchorRef}
        onClose={() => setOpen(false)}
        label="Akce objednávky"
        items={items}
        testId="menu"
      />
    </div>
  );
}

const ITEMS: IngotMenuItem[] = [
  { key: "open", label: "Otevřít detail", onSelect: vi.fn() },
  { key: "copy", label: "Duplikovat", onSelect: vi.fn() },
  { key: "export", label: "Exportovat", disabled: true, onSelect: vi.fn() },
  {
    key: "delete",
    label: "Smazat",
    tone: "danger",
    separatorBefore: true,
    onSelect: vi.fn(),
  },
];

function open() {
  fireEvent.click(screen.getByRole("button", { name: "Akce" }));
  return screen.getByRole("menu", { name: "Akce objednávky" });
}

describe("IngotMenu", () => {
  it("is a named menu of menu items and takes focus on open", () => {
    render(<Harness items={ITEMS} />);
    const menu = open();

    expect(within(menu).getAllByRole("menuitem")).toHaveLength(4);
    // Focus enters the menu, otherwise an arrow key only scrolls the page.
    expect(document.activeElement).toBe(
      within(menu).getByRole("menuitem", { name: "Otevřít detail" }),
    );
  });

  it("arrows walk the items and wrap at the ends", () => {
    render(<Harness items={ITEMS} />);
    const menu = open();

    fireEvent.keyDown(menu, { key: "ArrowDown" });
    expect(document.activeElement).toHaveTextContent("Duplikovat");

    // The disabled item is skipped by the arrows but stays in the menu.
    fireEvent.keyDown(menu, { key: "ArrowDown" });
    expect(document.activeElement).toHaveTextContent("Smazat");

    fireEvent.keyDown(menu, { key: "ArrowDown" });
    expect(document.activeElement).toHaveTextContent("Otevřít detail");

    fireEvent.keyDown(menu, { key: "ArrowUp" });
    expect(document.activeElement).toHaveTextContent("Smazat");
  });

  it("Home and End jump to the ends", () => {
    render(<Harness items={ITEMS} />);
    const menu = open();

    fireEvent.keyDown(menu, { key: "End" });
    expect(document.activeElement).toHaveTextContent("Smazat");

    fireEvent.keyDown(menu, { key: "Home" });
    expect(document.activeElement).toHaveTextContent("Otevřít detail");
  });

  it("typing finds an item by its first letters", () => {
    render(<Harness items={ITEMS} />);
    const menu = open();

    fireEvent.keyDown(menu, { key: "d" });
    expect(document.activeElement).toHaveTextContent("Duplikovat");
  });

  it("Tab leaves the menu instead of cycling inside it", () => {
    render(<Harness items={ITEMS} />);
    const menu = open();

    fireEvent.keyDown(menu, { key: "Tab" });
    expect(screen.queryByRole("menu")).toBeNull();
  });

  it("selecting runs the action, closes the menu and returns focus", () => {
    const onSelect = vi.fn();
    render(<Harness items={[{ key: "open", label: "Otevřít detail", onSelect }]} />);
    const menu = open();

    fireEvent.click(within(menu).getByRole("menuitem", { name: "Otevřít detail" }));
    expect(onSelect).toHaveBeenCalledOnce();
    expect(screen.queryByRole("menu")).toBeNull();
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Akce" }));
  });

  it("a disabled item stays visible, is announced, and does nothing", () => {
    const onSelect = vi.fn();
    render(
      <Harness
        items={[
          { key: "open", label: "Otevřít detail", onSelect: vi.fn() },
          { key: "export", label: "Exportovat", disabled: true, onSelect },
        ]}
      />,
    );
    const menu = open();

    const disabled = within(menu).getByRole("menuitem", { name: "Exportovat" });
    expect(disabled).toHaveAttribute("aria-disabled", "true");

    fireEvent.click(disabled);
    expect(onSelect).not.toHaveBeenCalled();
    expect(screen.getByRole("menu")).toBeInTheDocument();
  });

  it("draws a separator where a group ends", () => {
    render(<Harness items={ITEMS} />);
    const menu = open();
    expect(within(menu).getAllByRole("separator")).toHaveLength(1);
  });

  it("named groups become labelled groups, and arrows walk across them", () => {
    render(
      <Harness
        items={[
          { key: "part", label: "Nový díl", group: "Díl", onSelect: vi.fn() },
          { key: "stock", label: "Ze skladu", group: "Díl", onSelect: vi.fn() },
          { key: "cad", label: "Z CAD sestavy", group: "Kusovník", onSelect: vi.fn() },
        ]}
      />,
    );
    const menu = open();

    const groups = within(menu).getAllByRole("group");
    expect(groups.map((group) => group.getAttribute("aria-label"))).toEqual([
      "Díl",
      "Kusovník",
    ]);
    expect(within(groups[0]!).getAllByRole("menuitem")).toHaveLength(2);

    // A group boundary is not a wall: the arrows keep walking.
    fireEvent.keyDown(menu, { key: "ArrowDown" });
    fireEvent.keyDown(menu, { key: "ArrowDown" });
    expect(document.activeElement).toBe(
      within(menu).getByRole("menuitem", { name: "Z CAD sestavy" }),
    );
  });

  it("without a group the items stay one flat list", () => {
    render(<Harness items={ITEMS} />);
    const menu = open();
    expect(within(menu).queryAllByRole("group")).toHaveLength(0);
  });
});

describe("IngotMenu submenu", () => {
  const moveReady = vi.fn();
  const moveDone = vi.fn();
  const NESTED: IngotMenuEntry[] = [
    { key: "open", label: "Open detail", onSelect: vi.fn() },
    {
      key: "move",
      label: "Move to",
      children: [
        { key: "ready", label: "Ready", hint: "3 of 5", onSelect: moveReady },
        {
          key: "blocked",
          label: "Blocked",
          hint: "None of the selected rows",
          disabled: true,
          onSelect: vi.fn(),
        },
        { key: "done", label: "Done", hint: "5 of 5", onSelect: moveDone },
      ],
    },
    { key: "delete", label: "Delete", tone: "danger", onSelect: vi.fn() },
  ];

  function parentItem(menu: HTMLElement) {
    return within(menu).getByRole("menuitem", { name: /Move to/ });
  }

  it("marks the entry as a closed popup and keeps its children out of the top level", () => {
    render(<Harness items={NESTED} />);
    const menu = open();

    const parent = parentItem(menu);
    expect(parent).toHaveAttribute("aria-haspopup", "menu");
    expect(parent).toHaveAttribute("aria-expanded", "false");
    expect(screen.getAllByRole("menu")).toHaveLength(1);
  });

  it("ArrowRight opens the submenu and focuses its first enabled item", () => {
    render(<Harness items={NESTED} />);
    const menu = open();

    fireEvent.keyDown(menu, { key: "ArrowDown" });
    expect(document.activeElement).toBe(parentItem(menu));
    fireEvent.keyDown(document.activeElement!, { key: "ArrowRight" });

    const submenu = screen.getByRole("menu", { name: "Move to" });
    expect(parentItem(menu)).toHaveAttribute("aria-expanded", "true");
    expect(parentItem(menu)).toHaveAttribute("aria-controls", submenu.id);
    expect(document.activeElement).toBe(
      within(submenu).getByRole("menuitem", { name: /Ready/ }),
    );
  });

  it("arrows inside the submenu skip a disabled child and stay inside it", () => {
    render(<Harness items={NESTED} />);
    const menu = open();
    fireEvent.keyDown(menu, { key: "ArrowDown" });
    fireEvent.keyDown(document.activeElement!, { key: "ArrowRight" });
    const submenu = screen.getByRole("menu", { name: "Move to" });

    fireEvent.keyDown(document.activeElement!, { key: "ArrowDown" });
    expect(document.activeElement).toBe(
      within(submenu).getByRole("menuitem", { name: /Done/ }),
    );
    fireEvent.keyDown(document.activeElement!, { key: "ArrowDown" });
    expect(document.activeElement).toBe(
      within(submenu).getByRole("menuitem", { name: /Ready/ }),
    );
  });

  it("ArrowLeft closes the submenu and returns focus to its entry", () => {
    render(<Harness items={NESTED} />);
    const menu = open();
    fireEvent.keyDown(menu, { key: "ArrowDown" });
    fireEvent.keyDown(document.activeElement!, { key: "ArrowRight" });

    fireEvent.keyDown(document.activeElement!, { key: "ArrowLeft" });
    expect(screen.queryByRole("menu", { name: "Move to" })).toBeNull();
    expect(document.activeElement).toBe(parentItem(menu));
    expect(parentItem(menu)).toHaveAttribute("aria-expanded", "false");
  });

  it("Escape closes only the submenu, a second Escape closes the menu", () => {
    render(<Harness items={NESTED} />);
    const menu = open();
    fireEvent.keyDown(menu, { key: "ArrowDown" });
    fireEvent.keyDown(document.activeElement!, { key: "ArrowRight" });

    fireEvent.keyDown(document.activeElement!, { key: "Escape" });
    expect(screen.queryByRole("menu", { name: "Move to" })).toBeNull();
    expect(screen.getByRole("menu", { name: "Akce objednávky" })).toBeInTheDocument();
    expect(document.activeElement).toBe(parentItem(menu));

    fireEvent.keyDown(document.activeElement!, { key: "Escape" });
    expect(screen.queryByRole("menu")).toBeNull();
  });

  it("selecting a child runs its action, closes everything and returns focus", () => {
    moveDone.mockClear();
    render(<Harness items={NESTED} />);
    const menu = open();

    fireEvent.click(parentItem(menu));
    const submenu = screen.getByRole("menu", { name: "Move to" });
    fireEvent.click(within(submenu).getByRole("menuitem", { name: /Done/ }));

    expect(moveDone).toHaveBeenCalledOnce();
    expect(screen.queryByRole("menu")).toBeNull();
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Akce" }));
  });

  it("a disabled child shows its reason and does nothing", () => {
    render(<Harness items={NESTED} />);
    const menu = open();
    fireEvent.click(parentItem(menu));
    const submenu = screen.getByRole("menu", { name: "Move to" });

    const blocked = within(submenu).getByRole("menuitem", { name: /Blocked/ });
    expect(blocked).toHaveAttribute("aria-disabled", "true");
    expect(blocked).toHaveTextContent("None of the selected rows");
    fireEvent.click(blocked);
    expect(screen.getByRole("menu", { name: "Move to" })).toBeInTheDocument();
  });

  it("renders a hint at the end of the row", () => {
    render(<Harness items={NESTED} />);
    const menu = open();
    fireEvent.click(parentItem(menu));
    const submenu = screen.getByRole("menu", { name: "Move to" });

    expect(within(submenu).getByText("3 of 5")).toBeInTheDocument();
  });

  it("hover opens the submenu without taking focus, and leaving closes it", () => {
    render(<Harness items={NESTED} />);
    const menu = open();
    const parent = parentItem(menu);

    fireEvent.mouseEnter(parent.parentElement!);
    expect(screen.getByRole("menu", { name: "Move to" })).toBeInTheDocument();
    expect(document.activeElement).not.toBe(parent);

    fireEvent.mouseLeave(parent.parentElement!);
    expect(screen.queryByRole("menu", { name: "Move to" })).toBeNull();
  });

  it("Tab inside the submenu closes the whole menu", () => {
    render(<Harness items={NESTED} />);
    const menu = open();
    fireEvent.keyDown(menu, { key: "ArrowDown" });
    fireEvent.keyDown(document.activeElement!, { key: "ArrowRight" });

    fireEvent.keyDown(document.activeElement!, { key: "Tab" });
    expect(screen.queryByRole("menu")).toBeNull();
  });
});
