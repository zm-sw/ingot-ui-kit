/**
 * Dialog shell (KAN-580) — the second Ingot primitive.
 *
 * The tests measure the **accessibility bar** from the owner decision of
 * 2026-08-25, because that bar is exactly why the shell exists: fifty
 * hand-made overlays each met it differently (or not at all). The bar
 * applies from now on to every further primitive, so it is measured here,
 * not at the consumers.
 *
 * And one more thing that is not accessibility: **``ModalDepthProvider`` is
 * inside**. Before KAN-580 every modal had to wrap it by hand and the
 * `ModalDepthContext` docstring claimed it could not be done centrally. If
 * the shell stopped doing it, `useCanQuickCreate()` inside a dialog would
 * silently return `true` at a depth where it should return `false` —
 * nothing would crash, it would just offer what must not be offered.
 */

import { fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";

import { useModalDepth } from "@/ingot";
import { IngotModal, useIngotModalTab } from "@/ingot";

function DepthProbe() {
  return <span data-testid="depth">{useModalDepth()}</span>;
}

function Harness({ children }: { children?: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" data-testid="opener" onClick={() => setOpen(true)}>
        otevřít
      </button>
      {open && (
        <IngotModal
          title="Titulek"
          closeLabel="Zavřít"
          onClose={() => setOpen(false)}
          testId="probe"
        >
          {children ?? (
            <>
              <button type="button" data-testid="first">
                první
              </button>
              <button type="button" data-testid="last">
                poslední
              </button>
            </>
          )}
        </IngotModal>
      )}
    </>
  );
}

describe("IngotModal — accessibility bar", () => {
  it("the panel is a dialog labelled by its title", () => {
    render(<Harness />);
    fireEvent.click(screen.getByTestId("opener"));

    const panel = screen.getByRole("dialog");
    expect(panel).toHaveAttribute("aria-modal", "true");
    const labelledBy = panel.getAttribute("aria-labelledby");
    expect(labelledBy).toBeTruthy();
    expect(document.getElementById(labelledBy as string)).toHaveTextContent("Titulek");
  });

  it("focus moves inside the dialog on open", () => {
    render(<Harness />);
    fireEvent.click(screen.getByTestId("opener"));
    // The first focusable element in DOM order is the header close button.
    // What matters is that focus is INSIDE the dialog — without that a
    // screen reader keeps reading the page under the overlay and Tab never
    // enters it.
    expect(screen.getByTestId("probe-panel")).toContainElement(
      document.activeElement as HTMLElement,
    );
    expect(document.activeElement).toBe(screen.getByTestId("probe-close"));
  });

  it("a dialog without focusable content takes focus on the panel", () => {
    render(
      <Harness>
        <p>jen text</p>
      </Harness>,
    );
    fireEvent.click(screen.getByTestId("opener"));
    // The header close button is always focusable — without it focus would
    // stay on <body> and a screen reader would start from the top of the page.
    expect(document.activeElement).toBe(screen.getByTestId("probe-close"));
  });

  it("Tab from the last element returns to the first (trap), not outside", () => {
    render(<Harness />);
    fireEvent.click(screen.getByTestId("opener"));

    const last = screen.getByTestId("last");
    last.focus();
    fireEvent.keyDown(last, { key: "Tab" });
    expect(document.activeElement).toBe(screen.getByTestId("probe-close"));
  });

  it("Shift+Tab from the first element goes to the last", () => {
    render(<Harness />);
    fireEvent.click(screen.getByTestId("opener"));

    const first = screen.getByTestId("probe-close");
    first.focus();
    fireEvent.keyDown(first, { key: "Tab", shiftKey: true });
    expect(document.activeElement).toBe(screen.getByTestId("last"));
  });

  it("ESC closes", () => {
    render(<Harness />);
    fireEvent.click(screen.getByTestId("opener"));
    fireEvent.keyDown(screen.getByTestId("probe"), { key: "Escape" });
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("a click on the backdrop closes, a click in the panel does not", () => {
    render(<Harness />);
    fireEvent.click(screen.getByTestId("opener"));

    fireEvent.mouseDown(screen.getByTestId("probe-panel"));
    expect(screen.queryByRole("dialog")).not.toBeNull();

    fireEvent.mouseDown(screen.getByTestId("probe"));
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("focus returns to the trigger after close", () => {
    render(<Harness />);
    const opener = screen.getByTestId("opener");
    // jsdom does not move focus on ``click``; a browser does, and that
    // focused trigger is exactly what the dialog should return to.
    opener.focus();
    fireEvent.click(opener);
    fireEvent.keyDown(screen.getByTestId("probe"), { key: "Escape" });
    expect(document.activeElement).toBe(opener);
  });

  it("the background locks on open and unlocks on close", () => {
    render(<Harness />);
    expect(document.body.style.overflow).toBe("");

    fireEvent.click(screen.getByTestId("opener"));
    expect(document.body.style.overflow).toBe("hidden");

    fireEvent.keyDown(screen.getByTestId("probe"), { key: "Escape" });
    expect(document.body.style.overflow).toBe("");
  });

  it("a nested dialog does not unlock the background while the outer one stands", () => {
    function Nested() {
      const [inner, setInner] = useState(true);
      return (
        <IngotModal title="vnější" closeLabel="Zavřít" onClose={vi.fn()}>
          <button type="button" onClick={() => setInner(false)}>
            zavřít vnitřní
          </button>
          {inner && (
            <IngotModal title="vnitřní" closeLabel="Zavřít" onClose={vi.fn()}>
              <p>obsah</p>
            </IngotModal>
          )}
        </IngotModal>
      );
    }
    render(<Nested />);
    expect(document.body.style.overflow).toBe("hidden");

    fireEvent.click(screen.getByText("zavřít vnitřní"));
    expect(document.body.style.overflow).toBe("hidden");
  });
});

describe("IngotModal — ModalDepthProvider is inside (KAN-580)", () => {
  it("dialog content is one level deeper without the caller wrapping it", () => {
    render(
      <Harness>
        <DepthProbe />
      </Harness>,
    );
    fireEvent.click(screen.getByTestId("opener"));
    expect(screen.getByTestId("depth")).toHaveTextContent("1");
  });

  it("a nested dialog adds another level", () => {
    render(
      <IngotModal title="vnější" closeLabel="Zavřít" onClose={vi.fn()}>
        <IngotModal title="vnitřní" closeLabel="Zavřít" onClose={vi.fn()}>
          <DepthProbe />
        </IngotModal>
      </IngotModal>,
    );
    expect(screen.getByTestId("depth")).toHaveTextContent("2");
  });
});

describe("IngotModal — busy holds every way out", () => {
  function busyModal(onClose: () => void) {
    render(
      <IngotModal
        title="Ukládám"
        closeLabel="Zavřít"
        onClose={onClose}
        busy
        testId="busy"
      >
        <p>obsah</p>
      </IngotModal>,
    );
  }

  it("ESC, the backdrop and the close button do not close while busy", () => {
    const onClose = vi.fn();
    busyModal(onClose);
    fireEvent.keyDown(screen.getByTestId("busy"), { key: "Escape" });
    fireEvent.mouseDown(screen.getByTestId("busy"));
    fireEvent.click(screen.getByTestId("busy-close"));
    expect(onClose).not.toHaveBeenCalled();
  });

  it("the close button stays visible but disabled", () => {
    busyModal(vi.fn());
    expect(screen.getByTestId("busy-close")).toBeDisabled();
  });

  it("closes again once busy clears", () => {
    const onClose = vi.fn();
    const { rerender } = render(
      <IngotModal title="T" closeLabel="Zavřít" onClose={onClose} busy testId="b2">
        <p>obsah</p>
      </IngotModal>,
    );
    rerender(
      <IngotModal title="T" closeLabel="Zavřít" onClose={onClose} testId="b2">
        <p>obsah</p>
      </IngotModal>,
    );
    fireEvent.keyDown(screen.getByTestId("b2"), { key: "Escape" });
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});

describe("IngotModal — a dialog without onClose cannot be dismissed", () => {
  it("has no close button, and ESC and the backdrop do nothing", () => {
    render(
      <IngotModal title="Účet je pozastavený" role="alertdialog" testId="blk">
        <button type="button">Kontaktovat podporu</button>
      </IngotModal>,
    );
    expect(screen.queryByTestId("blk-close")).toBeNull();
    fireEvent.keyDown(screen.getByTestId("blk"), { key: "Escape" });
    fireEvent.mouseDown(screen.getByTestId("blk"));
    expect(
      screen.getByRole("alertdialog", { name: "Účet je pozastavený" }),
    ).toBeInTheDocument();
  });

  it("an ESC inside it does not reach a dialog underneath", () => {
    const outerClose = vi.fn();
    render(
      <IngotModal title="Vnější" closeLabel="Zavřít" onClose={outerClose}>
        <IngotModal title="Vnitřní" testId="inner">
          <p>obsah</p>
        </IngotModal>
      </IngotModal>,
    );
    fireEvent.keyDown(screen.getByTestId("inner"), { key: "Escape" });
    expect(outerClose).not.toHaveBeenCalled();
  });
});

describe("IngotModal — headless", () => {
  it("draws no header but stays labelled by its title", () => {
    render(
      <IngotModal
        title="Detail zprávy"
        closeLabel="Zavřít"
        onClose={vi.fn()}
        headless
        testId="hl"
      >
        <header>vlastní hlavička</header>
      </IngotModal>,
    );
    expect(screen.queryByTestId("hl-close")).toBeNull();
    const dialog = screen.getByRole("dialog", { name: "Detail zprávy" });
    expect(dialog).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Detail zprávy" })).toHaveClass(
      "sr-only",
    );
  });

  it("ESC and the backdrop still close it", () => {
    const onClose = vi.fn();
    render(
      <IngotModal title="T" closeLabel="Zavřít" onClose={onClose} headless testId="hl2">
        <p>obsah</p>
      </IngotModal>,
    );
    fireEvent.keyDown(screen.getByTestId("hl2"), { key: "Escape" });
    fireEvent.mouseDown(screen.getByTestId("hl2"));
    expect(onClose).toHaveBeenCalledTimes(2);
  });
});

describe("IngotModal — backdrop", () => {
  it("dims by default and blurs with the veil", () => {
    const { unmount } = render(
      <IngotModal title="T" closeLabel="Zavřít" onClose={vi.fn()} testId="dim">
        <p>obsah</p>
      </IngotModal>,
    );
    expect(screen.getByTestId("dim").className).toContain("bg-black/40");
    unmount();
    render(
      <IngotModal
        title="T"
        closeLabel="Zavřít"
        onClose={vi.fn()}
        backdrop="veil"
        testId="veil"
      >
        <p>obsah</p>
      </IngotModal>,
    );
    const veil = screen.getByTestId("veil").className;
    expect(veil).toContain("backdrop-blur-[5px]");
    expect(veil).not.toContain("bg-black/40");
  });
});

describe("IngotModal — tabs, layout and size", () => {
  const TABS = [
    {
      key: "shop",
      label: "Obchod",
      readOnly: true,
      readOnlyHint: "Jen správce",
    },
    { key: "mine", label: "Můj pohled", count: 3 },
  ];

  function Tabbed({
    onTab = () => {},
    footer,
  }: {
    onTab?: (key: string) => void;
    footer?: (tab: string) => React.ReactNode;
  }) {
    const [tab, setTab] = useState("mine");
    return (
      <IngotModal
        title="Nastavení"
        closeLabel="Zavřít"
        onClose={vi.fn()}
        tabs={TABS}
        activeTab={tab}
        onTabChange={(key) => {
          onTab(key);
          setTab(key);
        }}
        tabsLabel="Rozsah"
        footer={footer}
        testId="tabbed"
      >
        <TabProbe />
      </IngotModal>
    );
  }

  function TabProbe() {
    const tab = useIngotModalTab();
    return (
      <span data-testid="tab-state">{tab ? `${tab.key}:${tab.readOnly}` : "none"}</span>
    );
  }

  it("renders the tabs in the header and switches through onTabChange", () => {
    const onTab = vi.fn();
    render(<Tabbed onTab={onTab} />);
    const list = screen.getByRole("tablist", { name: "Rozsah" });
    expect(list.closest("header")).not.toBeNull();
    expect(screen.getByRole("tab", { name: /Můj pohled/ })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    fireEvent.click(screen.getByRole("tab", { name: /Obchod/ }));
    expect(onTab).toHaveBeenCalledWith("shop");
    expect(screen.getByRole("tab", { name: /Obchod/ })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    expect(screen.getByTestId("tab-state")).toHaveTextContent("shop:true");
  });

  it("the body is the tab panel the tabs control", () => {
    render(<Tabbed />);
    const panel = screen.getByRole("tabpanel", { name: "Můj pohled" });
    expect(screen.getByRole("tab", { name: /Obchod/ })).toHaveAttribute(
      "aria-controls",
      panel.id,
    );
    expect(panel).toContainElement(screen.getByTestId("tab-state"));
  });

  it("a read-only tab shows a lock and the hint at the top of the body", () => {
    render(<Tabbed />);
    const shop = screen.getByTestId("tabbed-tabs-tab-shop");
    const mine = screen.getByTestId("tabbed-tabs-tab-mine");
    expect(shop.querySelector("svg")).not.toBeNull();
    expect(mine.querySelector("svg")).toBeNull();
    expect(screen.queryByTestId("tabbed-readonly")).toBeNull();
    expect(screen.getByTestId("tab-state")).toHaveTextContent("mine:false");

    fireEvent.click(shop);
    expect(screen.getByTestId("tabbed-readonly")).toHaveTextContent("Jen správce");
    const panel = screen.getByRole("tabpanel");
    expect(panel.firstElementChild).toBe(screen.getByTestId("tabbed-readonly"));
  });

  it("a footer function receives the active tab", () => {
    const footer = vi.fn((tab: string) => <span data-testid="foot">{tab}</span>);
    render(<Tabbed footer={footer} />);
    expect(screen.getByTestId("foot")).toHaveTextContent("mine");
    fireEvent.click(screen.getByRole("tab", { name: /Obchod/ }));
    expect(screen.getByTestId("foot")).toHaveTextContent("shop");
    expect(footer).toHaveBeenLastCalledWith("shop");
  });

  it("a footer function without tabs receives an empty key", () => {
    render(
      <IngotModal
        title="T"
        closeLabel="Zavřít"
        onClose={vi.fn()}
        footer={(tab) => <span data-testid="foot">[{tab}]</span>}
      >
        <p>obsah</p>
      </IngotModal>,
    );
    expect(screen.getByTestId("foot")).toHaveTextContent("[]");
  });

  it("the split layout renders the aside next to the detail, each scrolling", () => {
    render(
      <IngotModal
        title="T"
        closeLabel="Zavřít"
        onClose={vi.fn()}
        layout="split"
        aside={<p>seznam</p>}
        footer={<span>akce</span>}
        testId="split"
      >
        <p>detail</p>
      </IngotModal>,
    );
    const aside = screen.getByTestId("split-aside");
    const detail = screen.getByTestId("split-detail");
    expect(aside).toHaveTextContent("seznam");
    expect(detail).toHaveTextContent("detail");
    expect(aside.className).toContain("overflow-y-auto");
    expect(detail.className).toContain("overflow-y-auto");
    expect(screen.getByTestId("split-panel").className).toContain("overflow-hidden");
    expect(screen.getByTestId("split-footer").className).not.toContain("sticky");
  });

  it("size picks a named width and width wins over it", () => {
    const { unmount } = render(
      <IngotModal title="T" closeLabel="Zavřít" onClose={vi.fn()} size="lg" testId="lg">
        <p>obsah</p>
      </IngotModal>,
    );
    expect(screen.getByTestId("lg-panel").style.maxWidth).toBe("820px");
    unmount();
    render(
      <IngotModal
        title="T"
        closeLabel="Zavřít"
        onClose={vi.fn()}
        size="lg"
        width={600}
        testId="both"
      >
        <p>obsah</p>
      </IngotModal>,
    );
    expect(screen.getByTestId("both-panel").style.maxWidth).toBe("600px");
  });

  it("without the new props it renders as before", () => {
    render(
      <IngotModal
        title="T"
        closeLabel="Zavřít"
        onClose={vi.fn()}
        footer={<span>akce</span>}
        testId="plain"
      >
        <p>obsah</p>
      </IngotModal>,
    );
    const panel = screen.getByTestId("plain-panel");
    expect(panel.style.maxWidth).toBe("480px");
    expect(panel.className).toBe(
      "max-h-[90dvh] w-full animate-ingot-scale-in overflow-auto rounded-lg border border-border bg-surface shadow-lg outline-none motion-reduce:animate-none max-sm:flex max-sm:h-[100dvh] max-sm:max-h-none max-sm:!max-w-none max-sm:flex-col max-sm:rounded-none max-sm:border-0",
    );
    expect(screen.queryByRole("tablist")).toBeNull();
    expect(screen.queryByRole("tabpanel")).toBeNull();
    // Header, body, footer — and nothing in between.
    expect([...panel.children].map((child) => child.tagName)).toEqual([
      "HEADER",
      "DIV",
      "DIV",
    ]);
    expect(panel.querySelector("header")?.className).toBe(
      "flex items-start gap-2.5 border-b border-border bg-surface px-4 py-3 sticky top-0 z-10",
    );
    expect(panel.children[1].className).toBe("p-4");
    expect(panel.children[1].attributes).toHaveLength(1);
    expect(screen.getByTestId("plain-footer").className).toBe(
      "sticky bottom-0 z-10 flex flex-wrap items-center gap-2 border-t border-border bg-surface px-4 py-3 max-sm:mt-auto max-sm:pb-[max(0.75rem,env(safe-area-inset-bottom,0px))]",
    );
  });

  it("takes the whole viewport below sm, and only there", () => {
    render(
      <IngotModal title="T" closeLabel="Zavřít" onClose={vi.fn()} testId="full">
        <p>obsah</p>
      </IngotModal>,
    );
    expect(screen.getByTestId("full").className).toContain("max-sm:p-0");
    const narrow = screen
      .getByTestId("full-panel")
      .className.split(" ")
      .filter((name) => name.includes("100dvh") || name.includes("rounded-none"));
    // Every full-screen class is scoped to the narrow breakpoint.
    expect(narrow).toEqual(["max-sm:h-[100dvh]", "max-sm:rounded-none"]);
  });

  it("keeps the floating panel on a narrow screen when asked to", () => {
    render(
      <IngotModal
        title="T"
        closeLabel="Zavřít"
        onClose={vi.fn()}
        footer={<span>akce</span>}
        narrow="inset"
        testId="inset"
      >
        <p>obsah</p>
      </IngotModal>,
    );
    expect(screen.getByTestId("inset").className).not.toContain("max-sm:");
    expect(screen.getByTestId("inset-panel").className).not.toContain("max-sm:");
    expect(screen.getByTestId("inset-footer").className).not.toContain("max-sm:");
  });
});
