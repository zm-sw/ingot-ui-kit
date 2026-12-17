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
    pplSub: "Doručení další pracovní den",
    dpdSub: "Doručení do 2 dnů",
    packetaSub: "Výdejní místa",
    glsSub: "Jen Slovensko",
    lockedHint: "Výchozí dopravce obchodu nejde odebrat",
  },
  en: {
    label: "Carrier order",
    move: "Move {label} (position {position})",
    remove: "Remove {label}",
    ppl: "PPL",
    dpd: "DPD",
    packeta: "Packeta",
    gls: "GLS",
    pplSub: "Next working day delivery",
    dpdSub: "Delivery within 2 days",
    packetaSub: "Pick-up points",
    glsSub: "Slovakia only",
    lockedHint: "The shop's default carrier cannot be removed",
  },
};

const COLORS: Record<string, string> = {
  ppl: "#0b5394",
  dpd: "#dc0032",
  packeta: "#ba1b02",
  gls: "#f9b000",
};

export function Demo({ lang }: { lang: DocLang }): JSX.Element {
  const t = TEXT[lang];
  const [order, setOrder] = useState(["ppl", "dpd", "packeta", "gls"]);
  const [off, setOff] = useState<ReadonlySet<string>>(new Set(["gls"]));
  const [active, setActive] = useState("dpd");
  return (
    <IngotSortableList
      items={order.map((value) => ({
        value,
        label: t[value],
        sub: t[`${value}Sub`],
        color: COLORS[value],
        visible: !off.has(value),
        selected: value === active,
        locked: value === "ppl",
        lockedHint: value === "ppl" ? t.lockedHint : undefined,
      }))}
      onChange={setOrder}
      label={t.label}
      moveLabel={(label, position) =>
        t.move.replace("{label}", label).replace("{position}", String(position))
      }
      removeLabel={(label) => t.remove.replace("{label}", label)}
      onToggleVisible={(value, visible) => {
        const next = new Set(off);
        if (visible) next.delete(value);
        else next.add(value);
        setOff(next);
      }}
      onSelect={setActive}
      className="w-96"
      testId="docs-sortable-list"
    />
  );
}
