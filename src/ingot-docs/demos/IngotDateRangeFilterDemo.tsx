import { useState } from "react";

import {
  IngotDateRangeFilter,
  type IngotDateRange,
  type IngotDateRangePreset,
} from "@/ingot";
import type { DocLang, Localized } from "@/ingot-docs/lang";

const TEXT: Localized<Record<string, string>> = {
  cs: {
    from: "Vytvořeno od",
    to: "Vytvořeno do",
    presets: "Rychlé rozsahy",
    today: "Dnes",
    week: "Posledních 7 dní",
    month: "Tento měsíc",
    chosen: "Vybráno:",
    any: "kdykoli",
  },
  en: {
    from: "Created from",
    to: "Created to",
    presets: "Quick ranges",
    today: "Today",
    week: "Last 7 days",
    month: "This month",
    chosen: "Chosen:",
    any: "any time",
  },
};

function isoDay(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function daysAgo(days: number): Date {
  const date = new Date();
  date.setDate(date.getDate() - days);
  return date;
}

function presets(lang: DocLang): readonly IngotDateRangePreset[] {
  const t = TEXT[lang];
  return [
    {
      key: "today",
      label: t.today,
      range: () => ({ from: isoDay(new Date()), to: isoDay(new Date()) }),
    },
    {
      key: "week",
      label: t.week,
      range: () => ({ from: isoDay(daysAgo(6)), to: isoDay(new Date()) }),
    },
    {
      key: "month",
      label: t.month,
      range: () => {
        const now = new Date();
        return {
          from: isoDay(new Date(now.getFullYear(), now.getMonth(), 1)),
          to: isoDay(new Date(now.getFullYear(), now.getMonth() + 1, 0)),
        };
      },
    },
  ];
}

export function Demo({ lang }: { lang: DocLang }): JSX.Element {
  const t = TEXT[lang];
  const [range, setRange] = useState<IngotDateRange>({});

  return (
    <div className="max-w-sm space-y-3">
      <IngotDateRangeFilter
        value={range}
        onChange={setRange}
        fromLabel={t.from}
        toLabel={t.to}
        presets={presets(lang)}
        presetsLabel={t.presets}
        testId="docs-date-range"
      />
      <p className="text-xs text-ink-3">
        {t.chosen} {range.from ?? t.any} – {range.to ?? t.any}
      </p>
    </div>
  );
}
