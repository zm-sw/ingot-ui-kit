import { useState } from "react";

import { Button, IngotBulkConfirm, type IngotBulkResult } from "@/ingot";
import type { DocLang, Localized } from "@/ingot-docs/lang";

const TEXT: Localized<Record<string, string>> = {
  cs: {
    open: "Poslat 3 objednávky do výroby",
    title: "Poslat do výroby?",
    description: "Změní se jen objednávky, které jsou zaplacené.",
    change: "Zaplaceno → Ve výrobě",
    applicable: "Změní se",
    skipped: "Vynechá se",
    more: "a další",
    empty: "Žádná z vybraných objednávek není zaplacená.",
    unpaid: "Čeká na platbu",
    shipped: "Už odeslaná",
    confirm: "Poslat do výroby",
    cancel: "Zrušit",
    close: "Zavřít",
    summary: "Hotovo",
    dismiss: "Hotovo",
    undo: "Vrátit zpět",
  },
  en: {
    open: "Send 3 orders to production",
    title: "Send to production?",
    description: "Only paid orders change.",
    change: "Paid → In production",
    applicable: "Will change",
    skipped: "Will be skipped",
    more: "and more",
    empty: "None of the selected orders is paid.",
    unpaid: "Awaiting payment",
    shipped: "Already shipped",
    confirm: "Send to production",
    cancel: "Cancel",
    close: "Close",
    summary: "Done",
    dismiss: "Done",
    undo: "Undo",
  },
};

export function Demo({ lang }: { lang: DocLang }): JSX.Element {
  const t = TEXT[lang];
  const [open, setOpen] = useState(false);
  const [result, setResult] = useState<IngotBulkResult | undefined>();
  const applicable = [
    { key: "12", label: "2026-0012", detail: t.change },
    { key: "15", label: "2026-0015", detail: t.change },
    { key: "18", label: "2026-0018", detail: t.change },
  ];
  const skipped = [
    { key: "13", label: "2026-0013", reason: t.unpaid },
    { key: "14", label: "2026-0014", reason: t.shipped },
  ];
  const close = () => {
    setOpen(false);
    setResult(undefined);
  };
  return (
    <div>
      <Button
        variant="secondary"
        size="sm"
        onClick={() => setOpen(true)}
        data-testid="docs-bulk-open"
      >
        {t.open}
      </Button>
      {open ? (
        <IngotBulkConfirm
          title={t.title}
          description={t.description}
          applicable={applicable}
          skipped={skipped}
          applicableLabel={(count) => `${t.applicable} (${count})`}
          skippedLabel={(count) => `${t.skipped} (${count})`}
          moreLabel={(count) => `${t.more} (${count})`}
          emptyReason={t.empty}
          confirmLabel={t.confirm}
          cancelLabel={t.cancel}
          closeLabel={t.close}
          onConfirm={async () => {
            await new Promise((resolve) => setTimeout(resolve, 800));
            setResult({
              summary: `${t.summary}: ${applicable.length} · ${t.skipped}: ${skipped.length}`,
              skipped,
              dismissLabel: t.dismiss,
              undo: { label: t.undo, onUndo: close },
            });
          }}
          onClose={close}
          result={result}
          testId="docs-bulk"
        />
      ) : null}
    </div>
  );
}
