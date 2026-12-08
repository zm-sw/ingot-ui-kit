import { IngotCode } from "@/ingot";
import type { IngotDocMeta } from "@/ingot-docs/types";

const demo = () =>
  import("@/ingot-docs/demos/IngotMultiComboboxDemo").then((module) => ({
    default: module.Demo,
  }));
const demoSource = () => import("@/ingot-docs/demos/IngotMultiComboboxDemo?raw");

export const IngotMultiComboboxDoc: IngotDocMeta = {
  name: "IngotMultiCombobox",
  status: "beta",
  // 1.0 - IngotCombobox holding a set of values as chips; built from the
  // same search and the same list so the two pickers draw one list.
  version: "1.0",
  tag: ".combobox-multi",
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
  ],
  classNameNote: {
    cs: "Bere `className`, ale jen na rozvržení — šířku a umístění v mřížce. Vzhled pole, chipů i seznamu drží primitivum.",
    en: "Takes `className`, but for layout only — width and placement in a grid. The look of the field, the chips and the list stays with the primitive.",
  },
  summary: {
    cs: "Výběr více hodnot z mnoha psaním. Vybrané hodnoty jsou chipy přímo v poli, každý s křížkem; hledání a seznam jsou tytéž jako u IngotCombobox.",
    en: "Picking several values out of many by typing. The chosen values are chips right in the field, each with a cross; the search and the list are the same as IngotCombobox's.",
  },
  demo,
  demoSource,
  useWhen: {
    cs: [
      <>
        Hodnotou je množina — povolení dopravci, procesy, které stroj umí, členové, se
        kterými se úkol sdílí.
      </>,
      <>
        Voleb je víc, než kolik se vejde do řady zaškrtávátek, a hledá se v nich psaním
        — stejně jako u <IngotCode>IngotCombobox</IngotCode>.
      </>,
    ],
    en: [
      <>
        The value is a set — the carriers allowed, the processes a machine runs, the
        members a task is shared with.
      </>,
      <>
        There are more options than fit in a row of checkboxes, and they are searched by
        typing — just like <IngotCode>IngotCombobox</IngotCode>.
      </>,
    ],
  },
  body: () => import("@/ingot-docs/pages/IngotMultiComboboxDoc.body"),
};
