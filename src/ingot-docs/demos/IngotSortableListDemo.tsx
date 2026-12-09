import { useState } from "react";

import { IngotSortableList } from "@/ingot";
import type { DocLang, Localized } from "@/ingot-docs/lang";

const TEXT: Localized<Record<string, string>> = {
  cs: {
    label: "Pořadí dopravců",
    move: "Přesunout {label} (pořadí {position})",
    remove: "Odebrat {label}",
    ppl: "PPL",
    dpd: "DPD",
    packeta: "Zásilkovna",
    gls: "GLS",
  },
  en: {
    label: "Carrier order",
    move: "Move {label} (position {position})",
    remove: "Remove {label}",
    ppl: "PPL",
    dpd: "DPD",
    packeta: "Packeta",
    gls: "GLS",
  },
};

export function Demo({ lang }: { lang: DocLang }): JSX.Element {
  const t = TEXT[lang];
  const [order, setOrder] = useState(["ppl", "dpd", "packeta", "gls"]);
  return (
    <IngotSortableList
      items={order.map((value) => ({ value, label: t[value] }))}
      onChange={setOrder}
      label={t.label}
      moveLabel={(label, position) =>
        t.move.replace("{label}", label).replace("{position}", String(position))
      }
      removeLabel={(label) => t.remove.replace("{label}", label)}
      className="w-72"
      testId="docs-sortable-list"
    />
  );
}
