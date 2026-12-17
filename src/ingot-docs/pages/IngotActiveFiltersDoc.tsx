import { IngotCode } from "@/ingot";
import type { IngotDocMeta } from "@/ingot-docs/types";

const demo = () =>
  import("@/ingot-docs/demos/IngotActiveFiltersDemo").then((module) => ({
    default: module.Demo,
  }));
const demoSource = () => import("@/ingot-docs/demos/IngotActiveFiltersDemo?raw");

export const IngotActiveFiltersDoc: IngotDocMeta = {
  name: "IngotActiveFilters",
  status: "beta",
  // 1.0 - the row of active filters under a list's filter bar, built from
  // IngotChip's removable variant.
  version: "1.0",
  tag: ".active-filters",
  tokens: ["--surface-2", "--border", "--ink", "--ink-2", "--ink-3", "--r-full"],
  classNameNote: {
    cs: "Bere `className`, ale jen na rozvržení — mezery a umístění řady. Vzhled chipů i akce „Zrušit vše“ drží primitivum.",
    en: "Takes `className`, but for layout only — spacing and placement of the row. The look of the chips and of “Clear all” stays with the primitive.",
  },
  summary: {
    cs: "Řada filtrů, které právě zužují seznam: každý jako chip s křížkem, na konci „Zrušit vše“. Když žádný filtr neplatí, nevykreslí nic.",
    en: "The row of filters narrowing a list right now: each a chip with a cross, “Clear all” at the end. With no filter active it renders nothing.",
  },
  demo,
  demoSource,
  useWhen: {
    cs: [
      <>
        Filtry seznamu žijí v panelu (<IngotCode>IngotPopover</IngotCode>) nebo ve
        sloupcích tabulky a po zavření nejsou vidět. Tahle řada pod{" "}
        <IngotCode>IngotToolbar</IngotCode> říká, co seznam právě zužuje.
      </>,
      <>
        Každý filtr jde zrušit zvlášť a všechny naráz. Vpravo je místo pro další akci
        nad sadou filtrů — typicky „Uložit jako pohled“ (<IngotCode>trailing</IngotCode>
        ).
      </>,
    ],
    en: [
      <>
        A list&apos;s filters live in a panel (<IngotCode>IngotPopover</IngotCode>) or
        in table columns and are out of sight once closed. This row under{" "}
        <IngotCode>IngotToolbar</IngotCode> says what is narrowing the list right now.
      </>,
      <>
        Each filter can be dropped on its own and all of them at once. The right end
        holds one more action over the set — typically “Save as view” (
        <IngotCode>trailing</IngotCode>).
      </>,
    ],
  },
  body: () => import("@/ingot-docs/pages/IngotActiveFiltersDoc.body"),
};
