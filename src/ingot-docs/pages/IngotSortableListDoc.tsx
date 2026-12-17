import type { IngotDocMeta } from "@/ingot-docs/types";

const demo = () =>
  import("@/ingot-docs/demos/IngotSortableListDemo").then((module) => ({
    default: module.Demo,
  }));
const demoSource = () => import("@/ingot-docs/demos/IngotSortableListDemo?raw");

export const IngotSortableListDoc: IngotDocMeta = {
  name: "IngotSortableList",
  status: "beta",
  // 1.0 - a short list whose order is the value; first requester is the
  // carrier order of the quote settings.
  // 1.1 - optional slots: second line, colour dot, lock, visibility switch,
  // pin, selected row and a trailing slot; visible up and down buttons on
  // every row; the cross is drawn only with `removeLabel`. Existing callers
  // see the arrows added and nothing else.
  version: "1.1",
  tag: ".sortable",
  tokens: [
    "--surface",
    "--surface-2",
    "--border",
    "--accent",
    "--accent-bg",
    "--ink",
    "--ink-3",
    "--r-xs",
    "--focus-ring",
  ],
  classNameNote: {
    cs: "Bere `className`, ale jen na rozvržení — šířku a umístění. Rámeček, řádky a ovládací prvky drží primitivum.",
    en: "Takes `className`, but for layout only — width and placement. The frame, the rows and the controls stay with the primitive.",
  },
  summary: {
    cs: "Krátký seznam, jehož hodnotou je pořadí — dopravci od prvního, který se předvolí, záložní varianty v pořadí, v jakém se zkoušejí. Řadí se tažením i klávesnicí a každý přesun ohlásí odečítači.",
    en: "A short list whose order is the value — carriers from the first one preselected, fallbacks in the order they are tried. It reorders by dragging and by keyboard, and announces every move to a screen reader.",
  },
  demo,
  demoSource,
  useWhen: {
    cs: [
      <>
        Na pořadí záleží a čte se z něj pravidlo: první dostupný dopravce se předvolí,
        druhý nastoupí, když první nejde.
      </>,
      <>Položek je pár — do deseti. Pořadí se drží očima a tažením, ne stránkováním.</>,
    ],
    en: [
      <>
        The order matters and a rule is read from it: the first available carrier is
        preselected, the second steps in when the first cannot.
      </>,
      <>
        There are a few items — up to ten. The order is held by eye and by dragging, not
        by paging.
      </>,
    ],
  },
  body: () => import("@/ingot-docs/pages/IngotSortableListDoc.body"),
};
