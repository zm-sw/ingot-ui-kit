import { IngotCode } from "@/ingot";
import type { IngotDocBody } from "@/ingot-docs/types";

const body: IngotDocBody = {
  avoidWhen: {
    cs: [
      <>
        Filtry jsou vidět celé a zapínají se přímo v řadě. To jsou přepínací chipy (
        <IngotCode>IngotChip</IngotCode> s <IngotCode>pressed</IngotCode>) — druhá řada
        by jen opakovala první.
      </>,
      <>
        Jde o vybrané hodnoty jednoho pole formuláře. To je{" "}
        <IngotCode>IngotMultiCombobox</IngotCode>.
      </>,
    ],
    en: [
      <>
        The filters are all visible and switched right in the row. Those are toggle
        chips (<IngotCode>IngotChip</IngotCode> with <IngotCode>pressed</IngotCode>) — a
        second row would only repeat the first.
      </>,
      <>
        It is the chosen values of one form field. That is{" "}
        <IngotCode>IngotMultiCombobox</IngotCode>.
      </>,
    ],
  },
  props: [
    {
      name: "items",
      type: "readonly IngotActiveFilter[]",
      required: true,
      note: {
        cs: "Aktivní filtry: { key, label, onRemove }. Prázdné pole = nevykreslí se nic, ani prázdná řada.",
        en: "The active filters: { key, label, onRemove }. An empty array renders nothing, not even an empty row.",
      },
    },
    {
      name: "label",
      type: "string",
      required: true,
      note: {
        cs: "Jméno řady pro odečítač („Aktivní filtry“), dodané přeložené.",
        en: "The row's name for a screen reader (“Active filters”), supplied translated.",
      },
    },
    {
      name: "onClearAll",
      type: "() => void",
      required: true,
      note: {
        cs: "Zruší všechny filtry naráz. Stav drží volající.",
        en: "Drops every filter at once. The caller holds the state.",
      },
    },
    {
      name: "clearAllLabel",
      type: "string",
      required: true,
      note: {
        cs: "Text akce „Zrušit vše“, dodaný přeložený.",
        en: "Text of the “Clear all” action, supplied translated.",
      },
    },
    {
      name: "removeLabel",
      type: "(item: IngotActiveFilter) => string",
      required: true,
      note: {
        cs: "Jméno křížku u každého chipu („Odebrat: Stav: Zaplaceno“). Funkce, protože text skládá volající ve svém jazyce.",
        en: "Name of each chip's cross (“Remove: Status: Paid”). A function, because the caller composes the text in their language.",
      },
    },
    {
      name: "trailing",
      type: "ReactNode",
      required: false,
      note: {
        cs: "Pravý konec řady — typicky „Uložit jako pohled“.",
        en: "The right end of the row — typically “Save as view”.",
      },
    },
    {
      name: "className",
      type: "string",
      required: false,
      note: {
        cs: "Jen rozvržení — mezery a umístění řady.",
        en: "Layout only — spacing and placement of the row.",
      },
    },
    {
      name: "testId",
      type: "string",
      required: false,
      note: {
        cs: "Kotva pro testy; chipy dostanou `${testId}-${key}`, akce `${testId}-clear`.",
        en: "An anchor for tests; chips get `${testId}-${key}`, the action `${testId}-clear`.",
      },
    },
  ],
  a11y: {
    cs: [
      <>
        Řada je pojmenovaná skupina (<IngotCode>role=&quot;group&quot;</IngotCode> s{" "}
        <IngotCode>label</IngotCode>), takže odečítač ví, že těch pár chipů jsou filtry
        seznamu.
      </>,
      <>
        Každý křížek nese vlastní jméno z <IngotCode>removeLabel</IngotCode>. Osm filtrů
        by jinak nabídlo osm tlačítek „Odebrat“.
      </>,
    ],
    en: [
      <>
        The row is a named group (<IngotCode>role=&quot;group&quot;</IngotCode> with{" "}
        <IngotCode>label</IngotCode>), so a screen reader knows the few chips are the
        list&apos;s filters.
      </>,
      <>
        Every cross carries a name of its own from <IngotCode>removeLabel</IngotCode>.
        Eight filters would otherwise offer eight buttons called “Remove”.
      </>,
    ],
  },
  i18n: {
    cs: [
      <>
        <IngotCode>label</IngotCode>, <IngotCode>clearAllLabel</IngotCode>, text chipů i{" "}
        <IngotCode>removeLabel</IngotCode> dodává volající přeložené — kit vlastní
        jmenný prostor překladů nemá.
      </>,
    ],
    en: [
      <>
        <IngotCode>label</IngotCode>, <IngotCode>clearAllLabel</IngotCode>, the chip
        texts and <IngotCode>removeLabel</IngotCode> arrive translated from the caller —
        the kit has no i18n namespace of its own.
      </>,
    ],
  },
  limits: {
    cs: [
      <>
        Po odebrání chipu se fokus nikam nepřesouvá. Kdo potřebuje vrátit fokus na
        tlačítko filtrů, drží ho volající.
      </>,
    ],
    en: [
      <>
        Removing a chip does not move focus anywhere. A caller that wants focus back on
        the filters button moves it itself.
      </>,
    ],
  },
};

export default body;
