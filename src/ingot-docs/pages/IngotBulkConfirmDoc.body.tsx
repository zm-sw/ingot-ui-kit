import { IngotCode } from "@/ingot";
import type { IngotDocBody } from "@/ingot-docs/types";

const body: IngotDocBody = {
  avoidWhen: {
    cs: [
      <>
        Akce míří na jeden záznam. Na to je <IngotCode>IngotConfirm</IngotCode>.
      </>,
      <>
        Všechny vybrané záznamy se akce účastní a krok je vratný. Pak stačí akce v liště
        hromadných akcí bez dialogu.
      </>,
    ],
    en: [
      <>
        The action targets one record. That is <IngotCode>IngotConfirm</IngotCode>.
      </>,
      <>
        Every selected record takes part and the step is reversible. Then an action in
        the bulk bar without a dialog is enough.
      </>,
    ],
  },
  props: [
    {
      name: "title",
      type: "string",
      required: true,
      note: {
        cs: "Krátký titulek („Poslat do výroby?“), na který míří aria-labelledby.",
        en: 'A short title ("Send to production?") that aria-labelledby points at.',
      },
    },
    {
      name: "description",
      type: "ReactNode",
      required: false,
      note: {
        cs: "Co akce dělá, nad seznamy.",
        en: "What the action does, above the lists.",
      },
    },
    {
      name: "applicable",
      type: "readonly IngotBulkItem[]",
      required: true,
      note: {
        cs: "Záznamy, které se změní. Prázdné pole = potvrzení je zakázané a dialog řekne proč (emptyReason).",
        en: "Records that will change. An empty array disables the confirmation and the dialog says why (emptyReason).",
      },
    },
    {
      name: "skipped",
      type: "readonly IngotBulkSkippedItem[]",
      required: true,
      note: {
        cs: "Záznamy, které se vynechají, každý s důvodem. Prázdné pole sekci nevykreslí.",
        en: "Records that will be skipped, each with its reason. An empty array draws no section.",
      },
    },
    {
      name: "applicableLabel",
      type: "(count: number) => ReactNode",
      required: true,
      note: {
        cs: "Nadpis seznamu změn; funkce, aby volající zvolil tvar množného čísla.",
        en: "Heading of the list of changes; a function, so the caller picks the plural form.",
      },
    },
    {
      name: "skippedLabel",
      type: "(count: number) => ReactNode",
      required: true,
      note: {
        cs: "Nadpis seznamu vynechaných — v dotazu i ve výsledku.",
        en: "Heading of the skipped list — in the question and in the result.",
      },
    },
    {
      name: "moreLabel",
      type: "(count: number) => string",
      required: true,
      note: {
        cs: "Tlačítko, které rozbalí dlouhý seznam: ukáže se prvních 5, zbytek až na klik.",
        en: "The button that unfolds a long list: the first 5 show, the rest on a click.",
      },
    },
    {
      name: "emptyReason",
      type: "ReactNode",
      required: true,
      note: {
        cs: "Proč nejde nic potvrdit, když je applicable prázdné.",
        en: "Why nothing can be confirmed when applicable is empty.",
      },
    },
    {
      name: "confirmLabel",
      type: "string",
      required: true,
      note: { cs: "Přeložené sloveso akce.", en: "The translated verb of the action." },
    },
    {
      name: "cancelLabel",
      type: "string",
      required: true,
      note: { cs: "Přeložené „Zrušit“.", en: 'The translated "Cancel".' },
    },
    {
      name: "closeLabel",
      type: "string",
      required: true,
      note: {
        cs: "Přeložený aria-label křížku v hlavičce.",
        en: "Translated aria-label of the cross in the header.",
      },
    },
    {
      name: "onConfirm",
      type: "() => void | Promise<void>",
      required: true,
      note: {
        cs: "Spustí akci. Dokud vrácený slib běží, dialog je zaneprázdněný: nic ho nezavře a tlačítka nereagují. Odmítnutý slib jen ukončí čekání — chybu hlásí volající.",
        en: "Runs the action. While a returned promise is pending the dialog is busy: nothing closes it and the buttons are inert. A rejected promise only ends the wait — the caller reports the error.",
      },
    },
    {
      name: "onClose",
      type: "() => void",
      required: true,
      note: {
        cs: "Zrušit · ESC · křížek · pozadí · tlačítko výsledku.",
        en: "Cancel · ESC · cross · backdrop · the result's button.",
      },
    },
    {
      name: "tone",
      type: '"neutral" | "danger"',
      required: false,
      note: {
        cs: "danger pro akci, která ničí nebo nejde vzít zpět. Výchozí neutral.",
        en: "danger for an action that destroys or cannot be taken back. Defaults to neutral.",
      },
    },
    {
      name: "busy",
      type: "boolean",
      required: false,
      note: {
        cs: "Zaneprázdněnost zvenčí, pro volajícího, který si požadavek hlídá sám.",
        en: "Busy from outside, for a caller that tracks the request itself.",
      },
    },
    {
      name: "result",
      type: "IngotBulkResult",
      required: false,
      note: {
        cs: "Jakmile je dané, dialog místo dotazu ukáže, co se stalo — v téže skořápce, fokus zůstává.",
        en: "Once set, the dialog shows what happened instead of the question — in the same shell, focus stays.",
      },
    },
    {
      name: "testId",
      type: "string",
      required: false,
      note: {
        cs: "data-testid overlaye; části dostanou -applicable, -skipped, -empty, -confirm, -cancel, -result, -undo, -dismiss.",
        en: "data-testid of the overlay; parts get -applicable, -skipped, -empty, -confirm, -cancel, -result, -undo, -dismiss.",
      },
    },
  ],
  extraProps: [
    {
      name: "IngotBulkItem",
      note: {
        cs: (
          <>
            Prvek pole <IngotCode>applicable</IngotCode>.
          </>
        ),
        en: (
          <>
            An element of the <IngotCode>applicable</IngotCode> array.
          </>
        ),
      },
      props: [
        {
          name: "key",
          type: "string",
          required: true,
          note: { cs: "Klíč záznamu.", en: "Key of the record." },
        },
        {
          name: "label",
          type: "ReactNode",
          required: true,
          note: {
            cs: "Jak se záznam jmenuje („2026-0012“).",
            en: 'What the record is called ("2026-0012").',
          },
        },
        {
          name: "detail",
          type: "ReactNode",
          required: false,
          note: {
            cs: "Co se s ním stane („Zaplaceno → Ve výrobě“).",
            en: 'What will happen to it ("Paid → In production").',
          },
        },
      ],
    },
    {
      name: "IngotBulkSkippedItem",
      note: {
        cs: (
          <>
            Prvek pole <IngotCode>skipped</IngotCode> i{" "}
            <IngotCode>result.skipped</IngotCode>.
          </>
        ),
        en: (
          <>
            An element of <IngotCode>skipped</IngotCode> and{" "}
            <IngotCode>result.skipped</IngotCode>.
          </>
        ),
      },
      props: [
        {
          name: "key",
          type: "string",
          required: true,
          note: { cs: "Klíč záznamu.", en: "Key of the record." },
        },
        {
          name: "label",
          type: "ReactNode",
          required: true,
          note: { cs: "Jak se záznam jmenuje.", en: "What the record is called." },
        },
        {
          name: "reason",
          type: "ReactNode",
          required: true,
          note: {
            cs: "Proč se akce neúčastní — slovy, podle kterých jde jednat.",
            en: "Why it does not take part — in words the operator can act on.",
          },
        },
      ],
    },
    {
      name: "IngotBulkResult",
      note: {
        cs: (
          <>
            Hodnota <IngotCode>result</IngotCode>.
          </>
        ),
        en: (
          <>
            The value of <IngotCode>result</IngotCode>.
          </>
        ),
      },
      props: [
        {
          name: "summary",
          type: "ReactNode",
          required: true,
          note: {
            cs: "Jeden řádek: „3 hotové, 2 vynechané“.",
            en: 'One line: "3 done, 2 skipped".',
          },
        },
        {
          name: "skipped",
          type: "readonly IngotBulkSkippedItem[]",
          required: true,
          note: {
            cs: "Co akce nezměnila a proč; rozbalí se pod souhrnem.",
            en: "What the action did not change and why; unfolds under the summary.",
          },
        },
        {
          name: "dismissLabel",
          type: "string",
          required: true,
          note: {
            cs: "Popisek tlačítka, které dialog zavře.",
            en: "Label of the button that closes the dialog.",
          },
        },
        {
          name: "undo",
          type: "{ label: string; onUndo: () => void }",
          required: false,
          note: { cs: "Vezme celou akci zpět.", en: "Takes the whole action back." },
        },
      ],
    },
  ],
  a11y: {
    cs: [
      <>
        Stojí na <IngotCode>IngotModal</IngotCode>, takže laťku dialogu (past fokusu,
        ESC, zámek posuvu, návrat fokusu) nese skořápka.
      </>,
      <>
        Zakázané potvrzení míří přes <IngotCode>aria-describedby</IngotCode> na důvod,
        proč nejde nic potvrdit.
      </>,
      <>
        Během akce je potvrzovací tlačítko ve stavu načítání a dialog nejde zavřít.
        Výsledek se ukáže v téže skořápce a fokus přejde na jeho tlačítko; souhrn s
        vynechanými záznamy se ohlásí jako upozornění.
      </>,
    ],
    en: [
      <>
        It stands on <IngotCode>IngotModal</IngotCode>, so the shell carries the dialog
        bar (focus trap, ESC, scroll lock, focus return).
      </>,
      <>
        A disabled confirmation points through <IngotCode>aria-describedby</IngotCode>{" "}
        at the reason nothing can be confirmed.
      </>,
      <>
        While the action runs the confirm button shows its loading state and the dialog
        cannot be closed. The result appears in the same shell and focus moves to its
        button; a summary with skipped records is announced as an alert.
      </>,
    ],
  },
  i18n: {
    cs: [
      <>
        Všechny popisky dodává volající přeložené. Ty s počtem jsou funkce, aby šel
        zvolit správný tvar množného čísla.
      </>,
    ],
    en: [
      <>
        The caller supplies every label translated. Those with a count are functions, so
        the right plural form can be chosen.
      </>,
    ],
  },
};

export default body;
