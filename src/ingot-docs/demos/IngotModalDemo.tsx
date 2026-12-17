import { useState } from "react";

import { Button, IngotModal, IngotSwitch } from "@/ingot";
import type { DocLang, Localized } from "@/ingot-docs/lang";

const TEXT: Localized<Record<string, string>> = {
  cs: {
    open: "Otevřít dialog",
    title: "Ukázkový dialog",
    close: "Zavřít",
    body: "ESC, kliknutí do pozadí i křížek zavírají. Fokus je uvnitř a po zavření se vrací na tlačítko, které dialog otevřelo.",
    settingsOpen: "Otevřít nastavení",
    settingsTitle: "Nastavení seznamu",
    tabs: "Rozsah nastavení",
    shop: "Pro celý obchod",
    mine: "Můj pohled",
    readOnly: "Nastavení obchodu mění jen správce. Vidíte je, ale nezměníte.",
    columns: "Sloupce",
    filters: "Filtry",
    compact: "Hustší řádky",
    totals: "Řádek součtů",
    save: "Uložit",
    reset: "Obnovit výchozí",
  },
  en: {
    open: "Open the dialog",
    title: "A sample dialog",
    close: "Close",
    body: "Escape, a click on the backdrop and the cross all close it. Focus stays inside and returns to the button that opened it.",
    settingsOpen: "Open the settings",
    settingsTitle: "List settings",
    tabs: "Settings scope",
    shop: "For the whole shop",
    mine: "My view",
    readOnly:
      "Only an administrator changes the shop settings. You can see them, not change them.",
    columns: "Columns",
    filters: "Filters",
    compact: "Denser rows",
    totals: "Totals row",
    save: "Save",
    reset: "Reset to default",
  },
};

const SECTIONS = ["columns", "filters"] as const;

export function Demo({ lang }: { lang: DocLang }): JSX.Element {
  const t = TEXT[lang];
  const [open, setOpen] = useState(false);
  const [settings, setSettings] = useState(false);
  const [tab, setTab] = useState("mine");
  const [section, setSection] = useState<string>("columns");
  const [compact, setCompact] = useState(false);
  const [totals, setTotals] = useState(true);
  const readOnly = tab === "shop";
  return (
    <div className="flex flex-wrap gap-2">
      <Button
        variant="secondary"
        size="sm"
        onClick={() => setOpen(true)}
        data-testid="docs-modal-open"
      >
        {t.open}
      </Button>
      <Button
        variant="secondary"
        size="sm"
        onClick={() => setSettings(true)}
        data-testid="docs-modal-settings-open"
      >
        {t.settingsOpen}
      </Button>
      {open ? (
        <IngotModal
          title={t.title}
          onClose={() => setOpen(false)}
          closeLabel={t.close}
          testId="docs-modal"
        >
          <p className="text-sm text-ink-2">{t.body}</p>
        </IngotModal>
      ) : null}
      {settings ? (
        <IngotModal
          title={t.settingsTitle}
          onClose={() => setSettings(false)}
          closeLabel={t.close}
          size="lg"
          layout="split"
          tabs={[
            { key: "shop", label: t.shop, readOnly: true, readOnlyHint: t.readOnly },
            { key: "mine", label: t.mine },
          ]}
          activeTab={tab}
          onTabChange={setTab}
          tabsLabel={t.tabs}
          aside={
            <div className="flex flex-col gap-1 p-2">
              {SECTIONS.map((key) => (
                <Button
                  key={key}
                  variant={section === key ? "secondary" : "ghost"}
                  size="sm"
                  onClick={() => setSection(key)}
                  aria-pressed={section === key}
                >
                  {t[key]}
                </Button>
              ))}
            </div>
          }
          footer={(active) =>
            active === "shop" ? undefined : (
              <>
                <Button variant="ghost" size="sm" onClick={() => setCompact(false)}>
                  {t.reset}
                </Button>
                <Button variant="primary" size="sm" onClick={() => setSettings(false)}>
                  {t.save}
                </Button>
              </>
            )
          }
          testId="docs-modal-settings"
        >
          <div className="space-y-3">
            <IngotSwitch
              checked={compact}
              onChange={setCompact}
              label={t.compact}
              disabled={readOnly}
            />
            <IngotSwitch
              checked={totals}
              onChange={setTotals}
              label={t.totals}
              disabled={readOnly}
            />
          </div>
        </IngotModal>
      ) : null}
    </div>
  );
}
