import { IngotCode } from "@/ingot";
import type { IngotDocBody } from "@/ingot-docs/types";

const body: IngotDocBody = {
  avoidWhen: {
    cs: [
      <>
        Zadává se jedno datum do formuláře. To je <IngotCode>IngotField</IngotCode> s{" "}
        <IngotCode>type=&quot;date&quot;</IngotCode>.
      </>,
      <>
        Rozsah je nad číslem. To je <IngotCode>IngotRangeFilter</IngotCode>.
      </>,
    ],
    en: [
      <>
        A single date is entered into a form. That is <IngotCode>IngotField</IngotCode>{" "}
        with <IngotCode>type=&quot;date&quot;</IngotCode>.
      </>,
      <>
        The range is over a number. That is <IngotCode>IngotRangeFilter</IngotCode>.
      </>,
    ],
  },
  props: [
    {
      name: "value",
      type: "{ from?: string; to?: string }",
      required: true,
      note: {
        cs: "Aktuální rozsah jako ISO data (2026-12-17). Chybějící mez je otevřená.",
        en: "The current range as ISO dates (2026-12-17). A missing bound is open.",
      },
    },
    {
      name: "onChange",
      type: "(next: { from?: string; to?: string }) => void",
      required: true,
      note: {
        cs: "Dostane ISO data. Smazané pole je undefined.",
        en: "Receives ISO dates. A cleared input is undefined.",
      },
    },
    {
      name: "fromLabel",
      type: "string",
      required: true,
      note: {
        cs: "Jméno prvního pole pro odečítač („Vytvořeno od“), dodané přeložené.",
        en: "Name of the first input for a screen reader (“Created from”), supplied translated.",
      },
    },
    {
      name: "toLabel",
      type: "string",
      required: true,
      note: {
        cs: "Jméno druhého pole („Vytvořeno do“), dodané přeložené.",
        en: "Name of the second input (“Created to”), supplied translated.",
      },
    },
    {
      name: "presets",
      type: "readonly { key; label; range: () => { from; to } }[]",
      required: false,
      note: {
        cs: "Rychlé rozsahy jako chipy nad poli. range() počítá volající v okamžiku kliknutí; aktivní je ten, jehož rozsah se rovná hodnotě. Druhý klik na aktivní rozsah ho zruší.",
        en: "Quick ranges as chips above the inputs. The caller computes range() at the moment of the click; the active one is the one whose range equals the value. Pressing the active one again clears it.",
      },
    },
    {
      name: "presetsLabel",
      type: "string",
      required: false,
      note: {
        cs: "Povinné s presets. Jméno řady rychlých rozsahů („Rychlé rozsahy“).",
        en: "Required alongside presets. Name of the row of quick ranges (“Quick ranges”).",
      },
    },
    {
      name: "disabled",
      type: "boolean",
      required: false,
      note: {
        cs: "Zamkne pole i rychlé rozsahy.",
        en: "Locks the inputs and the quick ranges.",
      },
    },
    {
      name: "ref",
      type: "Ref<HTMLInputElement>",
      required: false,
      note: { cs: "Míří na první pole.", en: "Points at the first input." },
    },
    {
      name: "className",
      type: "string",
      required: false,
      note: {
        cs: "Jen rozvržení — šířka a umístění.",
        en: "Layout only — width and placement.",
      },
    },
    {
      name: "testId",
      type: "string",
      required: false,
      note: {
        cs: "Kotva pro testy; pole dostanou `${testId}-from` / `${testId}-to`, rozsahy `${testId}-preset-${key}`.",
        en: "An anchor for tests; the inputs get `${testId}-from` / `${testId}-to`, the presets `${testId}-preset-${key}`.",
      },
    },
  ],
  a11y: {
    cs: [
      <>
        Rychlé rozsahy jsou přepínací chipy v pojmenované skupině; aktivní nese{" "}
        <IngotCode>aria-pressed</IngotCode>, takže odečítač řekne, které období platí.
      </>,
      <>
        Pole jsou nativní <IngotCode>input type=&quot;date&quot;</IngotCode>: výběr
        data, ovládání klávesnicí i pořadí dne a měsíce dodá prohlížeč. Každá mez omezí
        druhou přes <IngotCode>min</IngotCode> / <IngotCode>max</IngotCode>.
      </>,
    ],
    en: [
      <>
        Quick ranges are toggle chips in a named group; the active one carries{" "}
        <IngotCode>aria-pressed</IngotCode>, so a screen reader says which period
        applies.
      </>,
      <>
        The inputs are native <IngotCode>input type=&quot;date&quot;</IngotCode>: the
        browser brings the picker, the keyboard handling and the order of day and month.
        Each bound limits the other through <IngotCode>min</IngotCode> /{" "}
        <IngotCode>max</IngotCode>.
      </>,
    ],
  },
  i18n: {
    cs: [
      <>
        Kit nepočítá žádné datum. Co je „tento týden“ — první den týdne, časové pásmo —
        a jak se to jmenuje, určuje volající v <IngotCode>presets</IngotCode>.
      </>,
    ],
    en: [
      <>
        The kit computes no date. What “this week” is — the first day of the week, the
        time zone — and what it is called is the caller&apos;s, in{" "}
        <IngotCode>presets</IngotCode>.
      </>,
    ],
  },
};

export default body;
