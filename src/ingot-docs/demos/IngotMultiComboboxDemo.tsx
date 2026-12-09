import { useState } from "react";

import { IngotMultiCombobox, type IngotComboboxOption } from "@/ingot";
import type { DocLang, Localized } from "@/ingot-docs/lang";

const TEXT: Localized<Record<string, string>> = {
  cs: {
    label: "Jen vybraní dopravci",
    placeholder: "Přidat…",
    remove: "Odebrat {label}",
    ppl: "PPL",
    dpd: "DPD",
    packeta: "Zásilkovna",
    gls: "GLS",
    post: "Česká pošta",
    pickup: "Osobní odběr",
  },
  en: {
    label: "Only these carriers",
    placeholder: "Add…",
    remove: "Remove {label}",
    ppl: "PPL",
    dpd: "DPD",
    packeta: "Packeta",
    gls: "GLS",
    post: "Czech Post",
    pickup: "Pickup in person",
  },
};

export function Demo({ lang }: { lang: DocLang }): JSX.Element {
  const t = TEXT[lang];
  const [carriers, setCarriers] = useState(["ppl", "packeta"]);
  const options: IngotComboboxOption[] = [
    "ppl",
    "dpd",
    "packeta",
    "gls",
    "post",
    "pickup",
  ].map((value) => ({ value, label: t[value] }));
  return (
    <IngotMultiCombobox
      options={options}
      values={carriers}
      onChange={setCarriers}
      label={t.label}
      placeholder={t.placeholder}
      removeLabel={(label) => t.remove.replace("{label}", label)}
      className="w-96"
      testId="docs-multi-combobox"
    />
  );
}
