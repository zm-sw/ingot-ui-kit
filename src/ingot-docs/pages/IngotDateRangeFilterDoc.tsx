import { IngotCode } from "@/ingot";
import type { IngotDocMeta } from "@/ingot-docs/types";

const demo = () =>
  import("@/ingot-docs/demos/IngotDateRangeFilterDemo").then((module) => ({
    default: module.Demo,
  }));
const demoSource = () => import("@/ingot-docs/demos/IngotDateRangeFilterDemo?raw");

export const IngotDateRangeFilterDoc: IngotDocMeta = {
  name: "IngotDateRangeFilter",
  status: "beta",
  // 1.0 - a controlled date "from - to" filter with caller-owned presets.
  version: "1.0",
  tag: ".date-range-filter",
  tokens: [
    "--surface",
    "--surface-2",
    "--border",
    "--border-strong",
    "--accent",
    "--ink",
    "--ink-2",
    "--ink-3",
    "--ink-4",
    "--focus-ring",
    "--r-md",
    "--r-full",
  ],
  classNameNote: {
    cs: "Bere `className`, ale jen na rozvržení — šířku a umístění. Pole i chipy rychlých rozsahů kreslí primitivum.",
    en: "Takes `className`, but for layout only — width and placement. The inputs and the preset chips are drawn by the primitive.",
  },
  summary: {
    cs: "Filtr „od – do“ nad daty s rychlými rozsahy („Tento měsíc“). Rozsahy i jejich texty dodává volající; kit žádné datum nepočítá.",
    en: "A “from – to” filter over dates with quick ranges (“This month”). The caller supplies the ranges and their texts; the kit computes no date.",
  },
  demo,
  demoSource,
  useWhen: {
    cs: [
      <>
        Seznam se zužuje obdobím — vytvořeno, termín, zaplaceno — a uživatel nejčastěji
        chce jedno z pár obvyklých období.
      </>,
      <>
        Tentýž filtr stojí v panelu i ve sloupci tabulky (slot{" "}
        <IngotCode>filter</IngotCode>); stav drží volající.
      </>,
    ],
    en: [
      <>
        A list is narrowed by a period — created, due, paid — and the user most often
        wants one of a few usual periods.
      </>,
      <>
        The same filter stands in a panel and in a table column (the{" "}
        <IngotCode>filter</IngotCode> slot); the caller holds the state.
      </>,
    ],
  },
  body: () => import("@/ingot-docs/pages/IngotDateRangeFilterDoc.body"),
};
