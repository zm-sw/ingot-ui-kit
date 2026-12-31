import { IngotCode } from "@/ingot";
import type { IngotDocBody } from "@/ingot-docs/types";

// 1.4 (KAN-853): the component is untouched — the quick-create rule left the module this dialog carries the depth for.
// Nothing a caller passes or sees changed; the version moves because
// the module underneath it did.

const body: IngotDocBody = {
  avoidWhen: {
    cs: [
      <>
        Jde o potvrzení destruktivního kroku. Na to je{" "}
        <IngotCode>IngotConfirm</IngotCode>, který nad tímhle primitivem stojí a přidává
        tlačítka i veto.
      </>,
      <>
        Sdělení nikoho neblokuje („uloženo“, „nepovedlo se“). Dialog je nejtěžší
        afordance, kterou máš; hlášení v místě děje stačí.
      </>,
      <>
        Obsah je tak dlouhý, že se v panelu jenom posouvá. Pak je to obrazovka, ne
        dialog.
      </>,
    ],
    en: [
      <>
        You are confirming a destructive step. That is{" "}
        <IngotCode>IngotConfirm</IngotCode>, which is built on top of this primitive and
        adds the buttons and the veto.
      </>,
      <>
        The message blocks nobody ("saved", "that did not work"). A dialog is the
        heaviest affordance you have; a message where the action happened is enough.
      </>,
      <>
        The content is long enough that it only scrolls inside the panel. Then it is a
        screen, not a dialog.
      </>,
    ],
  },
  props: [
    {
      name: "title",
      type: "ReactNode",
      required: true,
      note: {
        cs: "Vykreslí se do nadpisu h2, na který ukazuje aria-labelledby.",
        en: "Rendered into the h2 heading that aria-labelledby points at.",
      },
    },
    {
      name: "onClose",
      type: "() => void",
      required: false,
      note: {
        cs: "Volá ESC, kliknutí do pozadí i zavírací tlačítko. Bez něj (a bez closeLabel) dialog zavřít nejde: chybí křížek a ESC ani pozadí nic nedělají.",
        en: "Called by ESC, a backdrop click and the close button. Without it (and without closeLabel) the dialog cannot be dismissed: there is no close button, and ESC and the backdrop do nothing.",
      },
    },
    {
      name: "children",
      type: "ReactNode",
      required: true,
      note: { cs: "Obsah panelu.", en: "The panel body." },
    },
    {
      name: "closeLabel",
      type: "string",
      required: false,
      note: {
        cs: "Přeložený aria-label křížku — Ingot překlady nemá. Povinný spolu s onClose, bez něj chybí i on.",
        en: "Translated aria-label for the close icon — the Ingot has no translations of its own. Required together with onClose, absent together with it.",
      },
    },
    {
      name: "width",
      type: "number",
      required: false,
      note: {
        cs: "Maximální šířka panelu v px. Výchozí 480.",
        en: "Maximum panel width in px. Defaults to 480.",
      },
    },
    {
      name: "size",
      type: '"md" | "lg"',
      required: false,
      note: {
        cs: "Pojmenovaná šířka: md 480 px (výchozí), lg 820 px pro nastavení a rozdělený dialog. Je-li dané i width, vyhrává width.",
        en: "A named width: md 480 px (default), lg 820 px for settings and split dialogs. When width is given too, width wins.",
      },
    },
    {
      name: "footer",
      type: "ReactNode | ((tab: string) => ReactNode)",
      required: false,
      note: {
        cs: "Lišta akcí pod obsahem, nescrolluje s ním. Funkce dostane klíč aktivního tabu (bez tabů prázdný řetězec), takže každý rozsah může mít vlastní akce.",
        en: "The action bar under the content; it does not scroll with it. A function receives the active tab's key (an empty string without tabs), so each scope can offer its own actions.",
      },
    },
    {
      name: "layout",
      type: '"single" | "split"',
      required: false,
      note: {
        cs: "split dá vlevo panel aside (seznam, ~280 px, vlastní posuv) a vpravo detail, který se posouvá zvlášť; hlavička a patička stojí. Výchozí single.",
        en: "split puts the aside pane (a list, ~280 px, scrolling on its own) left of the detail, which scrolls separately; header and footer stay put. Defaults to single.",
      },
    },
    {
      name: "aside",
      type: "ReactNode",
      required: false,
      note: {
        cs: "Seznamový panel rozložení split. V single se nepoužije.",
        en: "The list pane of the split layout. Ignored by single.",
      },
    },
    {
      name: "tabs",
      type: "readonly IngotModalTab[]",
      required: false,
      note: {
        cs: "Taby v hlavičce pod titulkem — rozsahy téhož nastavení („pro celý obchod“, „můj pohled“). Jen spolu s activeTab, onTabChange a tabsLabel.",
        en: 'Tabs in the header under the title — scopes of the same settings ("for the whole shop", "my view"). Only together with activeTab, onTabChange and tabsLabel.',
      },
    },
    {
      name: "activeTab",
      type: "string",
      required: false,
      note: {
        cs: "Klíč aktivního tabu. Řízený zvenčí, volající ho smí držet v URL.",
        en: "Key of the active tab. Controlled from outside; the caller may keep it in the URL.",
      },
    },
    {
      name: "onTabChange",
      type: "(key: string) => void",
      required: false,
      note: {
        cs: "Přepnutí tabu.",
        en: "Switches the tab.",
      },
    },
    {
      name: "tabsLabel",
      type: "string",
      required: false,
      note: {
        cs: "Přeložený aria-label seznamu tabů. S tabs povinný.",
        en: "Translated aria-label of the tab list. Required with tabs.",
      },
    },
    {
      name: "busy",
      type: "boolean",
      required: false,
      note: {
        cs: "Dokud je true, dialog nezavře ESC, pozadí ani křížek — ten zůstane vidět, jen neaktivní. Na dobu, kdy běží uložení.",
        en: "While true, nothing closes the dialog — not ESC, the backdrop or the close button, which stays visible but inert. For while a save is running.",
      },
    },
    {
      name: "headless",
      type: "boolean",
      required: false,
      note: {
        cs: "Bez hlavičky: volající kreslí vlastní. Titulek dialog dál pojmenovává, jen ho čte odečítač, a cestu ven nabízí volající.",
        en: "No header: the caller draws its own. The title still names the dialog, for screen readers only, and the caller offers the way out.",
      },
    },
    {
      name: "role",
      type: '"dialog" | "alertdialog"',
      required: false,
      note: {
        cs: "alertdialog pro sdělení, které práci naléhavě přerušuje. Výchozí dialog.",
        en: "alertdialog for a message that urgently interrupts the work. Defaults to dialog.",
      },
    },
    {
      name: "backdrop",
      type: '"dim" | "veil"',
      required: false,
      note: {
        cs: "dim stránku ztmaví (výchozí), veil ji rozostří a odbarví.",
        en: "dim darkens the page (default), veil blurs and desaturates it.",
      },
    },
    {
      name: "narrow",
      type: '"fullscreen" | "inset"',
      required: false,
      note: {
        cs: "Co dialog dělá na úzké obrazovce (pod sm). fullscreen (výchozí) zabere celou plochu bez okraje a zaoblení, patička drží u spodní hrany. inset nechá plovoucí panel — pro dialog o dvou řádcích.",
        en: "What the dialog does on a narrow screen (below sm). fullscreen (default) takes the whole viewport with no gap or radius, the footer on the bottom edge. inset keeps the floating panel — for a two-line dialog.",
      },
    },
    {
      name: "testId",
      type: "string",
      required: false,
      note: {
        cs: "data-testid overlaye; panel dostane `${testId}-panel`.",
        en: "data-testid of the overlay; the panel gets `${testId}-panel`.",
      },
    },
  ],
  extraProps: [
    {
      name: "IngotModalTab",
      note: {
        cs: (
          <>
            Prvek pole <IngotCode>tabs</IngotCode>. Uvnitř těla vrací{" "}
            <IngotCode>useIngotModalTab()</IngotCode> klíč a příznak{" "}
            <IngotCode>readOnly</IngotCode> aktivního tabu.
          </>
        ),
        en: (
          <>
            An element of the <IngotCode>tabs</IngotCode> array. Inside the body,{" "}
            <IngotCode>useIngotModalTab()</IngotCode> returns the active tab&apos;s key
            and its <IngotCode>readOnly</IngotCode> flag.
          </>
        ),
      },
      props: [
        {
          name: "key",
          type: "string",
          required: true,
          note: {
            cs: "Klíč tabu — hodnota activeTab / onTabChange.",
            en: "Key of the tab — the value of activeTab / onTabChange.",
          },
        },
        {
          name: "label",
          type: "string",
          required: true,
          note: {
            cs: "Popisek na 1–2 slova, dodaný přeložený.",
            en: "A 1–2 word label, supplied translated.",
          },
        },
        {
          name: "readOnly",
          type: "boolean",
          required: false,
          note: {
            cs: "Jen ke čtení: tab nese zámek a tělo začne nápovědou readOnlyHint. Pole volajícího kit nezakáže — nezná je; zakáže je volající podle téhož příznaku.",
            en: "Read-only: the tab carries a lock and the body opens with readOnlyHint. The kit does not disable the caller's inputs — it does not know them; the caller disables them from the same flag.",
          },
        },
        {
          name: "readOnlyHint",
          type: "ReactNode",
          required: false,
          note: {
            cs: "Proč je tab jen ke čtení — slovy, nahoře v těle.",
            en: "Why the tab is read-only — in words, at the top of the body.",
          },
        },
        {
          name: "count",
          type: "number",
          required: false,
          note: {
            cs: "Počet záznamů v rozsahu, vedle popisku.",
            en: "Record count of the scope, next to the label.",
          },
        },
      ],
    },
  ],
  a11y: {
    cs: [
      <>
        Laťku drží primitivum samo: <IngotCode>role=&quot;dialog&quot;</IngotCode>,{" "}
        <IngotCode>aria-modal=&quot;true&quot;</IngotCode> a{" "}
        <IngotCode>aria-labelledby</IngotCode> mířící na{" "}
        <IngotCode>&lt;h2&gt;</IngotCode> s titulkem.
      </>,
      <>
        Focus trap na Tab i Shift+Tab, ESC zavírá a po zavření se fokus vrací na prvek,
        který dialog otevřel.
      </>,
      <>
        Scroll lock pozadí se počítá podle hloubky: původní{" "}
        <IngotCode>overflow</IngotCode> se obnoví až se zavřením posledního dialogu,
        takže vnořený dialog ho neuvolní předčasně.
      </>,
      <>
        Ikona křížku je <IngotCode>aria-hidden</IngotCode>; popisek nese{" "}
        <IngotCode>aria-label</IngotCode> z <IngotCode>closeLabel</IngotCode>.
      </>,
      <>
        Taby v hlavičce jsou <IngotCode>IngotTabs</IngotCode>: šipky, Home/End a tělo
        dialogu jako <IngotCode>tabpanel</IngotCode>, na který taby míří. Zámek tabu jen
        ke čtení je odečítači skrytý — stav říká slovy nápověda nahoře v těle.
      </>,
    ],
    en: [
      <>
        The primitive holds the floor itself:{" "}
        <IngotCode>role=&quot;dialog&quot;</IngotCode>,{" "}
        <IngotCode>aria-modal=&quot;true&quot;</IngotCode> and{" "}
        <IngotCode>aria-labelledby</IngotCode> pointing at the{" "}
        <IngotCode>&lt;h2&gt;</IngotCode> that carries the title.
      </>,
      <>
        A focus trap on both Tab and Shift+Tab, ESC closes, and on close the focus
        returns to the element that opened the dialog.
      </>,
      <>
        The background scroll lock is depth-counted: the original{" "}
        <IngotCode>overflow</IngotCode> is restored only when the last dialog closes, so
        a nested dialog does not release it early.
      </>,
      <>
        The close icon is <IngotCode>aria-hidden</IngotCode>; the label comes from{" "}
        <IngotCode>closeLabel</IngotCode> via <IngotCode>aria-label</IngotCode>.
      </>,
      <>
        Tabs in the header are <IngotCode>IngotTabs</IngotCode>: arrows, Home/End, and
        the dialog body as the <IngotCode>tabpanel</IngotCode> the tabs point at. The
        lock of a read-only tab is hidden from screen readers — the hint at the top of
        the body says the state in words.
      </>,
    ],
  },
  i18n: {
    cs: [
      <>
        <IngotCode>closeLabel</IngotCode> je povinný. Je to{" "}
        <IngotCode>aria-label</IngotCode> křížku a bez něj by ho odečítač přečetl jako
        „button“.
      </>,
      <>
        <IngotCode>title</IngotCode> a <IngotCode>children</IngotCode> dodává volající
        už přeložené.
      </>,
    ],
    en: [
      <>
        <IngotCode>closeLabel</IngotCode> is required. It is the{" "}
        <IngotCode>aria-label</IngotCode> of the close icon, and without it a screen
        reader announces just "button".
      </>,
      <>
        <IngotCode>title</IngotCode> and <IngotCode>children</IngotCode> arrive from the
        caller already translated.
      </>,
    ],
  },
};

export default body;
