import { IngotCode } from "@/ingot";
import type { IngotDocBody } from "@/ingot-docs/types";

const body: IngotDocBody = {
  avoidWhen: {
    cs: [
      <>
        Pořadí je jen zobrazení, ne hodnota — třídění tabulky podle sloupce je{" "}
        <IngotCode>IngotTable</IngotCode>, ne ruční přeskládání.
      </>,
      <>
        Desítky položek. Táhnout řádek přes celou obrazovku nikdo nechce; dlouhý seznam
        potřebuje hledání a pořadí vyjádřené číslem.
      </>,
      <>
        Výběr bez pořadí — množina hodnot je <IngotCode>IngotMultiCombobox</IngotCode>.
      </>,
    ],
    en: [
      <>
        The order is a view, not a value — sorting a table by a column is{" "}
        <IngotCode>IngotTable</IngotCode>, not reordering by hand.
      </>,
      <>
        Dozens of items. Nobody wants to drag a row across the whole screen; a long list
        needs search and an order expressed as a number.
      </>,
      <>
        A choice without an order — a set of values is{" "}
        <IngotCode>IngotMultiCombobox</IngotCode>.
      </>,
    ],
  },
  props: [
    {
      name: "items",
      type: "readonly IngotSortableListItem[]",
      required: true,
      note: {
        cs: "Řádky v aktuálním pořadí. Prázdný seznam nevykreslí nic — prázdný stav patří obrazovce.",
        en: "The rows in their current order. An empty list renders nothing — the empty state belongs to the screen.",
      },
    },
    {
      name: "onChange",
      type: "(values: string[]) => void",
      required: true,
      note: {
        cs: "Celé nové pořadí hodnot — po přesunu i po odebrání. Nic se nepohne, dokud ho volající neuloží.",
        en: "The whole new order of values — after a move and after a removal alike. Nothing moves until the caller stores it.",
      },
    },
    {
      name: "label",
      type: "string",
      required: true,
      note: {
        cs: "Přeložený `aria-label` seznamu.",
        en: "The list's translated `aria-label`.",
      },
    },
    {
      name: "moveLabel",
      type: "(label: string, position: number) => string",
      required: true,
      note: {
        cs: "Jméno úchytu z popisku řádku a jeho pořadí od jedničky, např. „Přesunout PPL (pořadí 1)“.",
        en: "The grip's name from the row's label and its 1-based position, e.g. “Move PPL (position 1)”.",
      },
    },
    {
      name: "removeLabel",
      type: "(label: string) => string",
      required: false,
      note: {
        cs: "Jméno křížku, např. „Odebrat PPL“. Křížek se kreslí jen s ním — seznam, ze kterého se nic neodebírá, ho prostě vynechá. Zamčený řádek křížek nemá.",
        en: "The cross's name, e.g. “Remove PPL”. The cross is drawn only with it — a list that removes nothing leaves it out. A locked row has no cross.",
      },
    },
    {
      name: "onToggleVisible",
      type: "(value: string, visible: boolean) => void",
      required: false,
      note: {
        cs: "Zapne přepínač viditelnosti na každém řádku. Skrytý řádek drží své místo a má tlumený popisek — ne přeškrtnutý.",
        en: "Turns on a visibility switch on every row. A hidden row keeps its place and gets a muted label — not struck through.",
      },
    },
    {
      name: "onTogglePinned",
      type: "(value: string, pinned: boolean) => void",
      required: false,
      note: {
        cs: "Zapne špendlík na každém řádku — tlačítko s aria-pressed.",
        en: "Turns on a pin on every row — a button with aria-pressed.",
      },
    },
    {
      name: "onSelect",
      type: "(value: string) => void",
      required: false,
      note: {
        cs: "Klik na popisek řádku ho vybere k úpravě; zvýraznění kreslí selected na položce.",
        en: "Clicking a row's label selects it for editing; the highlight comes from selected on the item.",
      },
    },
    {
      name: "disabled",
      type: "boolean",
      required: false,
      note: {
        cs: "Pořadí se ukazuje, ale nemění — nejde přesouvat ani odebírat.",
        en: "The order is shown, not edited — no moving, no removing.",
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
        cs: "Kotva na seznamu. Řádek nese `${testId}-item-${value}`, úchyt a křížek k tomu `-move` a `-remove`.",
        en: "An anchor on the list. A row carries `${testId}-item-${value}`, its grip and cross `-move` and `-remove` on top.",
      },
    },
  ],
  extraProps: [
    {
      name: "IngotSortableListItem",
      note: {
        cs: "Jeden řádek, předaný přes `items`.",
        en: "One row, passed through `items`.",
      },
      props: [
        {
          name: "value",
          type: "string",
          required: true,
          note: {
            cs: "Hodnota, která jde do `onChange`. Musí být v seznamu jedinečná.",
            en: "The value handed to `onChange`. Unique within the list.",
          },
        },
        {
          name: "label",
          type: "string",
          required: true,
          note: {
            cs: "Přeložený popisek řádku.",
            en: "The row's translated label.",
          },
        },
        {
          name: "sub",
          type: "ReactNode",
          required: false,
          note: {
            cs: "Druhý řádek pod popiskem, tlumený a zkrácený výpustkou.",
            en: "A second line under the label, muted and cut with an ellipsis.",
          },
        },
        {
          name: "color",
          type: "string",
          required: false,
          note: {
            cs: "Barva malé tečky před popiskem (jakákoli barva CSS).",
            en: "Colour of a small dot before the label (any CSS colour).",
          },
        },
        {
          name: "locked",
          type: "boolean",
          required: false,
          note: {
            cs: "Řádek nejde odebrat ani skrýt; kreslí zámek.",
            en: "The row cannot be removed or hidden; draws a lock.",
          },
        },
        {
          name: "lockedHint",
          type: "string",
          required: false,
          note: {
            cs: "Přeložená nápověda zámku, ukázaná jako tooltip.",
            en: "Translated hint on the lock, shown as its tooltip.",
          },
        },
        {
          name: "lockedOrder",
          type: "boolean",
          required: false,
          note: {
            cs: "Řádek se nehýbe a žádný jiný řádek se přes něj nepřesune.",
            en: "The row does not move, and no other row moves past it.",
          },
        },
        {
          name: "visible",
          type: "boolean",
          required: false,
          note: {
            cs: "Zobrazený nebo skrytý — čte se jen s onToggleVisible. Výchozí true.",
            en: "Shown or hidden — read only with onToggleVisible. Default true.",
          },
        },
        {
          name: "pinned",
          type: "boolean",
          required: false,
          note: {
            cs: "Připnutý — čte se jen s onTogglePinned.",
            en: "Pinned — read only with onTogglePinned.",
          },
        },
        {
          name: "selected",
          type: "boolean",
          required: false,
          note: {
            cs: "Řádek, který se právě upravuje — zvýrazněný a s aria-current.",
            en: "The row being edited — highlighted and carrying aria-current.",
          },
        },
        {
          name: "trailing",
          type: "ReactNode",
          required: false,
          note: {
            cs: "Obsah volajícího na konci řádku, před vlastními tlačítky řádku.",
            en: "Caller's content at the end of the row, before the row's own buttons.",
          },
        },
      ],
    },
  ],
  a11y: {
    cs: [
      <>
        Seznam je <IngotCode>ol</IngotCode> se jménem; pořadí je vidět jako číslo, ne
        jen poloha.
      </>,
      <>
        Klávesnice: na zaměřeném úchytu šipka nahoru a dolů posune řádek o jedno místo a
        ohnisko zůstane na úchytu přesunutého řádku — opakovaný stisk posouvá dál tentýž
        řádek.
      </>,
      <>
        Každý řádek má i viditelná tlačítka nahoru a dolů pro toho, kdo netáhne a o
        šipkách na úchytu neví. Krajní jsou zakázaná a ohnisko po přesunu zůstává na
        tlačítku přesunutého řádku.
      </>,
      <>
        Každý přesun ohlásí živá oblast větou ze slovníku{" "}
        <IngotCode>IngotProvider</IngotCode>. Po odebrání přejde ohnisko na křížek
        sousedního řádku, ne do prázdna.
      </>,
    ],
    en: [
      <>
        The list is a named <IngotCode>ol</IngotCode>; the order is shown as a number,
        not just as a position.
      </>,
      <>
        Keyboard: with the grip focused, the up and down arrows move the row one place
        and focus stays on the moved row's grip — pressing again keeps moving the same
        row.
      </>,
      <>
        Every row also has visible up and down buttons, for anyone who neither drags nor
        knows the grip's arrow keys. The edge ones are disabled, and focus stays on the
        moved row's button.
      </>,
      <>
        Every move is announced by a live region in a sentence from the{" "}
        <IngotCode>IngotProvider</IngotCode> dictionary. After a removal focus goes to
        the neighbouring row's cross, not into nowhere.
      </>,
    ],
  },
  i18n: {
    cs: [
      <>
        <IngotCode>label</IngotCode>, <IngotCode>moveLabel</IngotCode>,{" "}
        <IngotCode>removeLabel</IngotCode> a popisky řádků dodává volající přeložené.
      </>,
      <>
        Ohlášení přesunu je ve slovníku <IngotCode>IngotProvider</IngotCode> se zástupci{" "}
        <IngotCode>{"{label}"}</IngotCode> a <IngotCode>{"{position}"}</IngotCode>; bez
        providera je anglicky. Ve slovníku jsou i jména tlačítek nahoru / dolů,
        přepínače, špendlíku a zámku.
      </>,
    ],
    en: [
      <>
        <IngotCode>label</IngotCode>, <IngotCode>moveLabel</IngotCode>,{" "}
        <IngotCode>removeLabel</IngotCode> and the rows' labels arrive translated from
        the caller.
      </>,
      <>
        The move announcement lives in the <IngotCode>IngotProvider</IngotCode>{" "}
        dictionary with the placeholders <IngotCode>{"{label}"}</IngotCode> and{" "}
        <IngotCode>{"{position}"}</IngotCode>; English without a provider. The names of
        the up / down buttons, the switch, the pin and the lock live there too.
      </>,
    ],
  },
  limits: {
    cs: [
      <>
        Žádné přidávání — nový řádek přidává obrazovka vlastním ovládáním a pošle nové{" "}
        <IngotCode>items</IngotCode>.
      </>,
      <>Tažení nescrolluje stránku na okraji; seznam je krátký schválně.</>,
    ],
    en: [
      <>
        No adding — a new row is added by the screen's own control, which then passes
        new <IngotCode>items</IngotCode>.
      </>,
      <>Dragging does not scroll the page at its edge; the list is short on purpose.</>,
    ],
  },
};

export default body;
