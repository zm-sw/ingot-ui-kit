import { IngotCode } from "@/ingot";
import type { IngotDocMeta } from "@/ingot-docs/types";

const demo = () =>
  import("@/ingot-docs/demos/IngotRangeFilterDemo").then((module) => ({
    default: module.Demo,
  }));
const demoSource = () => import("@/ingot-docs/demos/IngotRangeFilterDemo?raw");

export const IngotRangeFilterDoc: IngotDocMeta = {
  name: "IngotRangeFilter",
  status: "beta",
  // 1.0 - a controlled "from - to" number filter shared by filter popovers
  // and table column filters.
  version: "1.0",
  tag: ".range-filter",
  tokens: [
    "--surface",
    "--surface-2",
    "--border-strong",
    "--accent",
    "--danger",
    "--ink",
    "--ink-3",
    "--ink-4",
    "--focus-ring",
    "--r-md",
  ],
  classNameNote: {
    cs: "Bere `className`, ale jen na rozvržení — šířku a umístění. Rámeček polí je týž jako u každého pole kitu a drží ho primitivum.",
    en: "Takes `className`, but for layout only — width and placement. The inputs' frame is the one every kit field has, and the primitive holds it.",
  },
  summary: {
    cs: "Filtr „od – do“ nad číslem: cena, hmotnost, počet kusů. Řízený zvenku, takže tentýž ovládací prvek slouží v panelu filtrů i ve filtru sloupce tabulky.",
    en: "A “from – to” filter over a number: price, weight, piece count. Controlled from outside, so the same control serves a filter panel and a table column filter.",
  },
  demo,
  demoSource,
  useWhen: {
    cs: [
      <>
        Seznam se zužuje rozsahem čísla a obě meze jsou volitelné — prázdná mez je „bez
        omezení“.
      </>,
      <>
        Filtr má být v panelu (<IngotCode>IngotPopover</IngotCode>) i ve sloupci tabulky
        (slot <IngotCode>filter</IngotCode> sloupce <IngotCode>IngotTable</IngotCode>) —
        stav drží volající na jednom místě.
      </>,
    ],
    en: [
      <>
        A list is narrowed by a range of a number and both bounds are optional — an
        empty bound means “no limit”.
      </>,
      <>
        The filter appears in a panel (<IngotCode>IngotPopover</IngotCode>) and in a
        table column (the <IngotCode>filter</IngotCode> slot of an{" "}
        <IngotCode>IngotTable</IngotCode> column) — the caller holds the state in one
        place.
      </>,
    ],
  },
  body: () => import("@/ingot-docs/pages/IngotRangeFilterDoc.body"),
};
