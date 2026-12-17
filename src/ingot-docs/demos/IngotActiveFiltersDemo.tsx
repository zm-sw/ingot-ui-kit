import { useRef, useState } from "react";

import {
  Button,
  IngotActiveFilters,
  IngotChip,
  IngotChipGroup,
  IngotDateRangeFilter,
  IngotIcon,
  IngotPopover,
  IngotRangeFilter,
  IngotSearchInput,
  IngotToolbar,
  type IngotActiveFilter,
  type IngotDateRange,
  type IngotNumberRange,
} from "@/ingot";
import type { DocLang, Localized } from "@/ingot-docs/lang";

const TEXT: Localized<Record<string, string>> = {
  cs: {
    search: "Hledat",
    searchPlaceholder: "Hledat v zakázkách…",
    filters: "Filtry",
    panel: "Filtry zakázek",
    status: "Stav",
    awaiting: "Čeká na doplatek",
    paid: "Zaplaceno",
    shipped: "Odesláno",
    price: "Cena",
    priceFrom: "Cena od",
    priceTo: "Cena do",
    currency: "Kč",
    inverted: "Dolní mez je vyšší než horní.",
    created: "Vytvořeno",
    createdFrom: "Vytvořeno od",
    createdTo: "Vytvořeno do",
    presets: "Rychlé rozsahy",
    week: "Posledních 7 dní",
    month: "Tento měsíc",
    active: "Aktivní filtry",
    clearAll: "Zrušit vše",
    remove: "Odebrat",
    saveView: "Uložit jako pohled",
  },
  en: {
    search: "Search",
    searchPlaceholder: "Search orders…",
    filters: "Filters",
    panel: "Order filters",
    status: "Status",
    awaiting: "Awaiting balance",
    paid: "Paid",
    shipped: "Shipped",
    price: "Price",
    priceFrom: "Price from",
    priceTo: "Price to",
    currency: "CZK",
    inverted: "The lower bound is above the upper one.",
    created: "Created",
    createdFrom: "Created from",
    createdTo: "Created to",
    presets: "Quick ranges",
    week: "Last 7 days",
    month: "This month",
    active: "Active filters",
    clearAll: "Clear all",
    remove: "Remove",
    saveView: "Save as view",
  },
};

const STATUSES = [
  { key: "awaiting", count: 3 },
  { key: "paid", count: 14 },
  { key: "shipped", count: 9 },
] as const;

function isoDay(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function Demo({ lang }: { lang: DocLang }): JSX.Element {
  const t = TEXT[lang];
  const anchorRef = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [statuses, setStatuses] = useState<readonly string[]>(["awaiting"]);
  const [price, setPrice] = useState<IngotNumberRange>({ from: 10000 });
  const [created, setCreated] = useState<IngotDateRange>({});

  const toggle = (key: string) =>
    setStatuses((keys) =>
      keys.includes(key) ? keys.filter((k) => k !== key) : [...keys, key],
    );

  const presets = [
    {
      key: "week",
      label: t.week,
      range: () => {
        const from = new Date();
        from.setDate(from.getDate() - 6);
        return { from: isoDay(from), to: isoDay(new Date()) };
      },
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

  const items: IngotActiveFilter[] = statuses.map((key) => ({
    key: `status-${key}`,
    label: `${t.status}: ${t[key]}`,
    onRemove: () => toggle(key),
  }));
  if (price.from !== undefined || price.to !== undefined) {
    items.push({
      key: "price",
      label: `${t.price}: ${price.from ?? "…"} – ${price.to ?? "…"} ${t.currency}`,
      onRemove: () => setPrice({}),
    });
  }
  if (created.from !== undefined || created.to !== undefined) {
    items.push({
      key: "created",
      label: `${t.created}: ${created.from ?? "…"} – ${created.to ?? "…"}`,
      onRemove: () => setCreated({}),
    });
  }

  return (
    <div className="space-y-2">
      <IngotToolbar className="mb-0">
        <IngotSearchInput
          value={query}
          onChange={setQuery}
          label={t.search}
          placeholder={t.searchPlaceholder}
          className="basis-64"
        />
        <Button
          ref={anchorRef}
          variant="secondary"
          leadingIcon={<IngotIcon name="filter" size={14} />}
          aria-expanded={open}
          onClick={() => setOpen((value) => !value)}
        >
          {t.filters}
        </Button>
      </IngotToolbar>
      <IngotPopover
        open={open}
        anchorRef={anchorRef}
        onClose={() => setOpen(false)}
        label={t.panel}
        className="w-80 space-y-4 p-4"
        testId="docs-filters-panel"
      >
        <IngotChipGroup label={t.status}>
          {STATUSES.map(({ key, count }) => (
            <IngotChip
              key={key}
              pressed={statuses.includes(key)}
              onToggle={() => toggle(key)}
              count={count}
            >
              {t[key]}
            </IngotChip>
          ))}
        </IngotChipGroup>
        <IngotRangeFilter
          value={price}
          onChange={setPrice}
          fromLabel={t.priceFrom}
          toLabel={t.priceTo}
          invalidHint={t.inverted}
          unit={t.currency}
          min={0}
        />
        <IngotDateRangeFilter
          value={created}
          onChange={setCreated}
          fromLabel={t.createdFrom}
          toLabel={t.createdTo}
          presets={presets}
          presetsLabel={t.presets}
        />
      </IngotPopover>
      <IngotActiveFilters
        items={items}
        label={t.active}
        onClearAll={() => {
          setStatuses([]);
          setPrice({});
          setCreated({});
        }}
        clearAllLabel={t.clearAll}
        removeLabel={(item) => `${t.remove}: ${String(item.label)}`}
        trailing={
          <Button variant="ghost" size="sm">
            {t.saveView}
          </Button>
        }
        testId="docs-active-filters"
      />
    </div>
  );
}
