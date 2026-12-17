import { useState } from "react";

import { IngotSegmented } from "@/ingot";
import type { DocLang, Localized } from "@/ingot-docs/lang";

const TEXT: Localized<Record<string, string>> = {
  cs: {
    label: "Motiv",
    light: "Světlý",
    dark: "Tmavý",
    system: "Systém",
    view: "Zobrazení",
    list: "Seznam",
    board: "Nástěnka",
    density: "Hustota řádků",
    comfortable: "Volné",
    compact: "Husté",
  },
  en: {
    label: "Theme",
    light: "Light",
    dark: "Dark",
    system: "System",
    view: "View",
    list: "List",
    board: "Board",
    density: "Row density",
    comfortable: "Comfortable",
    compact: "Compact",
  },
};

export function Demo({ lang }: { lang: DocLang }): JSX.Element {
  const t = TEXT[lang];
  const [theme, setTheme] = useState("light");
  const [view, setView] = useState("list");
  const [density, setDensity] = useState("comfortable");
  return (
    <div className="flex flex-col items-start gap-4">
      <div className="flex items-center gap-4">
        <IngotSegmented
          label={t.label}
          value={theme}
          onChange={setTheme}
          testId="docs-segmented"
          options={[
            { value: "light", label: t.light },
            { value: "dark", label: t.dark },
            { value: "system", label: t.system },
          ]}
        />
        <span className="text-sm text-ink-3">{theme}</span>
      </div>
      <div className="flex items-center gap-2">
        <IngotSegmented
          label={t.view}
          value={view}
          onChange={setView}
          iconOnly
          testId="docs-segmented-view"
          options={[
            { value: "list", label: t.list, icon: "list" },
            { value: "board", label: t.board, icon: "columns" },
          ]}
        />
        <IngotSegmented
          label={t.density}
          value={density}
          onChange={setDensity}
          iconOnly
          testId="docs-segmented-density"
          options={[
            { value: "comfortable", label: t.comfortable, icon: "density-comfortable" },
            { value: "compact", label: t.compact, icon: "density-compact" },
          ]}
        />
        <span className="text-sm text-ink-3">
          {view} · {density}
        </span>
      </div>
    </div>
  );
}
