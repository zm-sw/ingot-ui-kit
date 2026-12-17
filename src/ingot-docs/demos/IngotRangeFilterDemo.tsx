import { useState } from "react";

import {
  IngotEmptyState,
  IngotRangeFilter,
  IngotTable,
  type IngotColumn,
  type IngotNumberRange,
} from "@/ingot";
import type { DocLang, Localized } from "@/ingot-docs/lang";

interface DemoRow {
  id: string;
  code: string;
  customer: string;
  price: number;
}

const TEXT: Localized<Record<string, string>> = {
  cs: {
    weightFrom: "Hmotnost od",
    weightTo: "Hmotnost do",
    kg: "kg",
    priceFrom: "Cena od",
    priceTo: "Cena do",
    currency: "Kč",
    inverted: "Dolní mez je vyšší než horní.",
    code: "Číslo",
    customer: "Zákazník",
    price: "Cena",
    caption: "Zakázky",
    emptyFiltered: "Filtru nic neodpovídá",
    customerA: "Strojírny Beneš",
    customerB: "Zámečnictví Hrubý",
    customerC: "Kovo Sedlčany",
  },
  en: {
    weightFrom: "Weight from",
    weightTo: "Weight to",
    kg: "kg",
    priceFrom: "Price from",
    priceTo: "Price to",
    currency: "CZK",
    inverted: "The lower bound is above the upper one.",
    code: "Number",
    customer: "Customer",
    price: "Price",
    caption: "Orders",
    emptyFiltered: "Nothing matches the filter",
    customerA: "Benes Engineering",
    customerB: "Hruby Metalwork",
    customerC: "Kovo Sedlcany",
  },
};

export function Demo({ lang }: { lang: DocLang }): JSX.Element {
  const t = TEXT[lang];
  const [weight, setWeight] = useState<IngotNumberRange>({ from: 5, to: 2 });
  const [price, setPrice] = useState<IngotNumberRange>({});

  const rowsData: readonly DemoRow[] = [
    { id: "a", code: "ZAK-2026-0184", customer: t.customerA, price: 48600 },
    { id: "b", code: "ZAK-2026-0185", customer: t.customerB, price: 12400 },
    { id: "c", code: "ZAK-2026-0179", customer: t.customerC, price: 91200 },
    { id: "d", code: "ZAK-2026-0181", customer: t.customerB, price: 6900 },
  ];
  const rows = rowsData.filter(
    (row) =>
      (price.from === undefined || row.price >= price.from) &&
      (price.to === undefined || row.price <= price.to),
  );

  const columns: readonly IngotColumn<DemoRow>[] = [
    {
      key: "code",
      header: t.code,
      cell: (row) => row.code,
      cellClassName: "whitespace-nowrap font-mono",
    },
    { key: "customer", header: t.customer, cell: (row) => row.customer },
    {
      key: "price",
      header: t.price,
      align: "end",
      cell: (row) =>
        `${row.price.toLocaleString(lang === "cs" ? "cs-CZ" : "en-GB")} ${t.currency}`,
      filter: (
        <IngotRangeFilter
          value={price}
          onChange={setPrice}
          fromLabel={t.priceFrom}
          toLabel={t.priceTo}
          invalidHint={t.inverted}
          unit={t.currency}
          min={0}
          className="w-64"
          testId="docs-range-price"
        />
      ),
      filterActive: price.from !== undefined || price.to !== undefined,
    },
  ];

  return (
    <div className="space-y-5">
      <IngotRangeFilter
        value={weight}
        onChange={setWeight}
        fromLabel={t.weightFrom}
        toLabel={t.weightTo}
        invalidHint={t.inverted}
        unit={t.kg}
        min={0}
        className="max-w-xs"
        testId="docs-range-weight"
      />
      <IngotTable
        columns={columns}
        rows={rows}
        rowKey={(row) => row.id}
        caption={t.caption}
        empty={<IngotEmptyState title={t.emptyFiltered} />}
        testId="docs-range-table"
      />
    </div>
  );
}
