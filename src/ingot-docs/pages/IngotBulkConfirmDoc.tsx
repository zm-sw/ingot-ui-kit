import { IngotCode } from "@/ingot";
import type { IngotDocMeta } from "@/ingot-docs/types";

const demo = () =>
  import("@/ingot-docs/demos/IngotBulkConfirmDemo").then((module) => ({
    default: module.Demo,
  }));
const demoSource = () => import("@/ingot-docs/demos/IngotBulkConfirmDemo?raw");

export const IngotBulkConfirmDoc: IngotDocMeta = {
  name: "IngotBulkConfirm",
  status: "beta",
  version: "1.0",
  tag: ".bulk-confirm",
  tokens: ["--border", "--ink", "--ink-2", "--ink-3", "--warn-bg", "--ok-bg"],
  classNameNote: {
    cs: "`className` nebere — dialog jede přes `IngotModal` a přebírá jeho geometrii i laťku.",
    en: "Does not take `className` — the dialog runs through `IngotModal` and inherits its geometry and its bar.",
  },
  summary: {
    cs: "Potvrzení hromadné akce nad vybranými záznamy: co se změní, co se vynechá a proč, a potom co se doopravdy stalo.",
    en: "Confirmation of a bulk action over selected records: what will change, what is skipped and why, and then what actually happened.",
  },
  demo,
  demoSource,
  useWhen: {
    cs: [
      <>
        Jedna akce nad víc vybranými záznamy, z nichž některé se jí účastnit nemůžou —
        „poslat do výroby“ nad objednávkami, z nichž dvě nejsou zaplacené.
      </>,
      <>
        Operátor má před potvrzením vidět, co se změní (
        <IngotCode>applicable</IngotCode>), a co se vynechá i proč (
        <IngotCode>skipped</IngotCode>).
      </>,
      <>
        Po doběhnutí má dialog říct výsledek — „3 hotové, 2 vynechané“ s důvody a
        případně s návratem zpět (<IngotCode>result</IngotCode>).
      </>,
    ],
    en: [
      <>
        One action over several selected records, some of which cannot take part — "send
        to production" over orders, two of which are not paid.
      </>,
      <>
        Before confirming, the operator should see what will change (
        <IngotCode>applicable</IngotCode>) and what will be left out and why (
        <IngotCode>skipped</IngotCode>).
      </>,
      <>
        Once it ran, the dialog should say what happened — "3 done, 2 skipped" with the
        reasons and, where possible, a way back (<IngotCode>result</IngotCode>).
      </>,
    ],
  },
  body: () => import("@/ingot-docs/pages/IngotBulkConfirmDoc.body"),
};
