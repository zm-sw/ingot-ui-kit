import { IngotCode } from "@/ingot";
import type { IngotDocBody } from "@/ingot-docs/types";

const body: IngotDocBody = {
  avoidWhen: {
    cs: [
      <>
        Data nejsou mřížka. Dvojice „popisek — hodnota“ u jednoho záznamu je definiční
        seznam, ne tabulka; odečítač by ohlašoval souřadnice, které nikam nevedou.
      </>,
      <>
        Rozvržení je mřížka jen vizuálně (dlaždice, karty vedle sebe). Na to je CSS grid
        — <IngotCode>&lt;table&gt;</IngotCode> tomu dává význam, který nemá.
      </>,
      <>
        Potřebuješ něco z výčtu „co první verze neumí“ níž a nemůžeš na to počkat.
        Konverze, která by byla UX regrese, je důvod tabulku nepoužít — ne důvod si ji
        obejít.
      </>,
    ],
    en: [
      <>
        The data is not a grid. Label–value pairs for a single record are a description
        list, not a table; a screen reader would announce coordinates that lead nowhere.
      </>,
      <>
        The layout is a grid only visually (tiles, cards side by side). That is CSS grid
        — a <IngotCode>&lt;table&gt;</IngotCode> gives it meaning it does not have.
      </>,
      <>
        You need something from "what the first version cannot do" below and cannot wait
        for it. A conversion that would be a UX regression is a reason not to use the
        table — not a reason to work around it.
      </>,
    ],
  },
  props: [
    {
      name: "columns",
      type: "readonly IngotColumn<Row>[]",
      required: true,
      note: {
        cs: "Sloupce jako data — přidání sloupce nerozejde colSpan. Vlastnosti sloupce viz tabulka níž.",
        en: "Columns as data — adding one cannot break colSpan. Column properties are in the table below.",
      },
    },
    {
      name: "rows",
      type: "readonly Row[]",
      required: true,
      note: {
        cs: "Právě vykreslovaná stránka dat.",
        en: "The page of data currently being rendered.",
      },
    },
    {
      name: "rowKey",
      type: "(row: Row) => string",
      required: true,
      note: { cs: "Stabilní identita řádku.", en: "Stable row identity." },
    },
    {
      name: "empty",
      type: "ReactNode",
      required: false,
      note: {
        cs: "Co ukázat místo řádků — typicky IngotEmptyState.",
        en: "What to show instead of rows — typically IngotEmptyState.",
      },
    },
    {
      name: "loading",
      type: "boolean",
      required: false,
      note: {
        cs: "Tabulka dostane aria-busy a jeden role=status řádek.",
        en: "The table gets aria-busy and a single role=status row.",
      },
    },
    {
      name: "loadingLabel",
      type: "string",
      required: false,
      note: {
        cs: "Přeložené „Načítám…“. Povinné, když loading může nastat.",
        en: 'Translated "Loading…". Required once loading can happen.',
      },
    },
    {
      name: "actions",
      type: "(row: Row) => ReactNode",
      required: false,
      note: {
        cs: "Řádkové akce; přidá poslední sloupec.",
        en: "Row actions; adds a trailing column.",
      },
    },
    {
      name: "actionsLabel",
      type: "string",
      required: false,
      note: {
        cs: "Záhlaví sloupce akcí — jen pro odečítač.",
        en: "Header of the actions column — for screen readers only.",
      },
    },
    {
      name: "caption",
      type: "string",
      required: false,
      note: {
        cs: "Popis tabulky pro odečítač, vykreslený mimo obraz.",
        en: "Table description for screen readers, rendered off-screen.",
      },
    },
    {
      name: "stickyHeader",
      type: "boolean",
      required: false,
      note: {
        cs: "Záhlaví zůstane viditelné ve scrollboxu s omezenou výškou.",
        en: "Keeps the header visible inside a height-constrained scroll box.",
      },
    },
    {
      name: "density",
      type: '"default" | "compact"',
      required: false,
      note: {
        cs: "compact stáhne padding buňky na 8px — když se řádky na obrazovku počítají.",
        en: "compact tightens cell padding to 8px — for screens where rows per screen matter.",
      },
    },
    {
      name: "sort",
      type: "IngotSort",
      required: false,
      note: {
        cs: "Aktuální řazení {key, dir}. Tabulka data neřadí — pořadí určuje pole rows.",
        en: "The current sort {key, dir}. The table never sorts — the order is whatever rows holds.",
      },
    },
    {
      name: "onSortChange",
      type: "(sort: IngotSort) => void",
      required: false,
      note: {
        cs: "Klik na řaditelnou hlavičku: neaktivní → asc, asc ↔ desc.",
        en: "Click on a sortable header: inactive → asc, asc ↔ desc.",
      },
    },
    {
      name: "sorts",
      type: "readonly IngotSort[]",
      required: false,
      note: {
        cs: "Víc klíčů řazení, primární první — vícesloupcová podoba sort. Má přednost před sort. Tabulka ho jen kreslí: s víc než jedním klíčem nese každá řazená hlavička své pořadí (1, 2…).",
        en: "Several sort keys, primary first — the multi-column form of sort. Wins over sort. The table only draws it: with more than one key every sorted header shows its place (1, 2…).",
      },
    },
    {
      name: "onSortsChange",
      type: "(sorts: IngotSort[]) => void",
      required: false,
      note: {
        cs: "Zapne vícesloupcové řazení. Obyčejný klik řadí jen podle sloupce; Shift+klik nebo „Přidat jako další řazení“ v menu sloupce ho přidá na konec, vzestupný klíč otočí na sestupný a sestupný odebere. onSortChange, je-li zadaný, dál slyší každý obyčejný klik.",
        en: "Turns on multi-column sort. A plain click sorts by that column alone; Shift+click or “Add as next sort” in the column menu appends it, flips an ascending key to descending and drops a descending one. onSortChange, when given, still hears every plain click.",
      },
    },
    {
      name: "selectedKeys",
      type: "ReadonlySet<string>",
      required: false,
      note: {
        cs: "Klíče vybraných řádků (rowKey). Spolu s onSelectedKeysChange zapne checkbox sloupec.",
        en: "Keys of the selected rows (rowKey). Together with onSelectedKeysChange it enables the checkbox column.",
      },
    },
    {
      name: "onSelectedKeysChange",
      type: "(keys: ReadonlySet<string>) => void",
      required: false,
      note: {
        cs: "Nová množina po každé změně výběru — řádek i vybrat/zrušit vše.",
        en: "The new set after every selection change — a row as well as select/clear all.",
      },
    },
    {
      name: "selectAllLabel",
      type: "string",
      required: false,
      note: {
        cs: "Přeložený popisek checkboxu „vybrat vše“ v hlavičce.",
        en: 'Translated label of the "select all" checkbox in the header.',
      },
    },
    {
      name: "selectRowLabel",
      type: "(row: Row) => string",
      required: false,
      note: {
        cs: "Přeložený popisek checkboxu řádku („Vybrat {název}“).",
        en: 'Translated label of a row checkbox ("Select {name}").',
      },
    },
    {
      name: "bulkbar",
      type: "ReactNode",
      required: false,
      note: {
        cs: "Pruh hromadných akcí nad tabulkou; ukáže se jen s neprázdným výběrem.",
        en: "The bulk-action bar above the table; shown only while the selection is non-empty.",
      },
    },
    {
      name: "selectAllMatching",
      type: "IngotTableSelectAllMatching",
      required: false,
      note: {
        cs: "Nabídka „vybrat všech N odpovídajících“ v pruhu hromadných akcí. Ukáže se, když jsou vybrané všechny řádky na obrazovce a total je větší než jejich počet; po selected: true ukáže stav a tlačítko, které výběr zruší. Celý výběr drží volající.",
        en: "The “select all N matching” offer in the bulk bar. Shown once every row on screen is selected and total is larger than their count; with selected: true it shows that state and a button that clears it. The caller owns the whole selection.",
      },
    },
    {
      name: "toolbar",
      type: "ReactNode",
      required: false,
      note: {
        cs: "Filtry nad tabulkou, uvnitř jejího rámečku. Zapne rámeček.",
        en: "Filters above the table, inside its frame. Turns the frame on.",
      },
    },
    {
      name: "footer",
      type: "ReactNode",
      required: false,
      note: {
        cs: "Začátek patičky — typicky počet („36 z 36 článků“). Zapne rámeček.",
        en: "Start of the footer — typically the count (“36 of 36 articles”). Turns the frame on.",
      },
    },
    {
      name: "footerEnd",
      type: "ReactNode",
      required: false,
      note: {
        cs: "Konec patičky — typicky IngotPagination. Zapne rámeček.",
        en: "End of the footer — typically IngotPagination. Turns the frame on.",
      },
    },
    {
      name: "groupBy",
      type: "(row: Row) => string",
      required: false,
      note: {
        cs: "Klíč skupiny řádku. Po sobě jdoucí řádky se stejným klíčem dostanou společný řádek sekce; pořadí určuje rows, tabulka nepřeskupuje.",
        en: "A row's group key. Consecutive rows with the same key share one section row; the order of rows decides, the table does not regroup.",
      },
    },
    {
      name: "groupHeader",
      type: "(key: string, rows: readonly Row[]) => ReactNode",
      required: false,
      note: {
        cs: "Obsah řádku sekce — přeložený název a počet skládá volající. Bez něj se neseskupuje.",
        en: "Content of the section row — the caller composes the translated name and count. Without it nothing is grouped.",
      },
    },
    {
      name: "layout",
      type: "IngotTableLayout",
      required: false,
      note: {
        cs: "Jak si uživatel sloupce uspořádal: pořadí, skryté sloupce, šířky a připnuté sloupce. Čte se obranně — rozložení uložené pro starší sadu sloupců tabulku nerozbije. Připnuté sloupce drží při posunu do strany u levého okraje, v pořadí rozložení za checkboxem výběru, s oddělovačem za posledním; jen s onLayoutChange.",
        en: "How the user arranged the columns: order, hidden columns, widths and pinned columns. Read defensively — a layout stored for an older set of columns cannot break the table. Pinned columns stick to the left edge while the table scrolls sideways, in layout order after the selection checkbox, with a divider after the last; only with onLayoutChange.",
      },
    },
    {
      name: "onLayoutChange",
      type: "(layout: IngotTableLayout) => void",
      required: false,
      note: {
        cs: "Zapne uspořádávání: výběr sloupců na konci záhlaví (seznam, který jde přeřadit, s přepínačem viditelnosti a špendlíkem), menu u každého sloupce (i připnout / odepnout), změnu šířky a přetahování hlaviček. Uložit rozložení je věc volajícího.",
        en: "Turns on arranging: the column picker at the end of the header (a reorderable list with a visibility switch and a pin), a menu on every column (pin / unpin included), resizing and dragging headers. Storing the layout is the caller's.",
      },
    },
    {
      name: "onLayoutReset",
      type: "() => void",
      required: false,
      note: {
        cs: "Ukáže ve výběru sloupců „Obnovit výchozí“ — volající zahodí uložené rozložení.",
        en: "Shows “Reset to default” in the column picker — the caller drops the stored layout.",
      },
    },
    {
      name: "keyboard",
      type: "boolean",
      required: false,
      note: {
        cs: "Chůze po řádcích klávesnicí, když má fokus posuvná schránka: J/K pohyb, X výběr, Enter otevřít. S patičkou vypíše zkratky. Se stickyHeader nefunguje.",
        en: "Walking the rows with the keyboard while the scroll box has focus: J/K move, X select, Enter open. With a footer it prints the shortcuts. Does nothing with stickyHeader.",
      },
    },
    {
      name: "onRowOpen",
      type: "(row: Row) => void",
      required: false,
      note: {
        cs: "Enter na aktivním řádku.",
        en: "Enter on the active row.",
      },
    },
    {
      name: "rowClassName",
      type: "(row: Row) => string | undefined",
      required: false,
      note: {
        cs: "Stav celého řádku (nevybratelný, zvýrazněný), ne styl po buňkách.",
        en: "Whole-row state (not selectable, highlighted), not per-cell styling.",
      },
    },
    {
      name: "rowDetail",
      type: "(row: Row) => ReactNode",
      required: false,
      note: {
        cs: "Detail řádku v řádku přes celou šířku přímo pod ním; null = zavřený. Co je otevřené, drží volající — tlačítko s aria-expanded patří do buňky.",
        en: "A row's detail in a full-width row directly under it; null = closed. The caller owns what is open — the toggle with aria-expanded belongs in a cell.",
      },
    },
    {
      name: "className",
      type: "string",
      required: false,
      note: {
        cs: "Průchozí třída tabulky, typicky min-w-[40rem].",
        en: "Pass-through class on the table, typically min-w-[40rem].",
      },
    },
    {
      name: "rowTestId",
      type: "(row: Row) => string",
      required: false,
      note: {
        cs: "data-testid řádku — E2E na něm na některých stránkách visí.",
        en: "data-testid of a row — some screens' end-to-end tests hang off it.",
      },
    },
    {
      name: "testId",
      type: "string",
      required: false,
      note: { cs: "data-testid tabulky.", en: "data-testid of the table." },
    },
  ],
  extraProps: [
    {
      name: "IngotColumn<Row>",
      note: {
        cs: (
          <>
            Jeden prvek pole <IngotCode>columns</IngotCode>. Sloupec se nastavuje tady,
            ne na tabulce — proto by z tabulky vlastností výš jinak zbyl jediný řádek.
          </>
        ),
        en: (
          <>
            One entry of the <IngotCode>columns</IngotCode> array. A column is
            configured here, not on the table — which is why the property table above
            would otherwise collapse to a single row.
          </>
        ),
      },
      props: [
        {
          name: "key",
          type: "string",
          required: true,
          note: {
            cs: "Stabilní klíč sloupce (React key), ne popisek.",
            en: "Stable column key (the React key), not a label.",
          },
        },
        {
          name: "header",
          type: "ReactNode",
          required: true,
          note: {
            cs: "Záhlaví sloupce — už přeložené.",
            en: "Column header — already translated.",
          },
        },
        {
          name: "cell",
          type: "(row: Row, index: number) => ReactNode",
          required: true,
          note: {
            cs: "Obsah buňky. index je pořadí v právě vykreslované stránce dat.",
            en: "Cell contents. index is the position within the page of data being rendered.",
          },
        },
        {
          name: "align",
          type: '"start" | "end"',
          required: false,
          note: {
            cs: '"end" = číselný sloupec: doprava a tabular-nums.',
            en: '"end" = numeric column: right-aligned and tabular-nums.',
          },
        },
        {
          name: "cellClassName",
          type: "string",
          required: false,
          note: {
            cs: "Šířka a zalomení musí sedět na <td>, ne na obalu uvnitř něj.",
            en: "Width and wrapping must sit on the <td>, not on a wrapper inside it.",
          },
        },
        {
          name: "sortable",
          type: "boolean",
          required: false,
          note: {
            cs: "Hlavička se stane tlačítkem. Bez sort + onSortChange na tabulce se ignoruje.",
            en: "The header becomes a button. Ignored without sort + onSortChange on the table.",
          },
        },
        {
          name: "label",
          type: "string",
          required: false,
          note: {
            cs: "Jméno sloupce jako text pro výběr sloupců a menu sloupce — potřeba, jen když header není řetězec.",
            en: "The column's name as text, for the column picker and the column menu — needed only when header is not a string.",
          },
        },
        {
          name: "hideable",
          type: "boolean",
          required: false,
          note: {
            cs: "false nechá sloupec vidět, ať uživatelské rozložení říká cokoli — sloupec, který záznam pojmenovává.",
            en: "false keeps the column visible whatever the user's layout says — the column that names the record.",
          },
        },
        {
          name: "filter",
          type: "ReactNode",
          required: false,
          note: {
            cs: "Filtr sloupce, otevíraný z jeho menu — ovládací prvek volajícího napojený na jeho stav filtru. Tabulka sama nefiltruje.",
            en: "The column's filter, opened from its menu — the caller's control wired to the caller's filter state. The table does not filter.",
          },
        },
        {
          name: "filterActive",
          type: "boolean",
          required: false,
          note: {
            cs: "Filtr právě zužuje řádky — tlačítko menu nese tečku.",
            en: "The filter currently narrows the rows — the menu button carries a dot.",
          },
        },
      ],
    },
    {
      name: "IngotTableSelectAllMatching",
      note: {
        cs: "Nabídka předaná přes selectAllMatching. Všechny texty jsou povinné — tabulka o nich jen rozhoduje, kdy je ukázat.",
        en: "The offer passed through selectAllMatching. Every text is required — the table only decides when to show them.",
      },
      props: [
        {
          name: "total",
          type: "number",
          required: true,
          note: {
            cs: "Kolik záznamů odpovídá filtrům napříč stránkami.",
            en: "How many records match the filters, across all pages.",
          },
        },
        {
          name: "selected",
          type: "boolean",
          required: true,
          note: {
            cs: "Volající vybral všechny odpovídající záznamy, ne jen řádky na obrazovce.",
            en: "The caller has selected every matching record, not only the rows on screen.",
          },
        },
        {
          name: "onSelect",
          type: "() => void",
          required: true,
          note: {
            cs: "Klik na „vybrat všech N odpovídajících“.",
            en: "“Select all N matching” was pressed.",
          },
        },
        {
          name: "onClear",
          type: "() => void",
          required: true,
          note: {
            cs: "Zrušit celý výběr.",
            en: "Drop the whole selection.",
          },
        },
        {
          name: "selectLabel",
          type: "(total: number) => string",
          required: true,
          note: {
            cs: "Text tlačítka nabídky.",
            en: "The offer's button text.",
          },
        },
        {
          name: "selectedLabel",
          type: "(total: number) => string",
          required: true,
          note: {
            cs: "Text stavu po výběru.",
            en: "The text of the selected state.",
          },
        },
        {
          name: "clearLabel",
          type: "string",
          required: true,
          note: {
            cs: "Text tlačítka, které výběr zruší.",
            en: "The text of the button that clears the selection.",
          },
        },
      ],
    },
  ],
  a11y: {
    cs: [
      <>
        Tabulka sedí ve schránce, která se posouvá do stran, a ta schránka je{" "}
        <IngotCode>tabIndex=0</IngotCode> — obsah, který jde odrolovat jen taháním myší,
        je obsah, ke kterému se klávesnice nedostane. Když má tabulka{" "}
        <IngotCode>caption</IngotCode>, je schránka pojmenovaný{" "}
        <IngotCode>region</IngotCode>; bez něj zůstane nepojmenovaná, protože přistát na
        „regionu“, který o sobě nic neříká, je horší než přistát v obyčejném posuvném
        boxu.
      </>,
      <>
        Záhlaví staví primitivum: každá hlavička je{" "}
        <IngotCode>&lt;th scope=&quot;col&quot;&gt;</IngotCode>. Ruční{" "}
        <IngotCode>&lt;thead&gt;</IngotCode> ten <IngotCode>scope</IngotCode> většinou
        nemá, a bez něj odečítač neví, ke kterému sloupci buňka patří.
      </>,
      <>
        <IngotCode>colSpan</IngotCode> prázdného a načítacího řádku se{" "}
        <strong>počítá</strong> ze sloupců a případného sloupce akcí. Ruční tabulky ho
        mají natvrdo a přidání sloupce jim ho tiše rozejde.
      </>,
      <>
        Řádkové akce se <strong>neschovávají za hover</strong>. Vzor{" "}
        <IngotCode>opacity-0 group-hover:…</IngotCode> je pro klávesnici i dotyk past;
        primitivum ho nedělá.
      </>,
      <>
        <IngotCode>loading</IngotCode> nasadí na tabulku{" "}
        <IngotCode>aria-busy</IngotCode> a jeden{" "}
        <IngotCode>role=&quot;status&quot;</IngotCode> řádek, takže se ohlásí jednou —
        ne jednou za buňku.
      </>,
      <>
        <IngotCode>caption</IngotCode> se vykresluje mimo obraz: čte ho odečítač, aniž
        by nad tabulkou přibyl nadpis, který návrh nepočítal.
      </>,
      <>
        Všechno, co jde myší, jde i klávesnicí: přesun sloupce má v menu sloupce položky
        „doleva / doprava“, úchyt šířky je zaměřitelný oddělovač, který se posouvá
        šipkami, a řádky se procházejí z posuvné schránky klávesami J/K s{" "}
        <IngotCode>aria-activedescendant</IngotCode>.
      </>,
      <>
        Seřazený sloupec nese <IngotCode>aria-sort</IngotCode> a řaditelná hlavička je
        tlačítko — klávesnice řadí stejně jako myš. Šipka v hlavičce je jen dekor; stav
        čte odečítač z atributu.
      </>,
      <>
        Při řazení podle víc sloupců nese <IngotCode>aria-sort</IngotCode> jen primární
        sloupec — ARIA ho dovoluje jen jeden na tabulku. Další klíč přidá klávesnice
        položkou „Přidat jako další řazení“ v menu sloupce, ne jen Shift+klikem.
      </>,
      <>
        Vybraný řádek nese <IngotCode>aria-selected</IngotCode> a checkbox v hlavičce
        umí i částečný stav (indeterminate), když je vybraná jen část řádků.
      </>,
    ],
    en: [
      <>
        The table sits in a box that scrolls sideways, and that box is{" "}
        <IngotCode>tabIndex=0</IngotCode> — content that can only be scrolled by
        dragging with a mouse is content a keyboard cannot reach. With a{" "}
        <IngotCode>caption</IngotCode> the box is a named <IngotCode>region</IngotCode>;
        without one it stays unnamed, because landing on a "region" that says nothing
        about itself is worse than landing on a plain scrollable box.
      </>,
      <>
        The primitive builds the header: every heading is a{" "}
        <IngotCode>&lt;th scope=&quot;col&quot;&gt;</IngotCode>. A hand-rolled{" "}
        <IngotCode>&lt;thead&gt;</IngotCode> usually lacks that{" "}
        <IngotCode>scope</IngotCode>, and without it a screen reader cannot tell which
        column a cell belongs to.
      </>,
      <>
        The <IngotCode>colSpan</IngotCode> of the empty and loading rows is{" "}
        <strong>computed</strong> from the columns plus the actions column, if any.
        Hand-rolled tables hard-code it, and adding a column breaks it silently.
      </>,
      <>
        Row actions are <strong>not hidden behind hover</strong>. The{" "}
        <IngotCode>opacity-0 group-hover:…</IngotCode> pattern is a trap for keyboard
        and touch alike; the primitive does not do it.
      </>,
      <>
        <IngotCode>loading</IngotCode> puts <IngotCode>aria-busy</IngotCode> on the
        table and a single <IngotCode>role=&quot;status&quot;</IngotCode> row, so it is
        announced once — not once per cell.
      </>,
      <>
        <IngotCode>caption</IngotCode> is rendered off-screen: a screen reader reads it
        without adding a heading above the table that the design did not plan for.
      </>,
      <>
        Whatever the mouse can do, the keyboard can: moving a column has “left / right”
        items in the column menu, the resize handle is a focusable separator moved with
        the arrow keys, and rows are walked from the scroll box with J/K and{" "}
        <IngotCode>aria-activedescendant</IngotCode>.
      </>,
      <>
        The sorted column carries <IngotCode>aria-sort</IngotCode> and a sortable header
        is a button — the keyboard sorts the same way the mouse does. The arrow in the
        header is decoration; a screen reader reads the state from the attribute.
      </>,
      <>
        With several sort keys only the primary column carries{" "}
        <IngotCode>aria-sort</IngotCode> — ARIA allows one per table. The keyboard adds
        a key through “Add as next sort” in the column menu, not only through
        Shift+click.
      </>,
      <>
        A selected row carries <IngotCode>aria-selected</IngotCode> and the header
        checkbox knows the partial (indeterminate) state for when only some rows are
        selected.
      </>,
    ],
  },
  i18n: {
    cs: [
      <>
        <IngotCode>header</IngotCode> každého sloupce, <IngotCode>caption</IngotCode>,{" "}
        <IngotCode>actionsLabel</IngotCode> a <IngotCode>loadingLabel</IngotCode> —
        všechno už přeložené od volajícího.
      </>,
      <>
        <IngotCode>loadingLabel</IngotCode> je nepovinný jen typově. Jakmile může nastat{" "}
        <IngotCode>loading</IngotCode>, je bez něj hlášení prázdné.
      </>,
      <>
        Obsah prázdného stavu překládá volající u <IngotCode>IngotEmptyState</IngotCode>
        , ne tabulka.
      </>,
      <>
        <IngotCode>selectAllLabel</IngotCode> a <IngotCode>selectRowLabel</IngotCode>{" "}
        pojmenují checkboxy pro odečítač; obsah <IngotCode>bulkbar</IngotCode> („3
        vybrané“ a tlačítka) skládá volající — jen on umí počet vyskloňovat.
      </>,
      <>
        Texty <IngotCode>selectAllMatching</IngotCode> dodává volající přeložené;
        položky menu a výběru sloupců (další řazení, připnout, přesunout, zámek) jsou ve
        slovníku <IngotCode>IngotProvider</IngotCode>.
      </>,
    ],
    en: [
      <>
        Every column's <IngotCode>header</IngotCode>, plus{" "}
        <IngotCode>caption</IngotCode>, <IngotCode>actionsLabel</IngotCode> and{" "}
        <IngotCode>loadingLabel</IngotCode> — all translated by the caller.
      </>,
      <>
        <IngotCode>loadingLabel</IngotCode> is optional only in the type. Once{" "}
        <IngotCode>loading</IngotCode> can occur, the announcement is empty without it.
      </>,
      <>
        The empty state's text is translated by the caller at{" "}
        <IngotCode>IngotEmptyState</IngotCode>, not by the table.
      </>,
      <>
        <IngotCode>selectAllLabel</IngotCode> and <IngotCode>selectRowLabel</IngotCode>{" "}
        name the checkboxes for screen readers; the <IngotCode>bulkbar</IngotCode>{" "}
        content ("3 selected" plus buttons) is composed by the caller — only the caller
        can pluralise the count.
      </>,
      <>
        The <IngotCode>selectAllMatching</IngotCode> texts arrive translated from the
        caller; the column menu and picker items (next sort, pin, move, lock) live in
        the <IngotCode>IngotProvider</IngotCode> dictionary.
      </>,
    ],
  },
  limits: {
    cs: [
      <>
        <strong>
          Se `stickyHeader` si tabulka vlastní posuvnou schránku nekreslí.
        </strong>{" "}
        Jakákoli schránka mezi rolovací plochou a přilepeným záhlavím ho odlepí —
        změřeno v prohlížeči, s <IngotCode>clip</IngotCode> i s{" "}
        <IngotCode>auto</IngotCode>, takže kombinace, která dá obojí, není. Nic tím
        neztratíš: přilepené záhlaví funguje jen tehdy, když tabulku už obalil volající
        (<IngotCode>max-h-* overflow-y-auto</IngotCode>), a schránka, která roluje
        svisle, roluje i vodorovně.
      </>,
      <>
        <strong>Na úzké obrazovce se posouvá, sloupce se samy neschovávají.</strong>{" "}
        Skrýt sloupec smí jen uživatel, výběrem sloupců — a pak ví, že tam je a jak si
        ho vrátit. Sloupec, který by zmizel sám podle šířky obrazovky, by čtenáři
        zatajil data, o kterých neví. Posun do strany ukáže všechno a je to to, co od
        široké tabulky na telefonu člověk čeká.
      </>,
      <>
        <strong>Řazení dat.</strong> Tabulka kreslí jen stav: pořadí určuje pole{" "}
        <IngotCode>rows</IngotCode> a řadí volající nebo server. Klientský fallback by
        nad stránkovanými daty tiše lhal o celku.
      </>,
      <>
        <strong>Stránkování.</strong> Není prop tabulky — je to samostatné{" "}
        <IngotCode>IngotPagination</IngotCode> a stav stránky drží volající, stejně jako
        výběr a řazení. Tabulka mu jen dá místo: <IngotCode>footerEnd</IngotCode> ho
        posadí do patičky vedle počtu.
      </>,
      <>
        <strong>Virtualizace.</strong> Vykreslí se všechny řádky, které dostane.
      </>,
      <>
        <strong>Připnuté sloupce a barva řádku.</strong> Připnutá buňka má neprůhledné
        pozadí plochy (nebo výběru), aby pod ní neprosvítaly odrolované buňky — pozadí z{" "}
        <IngotCode>rowClassName</IngotCode> se na ni nepropíše.
      </>,
      <>
        <strong>Inline edit.</strong> Buňka je výstup; úprava patří do dialogu nebo na
        detail.
      </>,
      <>
        Zbylé schopnosti přibudou, až si o ně řekne konkrétní obrazovka. Schopnost bez
        konzumenta je nezapojený slib — a u tabulky, na které visí desítky obrazovek, se
        špatný návrh bere zpátky nejdráž.
      </>,
    ],
    en: [
      <>
        <strong>With `stickyHeader` the table draws no scroll box of its own.</strong>{" "}
        Any box between the scrollport and a sticky header stops it sticking — measured
        in a browser, with <IngotCode>clip</IngotCode> as well as{" "}
        <IngotCode>auto</IngotCode>, so there is no combination that gives both. Nothing
        is lost by it: a sticky header only works when the caller has already wrapped
        the table (<IngotCode>max-h-* overflow-y-auto</IngotCode>), and a box that
        scrolls vertically scrolls horizontally too.
      </>,
      <>
        <strong>On a narrow screen it scrolls; columns do not hide themselves.</strong>{" "}
        Only the user hides a column, through the column picker — and then knows it is
        there and how to get it back. A column that vanished by itself with the screen
        width would keep from the reader data they do not know exists. Scrolling
        sideways shows everything, and it is what a person expects from a wide table on
        a phone.
      </>,
      <>
        <strong>Sorting the data.</strong> The table only draws the state: the order is
        whatever <IngotCode>rows</IngotCode> holds and the caller or the server sorts. A
        client-side fallback would quietly lie about the whole over paginated data.
      </>,
      <>
        <strong>Pagination.</strong> Not a table prop — it is the separate{" "}
        <IngotCode>IngotPagination</IngotCode>, and the caller owns the page state, just
        like selection and sorting. The table only gives it a place:{" "}
        <IngotCode>footerEnd</IngotCode> sets it in the footer next to the count.
      </>,
      <>
        <strong>Virtualisation.</strong> Every row it is given is rendered.
      </>,
      <>
        <strong>Pinned columns and row colour.</strong> A pinned cell has the opaque
        surface (or selection) background so the cells scrolling under it do not show
        through — a background from <IngotCode>rowClassName</IngotCode> does not reach
        it.
      </>,
      <>
        <strong>Inline editing.</strong> A cell is output; editing belongs in a dialog
        or on a detail screen.
      </>,
      <>
        The remaining capabilities arrive once a concrete screen asks for them. A
        capability with no consumer is an unconnected promise — and on a table that
        dozens of screens hang off, a bad design is the most expensive one to take back.
      </>,
    ],
  },
};

export default body;
