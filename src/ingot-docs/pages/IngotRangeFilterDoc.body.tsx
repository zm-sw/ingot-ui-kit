import { IngotCode } from "@/ingot";
import type { IngotDocBody } from "@/ingot-docs/types";

const body: IngotDocBody = {
  avoidWhen: {
    cs: [
      <>
        Zadává se jedno číslo do formuláře. To je <IngotCode>IngotField</IngotCode> nebo{" "}
        <IngotCode>IngotFieldInput</IngotCode>.
      </>,
      <>
        Rozsah je nad daty. To je <IngotCode>IngotDateRangeFilter</IngotCode> — přináší
        výběr data z prohlížeče a rychlé rozsahy.
      </>,
    ],
    en: [
      <>
        A single number is entered into a form. That is{" "}
        <IngotCode>IngotField</IngotCode> or <IngotCode>IngotFieldInput</IngotCode>.
      </>,
      <>
        The range is over dates. That is <IngotCode>IngotDateRangeFilter</IngotCode> —
        it brings the browser&apos;s date picker and quick ranges.
      </>,
    ],
  },
  props: [
    {
      name: "value",
      type: "{ from?: number; to?: number }",
      required: true,
      note: {
        cs: "Aktuální rozsah. Chybějící mez je otevřená.",
        en: "The current range. A missing bound is open.",
      },
    },
    {
      name: "onChange",
      type: "(next: { from?: number; to?: number }) => void",
      required: true,
      note: {
        cs: "Dostane čísla, ne text polí. Smazané pole je undefined, ne 0.",
        en: "Receives numbers, not the inputs' text. A cleared input is undefined, not 0.",
      },
    },
    {
      name: "fromLabel",
      type: "string",
      required: true,
      note: {
        cs: "Jméno dolního pole pro odečítač („Cena od“), dodané přeložené.",
        en: "Name of the lower input for a screen reader (“Price from”), supplied translated.",
      },
    },
    {
      name: "toLabel",
      type: "string",
      required: true,
      note: {
        cs: "Jméno horního pole („Cena do“), dodané přeložené.",
        en: "Name of the upper input (“Price to”), supplied translated.",
      },
    },
    {
      name: "invalidHint",
      type: "string",
      required: true,
      note: {
        cs: "Nápověda, když je dolní mez nad horní. Ukáže se pod poli a obě pole na ni odkazují.",
        en: "The hint shown when the lower bound is above the upper one. It appears under the inputs and both point to it.",
      },
    },
    {
      name: "unit",
      type: "ReactNode",
      required: false,
      note: {
        cs: "Jednotka v obou polích („Kč“, „kg“), dodaná přeložená.",
        en: "The unit inside both inputs (“CZK”, “kg”), supplied translated.",
      },
    },
    {
      name: "min / max / step",
      type: "number",
      required: false,
      note: {
        cs: "Meze a krok obou polí. Krok je výchozí „any“.",
        en: "Bounds and step of both inputs. The step defaults to “any”.",
      },
    },
    {
      name: "disabled",
      type: "boolean",
      required: false,
      note: { cs: "Zamkne obě pole.", en: "Locks both inputs." },
    },
    {
      name: "ref",
      type: "Ref<HTMLInputElement>",
      required: false,
      note: {
        cs: "Míří na dolní pole — to, které panel filtrů zaměří při otevření.",
        en: "Points at the lower input — the one a filter panel focuses when it opens.",
      },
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
        cs: "Kotva pro testy; pole dostanou `${testId}-from` a `${testId}-to`, nápověda `${testId}-hint`.",
        en: "An anchor for tests; the inputs get `${testId}-from` and `${testId}-to`, the hint `${testId}-hint`.",
      },
    },
  ],
  a11y: {
    cs: [
      <>
        Obě pole mají vlastní jméno (<IngotCode>fromLabel</IngotCode>,{" "}
        <IngotCode>toLabel</IngotCode>); pomlčka mezi nimi je jen kresba a odečítač ji
        nečte.
      </>,
      <>
        Obrácený rozsah se neopravuje — uživatel může být uprostřed psaní. Obě pole se
        označí <IngotCode>aria-invalid</IngotCode> a odkážou na nápovědu přes{" "}
        <IngotCode>aria-describedby</IngotCode>; chyba se nepozná jen barvou.
      </>,
    ],
    en: [
      <>
        Both inputs carry a name of their own (<IngotCode>fromLabel</IngotCode>,{" "}
        <IngotCode>toLabel</IngotCode>); the dash between them is drawing only and a
        screen reader skips it.
      </>,
      <>
        An inverted range is not corrected — the user may be halfway through typing.
        Both inputs are marked <IngotCode>aria-invalid</IngotCode> and point to the hint
        through <IngotCode>aria-describedby</IngotCode>; the error is not told by colour
        alone.
      </>,
    ],
  },
  i18n: {
    cs: [
      <>
        Jména polí, nápověda i jednotka přicházejí přeložené. Formát čísla v poli určuje
        prohlížeč podle jazyka stránky.
      </>,
    ],
    en: [
      <>
        The input names, the hint and the unit arrive translated. The number format
        inside the input is the browser&apos;s, by the page language.
      </>,
    ],
  },
};

export default body;
