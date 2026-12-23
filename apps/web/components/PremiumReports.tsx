import type { LuckReport, MatchReport } from "@crossfate/narrate";

import { AREA_SPLIT_CLASS, AREA_TITLE_CLASS, ROW_CLASS, ROW_TITLE_CLASS } from "@/components/fortune-calendar/area-style";
import { KR_BODY, KR_CAPTION, KR_LABEL } from "@/components/newyear/kr-ui";
import { patchClass } from "@/components/ui/Patch";
import { fmt } from "@/i18n/format";
import type { UiMessages } from "@/i18n/messages";
import type { ReceiptField } from "@/lib/receipt";

import { LuckChapterCard } from "./premium/LuckChapterCard";
import { MatchAxisCard } from "./premium/MatchAxisCard";
import { PurchaseReceipt } from "./premium/PurchaseReceipt";

type T = UiMessages;

/** 결제하지 않은 사람에게도 보이는 표시. 무엇을 산 것인지 알려준다. */
function PaidBadge({ settled, t }: { settled: boolean; t: T["premium"] }) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className={`${KR_CAPTION} font-bold`}>{t.badge}</span>
      {!settled && (
        <span className={`${KR_CAPTION} text-(--kr-text-muted)`}>{t.unsettled}</span>
      )}
    </div>
  );
}

/** 인생 흐름 상세. */
export function LuckReportView({
  report,
  settled,
  receipt,
  t,
}: {
  report: LuckReport;
  settled: boolean;
  receipt: ReceiptField[] | null;
  t: T;
}) {
  const p = t.premium;

  return (
    <section data-ui="patch" className={patchClass("kr-saemosi")}>
      <PaidBadge settled={settled} t={p} />
      <h2 className={`${AREA_TITLE_CLASS} mt-2`}>{p.luckTitle}</h2>

      {report.now && <p className={`${KR_BODY} mt-4 font-bold`}>{report.now}</p>}

      <div className="mt-6">
        {report.chapters.map((c) => (
          <LuckChapterCard key={c.fromAge} chapter={c} t={t} />
        ))}
      </div>

      {report.turningPoints.length > 0 && (
        <div className={AREA_SPLIT_CLASS}>
          <h3 className={AREA_TITLE_CLASS}>{p.turningTitle}</h3>
          <ul>
            {report.turningPoints.map((tp) => (
              <li key={tp.age} className={ROW_CLASS}>
                <p className={ROW_TITLE_CLASS}>{fmt(p.turningAge, { age: tp.age })}</p>
                <p className={`${KR_BODY} mt-1`}>{tp.note}</p>
              </li>
            ))}
          </ul>
        </div>
      )}

      {receipt && (
        <div className={AREA_SPLIT_CLASS}>
          <PurchaseReceipt fields={receipt} t={t.receipt} />
        </div>
      )}
    </section>
  );
}

/** 궁합 상세. */
export function MatchReportView({
  report,
  settled,
  receipt,
  t,
}: {
  report: MatchReport;
  settled: boolean;
  receipt: ReceiptField[] | null;
  t: T;
}) {
  const p = t.premium;

  return (
    <section data-ui="patch" className={patchClass("kr-saemosi")}>
      <PaidBadge settled={settled} t={p} />
      <h2 className={`${AREA_TITLE_CLASS} mt-2`}>{p.matchTitle}</h2>

      {report.timing && (
        <div className="mt-4">
          <p className={`${KR_CAPTION} font-bold text-(--kr-text-muted)`}>{p.timing}</p>
          <p className={`${KR_BODY} mt-1`}>{report.timing}</p>
        </div>
      )}

      <div className="mt-6">
        {report.axes.map((a) => (
          <MatchAxisCard key={a.label} axis={a} t={t} />
        ))}
      </div>

      {report.shared && (
        <div className={AREA_SPLIT_CLASS}>
          <h3 className={AREA_TITLE_CLASS}>{p.sharedTitle}</h3>
          <dl className="mt-3 space-y-2">
            <div className="flex gap-3">
              <dt className={`${KR_CAPTION} min-w-12 shrink-0 text-(--kr-text-muted)`}>{p.color}</dt>
              <dd className={`${KR_LABEL} min-w-0`}>{report.shared.color}</dd>
            </div>
            <div className="flex gap-3">
              <dt className={`${KR_CAPTION} min-w-12 shrink-0 text-(--kr-text-muted)`}>{p.direction}</dt>
              <dd className={`${KR_LABEL} min-w-0`}>{report.shared.direction}</dd>
            </div>
          </dl>
          <p className={`${KR_CAPTION} mt-3 text-(--kr-text-muted)`}>{report.shared.note}</p>
        </div>
      )}

      {receipt && (
        <div className={AREA_SPLIT_CLASS}>
          <PurchaseReceipt fields={receipt} t={t.receipt} />
        </div>
      )}
    </section>
  );
}
