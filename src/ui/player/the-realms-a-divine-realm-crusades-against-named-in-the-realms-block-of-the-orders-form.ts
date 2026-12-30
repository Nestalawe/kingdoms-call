// ── THE CRUSADES, IN THE REALM'S BLOCK ────
// In a game that may only declare war, the list at the top of the orders leaves out the realms already at war (R-255), and
// a crusade is against one of those: so each realm this realm has a crusade against (R-285), and the turn it was
// proclaimed in, stands under the list. In any other game the list names it on the realm's own row
// (_renderDiplomacyInto). A crusade changes only as a turn runs, so the lines are drawn once, with the form.
import { kcHtml, type KcSafeHtml } from '../shared/kc-safe.ts';

/** The report as the crusades' lines read it: the realm's crusades, and the realms it has met by number. */
interface TheReportAsTheCrusadesLinesReadIt {
  readonly kingdom?:
    | { readonly crusades?: readonly { readonly against: number; readonly since: number }[] | null | undefined }
    | null
    | undefined;
  readonly diplomacy?:
    | {
        readonly known?: readonly { readonly index?: unknown; readonly name?: string | undefined }[] | null | undefined;
      }
    | null
    | undefined;
}

/** One line a crusade ('' for a realm with none, so it sees nothing new). */
export function theCrusadesOfTheRealmsBlock(report: TheReportAsTheCrusadesLinesReadIt): KcSafeHtml | '' {
  const crusades = report.kingdom?.crusades ?? [];
  if (!crusades.length) return '';
  const known = report.diplomacy?.known ?? [];
  return kcHtml`<div id="orders-crusades" style="padding:4px 0">
        ${crusades.map(
          (x) =>
            kcHtml`<div style="padding:2px 0;font-size:.78rem"><span class="pill" style="background:#f3e3b3;color:#5c3d14">✠ Crusade</span> against <strong>${known.find((k) => k.index === x.against)?.name ?? 'A realm'}</strong>, proclaimed in turn ${x.since}</div>`,
        )}
      </div>`;
}
