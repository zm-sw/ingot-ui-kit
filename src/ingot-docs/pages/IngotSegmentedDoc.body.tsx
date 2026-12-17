import { IngotCode } from "@/ingot";
import type { IngotDocBody } from "@/ingot-docs/types";

// The ``.top .seg`` pattern from the handoff (theme and language switches in the bar).

const body: IngotDocBody = {
  avoidWhen: {
    cs: [
      <>
        Přepínají se pohledy na obsah stránky. To jsou záložky —{" "}
        <IngotCode>IngotTabs</IngotCode>; ty patří k obsahu pod nimi, tenhle přepínač k
        liště nad ním.
      </>,
      <>
        Voleb je víc než tři nebo jsou dlouhé. Pak je to{" "}
        <IngotCode>IngotSelect</IngotCode> — přepínač se jinak roztáhne přes půl lišty.
      </>,
      <>
        Volí se barva. Na to je <IngotCode>IngotAccentSwatches</IngotCode> — název
        rodiny neřekne, jak bude obrazovka vypadat.
      </>,
    ],
    en: [
      <>
        Views of the page content are being switched. Those are tabs —{" "}
        <IngotCode>IngotTabs</IngotCode>; they belong to the content below them, this
        switch to the bar above it.
      </>,
      <>
        There are more than three choices, or they are long. Then it is{" "}
        <IngotCode>IngotSelect</IngotCode> — otherwise the switch spreads across half
        the bar.
      </>,
      <>
        A colour is being chosen. That is <IngotCode>IngotAccentSwatches</IngotCode> — a
        family name does not say how the screen will look.
      </>,
    ],
  },
  props: [
    {
      name: "options",
      type: "readonly IngotSegmentedOption[]",
      required: true,
      note: {
        cs: "Volby v pořadí, ve kterém se kreslí. Dvě až tři; víc patří do výběru.",
        en: "The choices in render order. Two or three; more belongs in a select.",
      },
    },
    {
      name: "value",
      type: "string",
      required: true,
      note: { cs: "Vybraná volba.", en: "The selected choice." },
    },
    {
      name: "onChange",
      type: "(value: string) => void",
      required: true,
      note: {
        cs: "Volba se předává ven — komponenta si ji nepamatuje.",
        en: "The choice is handed out — the component does not remember it.",
      },
    },
    {
      name: "label",
      type: "string",
      required: true,
      note: {
        cs: "Pojmenuje skupinu pro odečítač („Motiv“). Povinný ze stejného důvodu jako u puntíků.",
        en: "Names the group for a screen reader (“Theme”). Required for the same reason as on the swatches.",
      },
    },
    {
      name: "iconOnly",
      type: "boolean",
      required: false,
      note: {
        cs: "Volby s ikonou ukážou jen ikonu — do lišty nástrojů (seznam/nástěnka, hustota). Popisek zůstane jménem pro odečítač a ukáže se jako tooltip.",
        en: "Options with an icon show only the icon — for a toolbar (list/board, density). The label stays the name a screen reader hears and appears as a tooltip.",
      },
    },
    {
      name: "testId",
      type: "string",
      required: false,
      note: {
        cs: "Kotva pro testy — na skupině; každá volba si od ní odvodí vlastní.",
        en: "An anchor for tests — on the group; each option derives its own from it.",
      },
    },
  ],
  extraProps: [
    {
      name: "IngotSegmentedOption",
      note: {
        cs: "Jedna volba. Předává se polem options.",
        en: "One choice. Passed through the options array.",
      },
      props: [
        {
          name: "value",
          type: "string",
          required: true,
          note: {
            cs: "Hodnota, která se vrátí v onChange. Nepřekládá se — je to klíč.",
            en: "The value returned by onChange. Not translated — it is a key.",
          },
        },
        {
          name: "label",
          type: "string",
          required: true,
          note: {
            cs: "Popisek volby, dodaný přeložený.",
            en: "The choice's label, supplied translated.",
          },
        },
        {
          name: "icon",
          type: "IngotIconName",
          required: false,
          note: {
            cs: "Ikona před popiskem, nebo místo něj, když má skupina iconOnly.",
            en: "An icon before the label, or instead of it when the group is iconOnly.",
          },
        },
      ],
    },
  ],
  a11y: {
    cs: [
      <>
        Volby jsou přepínače v pojmenované skupině, ne tlačítka: odečítač hlásí
        „vybráno“ i to, kolikátá volba z kolika to je.
      </>,
      <>
        Skupina je jedna zastávka tabulátoru — vstoupí se do ní na vybranou volbu a
        šipky, <IngotCode>Home</IngotCode> a <IngotCode>End</IngotCode> mezi volbami
        přepínají. Tabulátor tak lištu přeskočí jedním stiskem, ne třemi.
      </>,
      <>
        Vybraná volba se nepozná jen barvou textu — vystoupí na plochu se stínem, takže
        rozdíl drží i bez vnímání barvy.
      </>,
      <>
        S <IngotCode>iconOnly</IngotCode> se popisek nekreslí, ale zůstává jménem volby
        pro odečítač a ukáže se jako tooltip při najetí i fokusu — ikona, kterou nikdo
        nepojmenuje, je hádanka.
      </>,
    ],
    en: [
      <>
        The choices are radios in a named group, not buttons: a screen reader announces
        “selected”, and which choice of how many this is.
      </>,
      <>
        The group is a single tab stop — it is entered at the selected choice, and
        arrows, <IngotCode>Home</IngotCode> and <IngotCode>End</IngotCode> switch
        between the choices. One key press walks past the bar, not three.
      </>,
      <>
        The selected choice is not marked by text colour alone — it lifts onto the
        surface with a shadow, so the difference holds without colour perception.
      </>,
      <>
        With <IngotCode>iconOnly</IngotCode> the label is not drawn but stays the
        option's accessible name, and a tooltip shows it on hover and focus — an icon
        nobody can name is a guess.
      </>,
    ],
  },
  i18n: {
    cs: [
      <>
        <IngotCode>label</IngotCode> volby i <IngotCode>label</IngotCode> skupiny dodává
        volající přeložené.
      </>,
      <>
        <IngotCode>value</IngotCode> se nepřekládá — je to klíč, který se vrací v{" "}
        <IngotCode>onChange</IngotCode>. Přeložená hodnota by volbu rozbila při přepnutí
        jazyka.
      </>,
    ],
    en: [
      <>
        Both the option's <IngotCode>label</IngotCode> and the group's{" "}
        <IngotCode>label</IngotCode> arrive translated from the caller.
      </>,
      <>
        <IngotCode>value</IngotCode> is not translated — it is the key returned in{" "}
        <IngotCode>onChange</IngotCode>. A translated value would break the choice on a
        language switch.
      </>,
    ],
  },
};

export default body;
