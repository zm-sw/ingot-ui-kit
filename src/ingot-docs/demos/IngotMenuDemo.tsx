import { useRef, useState } from "react";

import { Button, IngotMenu } from "@/ingot";
import type { DocLang, Localized } from "@/ingot-docs/lang";

const TEXT: Localized<Record<string, string>> = {
  cs: {
    trigger: "Akce objednávky",
    nothing: "zatím nic",
    open: "Otevřít detail",
    duplicate: "Duplikovat",
    exportPdf: "Exportovat do PDF",
    groupRecord: "Záznam",
    groupShare: "Sdílení",
    moveTo: "Přesunout do",
    ready: "Připraveno",
    readyHint: "3 z 5",
    blocked: "Blokováno",
    blockedHint: "žádný z vybraných",
    done: "Hotovo",
    doneHint: "5 z 5",
    remove: "Smazat",
    lastLabel: "Naposledy vybráno:",
    hint: "Šipky procházejí položky, šipka vpravo otevře podmenu, psaní hledá podle prvních písmen, Tab menu opustí.",
  },
  en: {
    trigger: "Order actions",
    nothing: "nothing yet",
    open: "Open the detail",
    duplicate: "Duplicate",
    exportPdf: "Export to PDF",
    groupRecord: "Record",
    groupShare: "Sharing",
    moveTo: "Move to",
    ready: "Ready",
    readyHint: "3 of 5",
    blocked: "Blocked",
    blockedHint: "none of the selected",
    done: "Done",
    doneHint: "5 of 5",
    remove: "Delete",
    lastLabel: "Last chosen:",
    hint: "Arrows walk the items, ArrowRight opens a submenu, typing jumps by first letters, Tab leaves the menu.",
  },
};

export function Demo({ lang }: { lang: DocLang }): JSX.Element {
  const t = TEXT[lang];
  const [open, setOpen] = useState(false);
  const [last, setLast] = useState(t.nothing);
  const anchorRef = useRef<HTMLButtonElement>(null);

  return (
    <div className="flex flex-col items-start gap-3">
      <Button
        ref={anchorRef}
        variant="secondary"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
      >
        {t.trigger}
      </Button>
      <IngotMenu
        open={open}
        anchorRef={anchorRef}
        onClose={() => setOpen(false)}
        label={t.trigger}
        items={[
          {
            key: "open",
            label: t.open,
            icon: "file",
            group: t.groupRecord,
            onSelect: () => setLast(t.open),
          },
          {
            key: "copy",
            label: t.duplicate,
            icon: "copy",
            group: t.groupRecord,
            onSelect: () => setLast(t.duplicate),
          },
          {
            key: "export",
            label: t.exportPdf,
            icon: "download",
            group: t.groupShare,
            disabled: true,
            onSelect: () => setLast(t.exportPdf),
          },
          {
            key: "move",
            label: t.moveTo,
            icon: "arrow-right",
            separatorBefore: true,
            children: [
              {
                key: "ready",
                label: t.ready,
                hint: t.readyHint,
                onSelect: () => setLast(`${t.moveTo} ${t.ready}`),
              },
              {
                key: "blocked",
                label: t.blocked,
                hint: t.blockedHint,
                disabled: true,
                onSelect: () => setLast(`${t.moveTo} ${t.blocked}`),
              },
              {
                key: "done",
                label: t.done,
                hint: t.doneHint,
                onSelect: () => setLast(`${t.moveTo} ${t.done}`),
              },
            ],
          },
          {
            key: "delete",
            label: t.remove,
            icon: "trash",
            tone: "danger",
            separatorBefore: true,
            onSelect: () => setLast(t.remove),
          },
        ]}
        testId="docs-menu"
      />
      <p className="text-xs text-ink-3">
        {t.lastLabel} <strong className="text-ink">{last}</strong>. {t.hint}
      </p>
    </div>
  );
}
