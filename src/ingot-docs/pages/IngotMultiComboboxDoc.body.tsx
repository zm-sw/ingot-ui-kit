import { IngotCode } from "@/ingot";
import type { IngotDocBody } from "@/ingot-docs/types";

const body: IngotDocBody = {
  avoidWhen: {
    cs: [
      <>
        Jedna hodnota — to je <IngotCode>IngotCombobox</IngotCode>.
      </>,
      <>
        Pár voleb, které se vejdou na obrazovku — řada{" "}
        <IngotCode>IngotCheckbox</IngotCode> ukáže i to, co vybrané není.
      </>,
      <>
        Na pořadí vybraných záleží — to je <IngotCode>IngotSortableList</IngotCode>.
        Tady je pořadí jen to, v jakém se vybíralo.
      </>,
    ],
    en: [
      <>
        One value — that is <IngotCode>IngotCombobox</IngotCode>.
      </>,
      <>
        A few options that fit on the screen — a row of{" "}
        <IngotCode>IngotCheckbox</IngotCode> also shows what is not chosen.
      </>,
      <>
        The order of the chosen ones matters — that is{" "}
        <IngotCode>IngotSortableList</IngotCode>. Here the order is just the order of
        picking.
      </>,
    ],
  },
  props: [
    {
      name: "options",
      type: "readonly IngotComboboxOption[]",
      required: true,
      note: {
        cs: "Volby — týž typ jako u IngotCombobox, včetně `secondary` a `keywords`.",
        en: "The options — the same type as IngotCombobox's, `secondary` and `keywords` included.",
      },
    },
    {
      name: "values",
      type: "readonly string[]",
      required: true,
      note: {
        cs: "Vybrané hodnoty v pořadí výběru. Řízené zvenčí.",
        en: "The chosen values in the order they were picked. Controlled from outside.",
      },
    },
    {
      name: "onChange",
      type: "(values: string[]) => void",
      required: true,
      note: {
        cs: "Celá nová množina při každém výběru i odebrání.",
        en: "The whole new set on every pick and every removal.",
      },
    },
    {
      name: "label",
      type: "string",
      required: true,
      note: {
        cs: "Přeložený `aria-label` pole i jeho seznamu.",
        en: "The translated `aria-label` of the field and of its list.",
      },
    },
    {
      name: "placeholder",
      type: "string",
      required: false,
      note: {
        cs: "Přeložený text psacího pole za chipy, např. „Přidat…“.",
        en: "The translated placeholder of the typing field after the chips, e.g. “Add…”.",
      },
    },
    {
      name: "removeLabel",
      type: "(label: string) => string",
      required: true,
      note: {
        cs: "Jméno křížku chipu z jeho popisku, např. „Odebrat PPL“.",
        en: "The name of a chip's cross from its label, e.g. “Remove PPL”.",
      },
    },
    {
      name: "disabled",
      type: "boolean",
      required: false,
      note: {
        cs: "Vypnuté pole — nejde psát ani odebírat.",
        en: "A disabled field — neither typing nor removing.",
      },
    },
    {
      name: "className",
      type: "string",
      required: false,
      note: {
        cs: "Jen rozvržení — typicky šířka.",
        en: "Layout only — typically a width.",
      },
    },
    {
      name: "testId",
      type: "string",
      required: false,
      note: {
        cs: "Kotva na obalu. Chip nese `${testId}-chip-${value}`, jeho křížek k tomu `-remove`.",
        en: "An anchor on the wrapper. A chip carries `${testId}-chip-${value}`, its cross `-remove` on top.",
      },
    },
  ],
  a11y: {
    cs: [
      <>
        Psací pole je <IngotCode>role=&quot;combobox&quot;</IngotCode> se stejnou
        klávesnicí jako IngotCombobox: šipky, Home, End, Enter, Escape.
      </>,
      <>
        Backspace v prázdném poli odebere poslední chip. Každý chip má vlastní tlačítko
        s povinným jménem, takže se dá odebrat i bez myši.
      </>,
      <>
        Už vybrané volby se v seznamu nenabízejí — řádek, jehož kliknutí něco ubere, by
        byl překvapení.
      </>,
    ],
    en: [
      <>
        The typing field is <IngotCode>role=&quot;combobox&quot;</IngotCode> with the
        same keyboard as IngotCombobox: arrows, Home, End, Enter, Escape.
      </>,
      <>
        Backspace in an empty field removes the last chip. Each chip has a button of its
        own with a required name, so it can be removed without a mouse.
      </>,
      <>
        Options already chosen are not offered again — a row whose click takes something
        away would be a surprise.
      </>,
    ],
  },
  i18n: {
    cs: [
      <>
        <IngotCode>label</IngotCode>, <IngotCode>placeholder</IngotCode>,{" "}
        <IngotCode>removeLabel</IngotCode> a texty voleb dodává volající přeložené.
      </>,
      <>
        Řádek „žádné shody“ a poznámka o uříznutém seznamu jsou tytéž věty slovníku{" "}
        <IngotCode>IngotProvider</IngotCode> jako u IngotCombobox.
      </>,
    ],
    en: [
      <>
        <IngotCode>label</IngotCode>, <IngotCode>placeholder</IngotCode>,{" "}
        <IngotCode>removeLabel</IngotCode> and the options' texts arrive translated from
        the caller.
      </>,
      <>
        The “no matches” row and the note about the cut list are the same{" "}
        <IngotCode>IngotProvider</IngotCode> dictionary sentences as IngotCombobox's.
      </>,
    ],
  },
  limits: {
    cs: [
      <>
        Odchod z pole nedopsaný text zahodí a nic z něj nevybere — množina, která sama
        přiroste, je horší než zmizelé slovo.
      </>,
      <>Volný text mimo seznam nejde přidat jako nová hodnota.</>,
    ],
    en: [
      <>
        Leaving the field drops a half-typed text and picks nothing from it — a set that
        grows by itself is worse than a word that disappears.
      </>,
      <>Free text outside the list cannot be added as a new value.</>,
    ],
  },
};

export default body;
