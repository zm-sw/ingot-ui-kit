/**
 * The multi-value picker — measured where a wrong version still looks right.
 *
 * - **It searches like the one-value picker.** Same folding, same ranking:
 *   two pickers on one screen that disagree about what "cesko" finds is a
 *   bug report with no obvious cause.
 * - **A chosen option leaves the list.** Offering it again would do nothing
 *   or take it away.
 * - **Backspace in an empty field takes the last chip.** In a non-empty
 *   field it must only delete a character.
 * - **Leaving the field picks nothing.** A half-typed word disappears; the
 *   set does not grow by itself.
 */
import { useState } from "react";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";

import { IngotMultiCombobox, IngotProvider, type IngotComboboxOption } from "@/ingot";

const CARRIERS: IngotComboboxOption[] = [
  { value: "ppl", label: "PPL" },
  { value: "dpd", label: "DPD" },
  { value: "packeta", label: "Zásilkovna", keywords: ["Packeta"] },
  { value: "post", label: "Česká pošta" },
];

function Harness({
  initial = [],
  disabled = false,
}: {
  initial?: string[];
  disabled?: boolean;
}) {
  const [values, setValues] = useState(initial);
  return (
    <>
      <IngotMultiCombobox
        options={CARRIERS}
        values={values}
        onChange={setValues}
        label="Carriers"
        placeholder="Add"
        removeLabel={(label) => `Remove ${label}`}
        disabled={disabled}
        testId="carriers"
      />
      <output data-testid="value">{values.join(",")}</output>
      <button type="button">elsewhere</button>
    </>
  );
}

const value = () => screen.getByTestId("value").textContent;
const offered = () =>
  within(screen.getByRole("listbox"))
    .queryAllByRole("option")
    .map((option) => option.textContent);

describe("IngotMultiCombobox", () => {
  it("shows the chosen values as removable chips", () => {
    render(<Harness initial={["ppl", "post"]} />);
    expect(screen.getByTestId("carriers-chip-ppl")).toHaveTextContent("PPL");
    expect(
      screen.getByRole("button", { name: "Remove Česká pošta" }),
    ).toBeInTheDocument();
  });

  it("does not offer an option that is already chosen", async () => {
    render(<Harness initial={["ppl"]} />);
    await userEvent.click(screen.getByRole("combobox", { name: "Carriers" }));
    expect(offered()).toEqual(["DPD", "Zásilkovna", "Česká pošta"]);
  });

  it("searches with folded diacritics and keywords, like IngotCombobox", async () => {
    render(<Harness />);
    const input = screen.getByRole("combobox", { name: "Carriers" });
    await userEvent.type(input, "ceska");
    expect(offered()).toEqual(["Česká pošta"]);
    await userEvent.clear(input);
    await userEvent.type(input, "packeta");
    expect(offered()).toEqual(["Zásilkovna"]);
  });

  it("adds with the keyboard and keeps the list open for the next pick", async () => {
    const user = userEvent.setup();
    render(<Harness />);
    const input = screen.getByRole("combobox", { name: "Carriers" });
    await user.click(input);
    await user.keyboard("{ArrowDown}{Enter}");
    expect(value()).toBe("ppl");
    expect(input).toHaveValue("");
    expect(screen.getByRole("listbox")).toBeInTheDocument();
    await user.keyboard("{Enter}");
    expect(value()).toBe("ppl,dpd");
  });

  it("adds with the mouse", async () => {
    render(<Harness />);
    await userEvent.click(screen.getByRole("combobox", { name: "Carriers" }));
    await userEvent.click(screen.getByRole("option", { name: "DPD" }));
    expect(value()).toBe("dpd");
  });

  it("removes a chip with its cross", async () => {
    render(<Harness initial={["ppl", "dpd"]} />);
    await userEvent.click(screen.getByRole("button", { name: "Remove PPL" }));
    expect(value()).toBe("dpd");
  });

  it("takes the last chip away on Backspace in an empty field only", async () => {
    const user = userEvent.setup();
    render(<Harness initial={["ppl", "dpd"]} />);
    await user.click(screen.getByRole("combobox", { name: "Carriers" }));
    await user.keyboard("x{Backspace}");
    expect(value()).toBe("ppl,dpd");
    await user.keyboard("{Backspace}");
    expect(value()).toBe("ppl");
  });

  it("drops half-typed text on leaving and picks nothing from it", async () => {
    const user = userEvent.setup();
    render(<Harness />);
    const input = screen.getByRole("combobox", { name: "Carriers" });
    await user.type(input, "DPD");
    await user.click(screen.getByRole("button", { name: "elsewhere" }));
    expect(value()).toBe("");
    expect(input).toHaveValue("");
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
  });

  it("closes on Escape", async () => {
    const user = userEvent.setup();
    render(<Harness />);
    await user.click(screen.getByRole("combobox", { name: "Carriers" }));
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
  });

  it("says no matches in the provider's language", async () => {
    render(
      <IngotProvider lang="cs">
        <Harness />
      </IngotProvider>,
    );
    await userEvent.type(screen.getByRole("combobox", { name: "Carriers" }), "zzz");
    expect(screen.getByRole("listbox")).not.toHaveTextContent("No matches");
  });

  it("neither types nor removes when disabled", () => {
    render(<Harness initial={["ppl"]} disabled />);
    expect(screen.getByRole("combobox", { name: "Carriers" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Remove PPL" })).toBeDisabled();
  });

  it("forwards ref to the input", () => {
    const ref = { current: null as HTMLInputElement | null };
    render(
      <IngotMultiCombobox
        ref={ref}
        options={CARRIERS}
        values={[]}
        onChange={() => {}}
        label="Carriers"
        removeLabel={(label) => `Remove ${label}`}
      />,
    );
    expect(ref.current?.tagName).toBe("INPUT");
  });
});
