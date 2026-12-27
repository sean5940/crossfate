/** 두 사람의 답이다. 종이, 날 글자, 굵은 한 줄, 보내기가 첫 화면에 들고 다섯 가지와 사주 이야기가 그 아래로 이어진다. */
import type { JSX, ReactNode, RefObject } from "react";

import { ShareMessage } from "@/components/date-tools/ShareMessage";
import { KR_BODY, KR_BRAND, KR_CAPTION, KR_HEADLINE, KR_LABEL } from "@/components/newyear/kr-ui";
import { Button } from "@/components/ui/Button";
import { ELEMENTS } from "@/content/date-tools/codes";
import type { PairToolCopy } from "@/content/pair-match/types";
import type { MatchPageLocale } from "@/i18n/match-page-locales";
import type { PairAxis, PairReading } from "@/lib/pair-match/read";
import { dayText, elementsText, gapAfter, lettersText, paragraph, scoreText, sendText, signText, spokenText, sumText, wonjinText } from "@/lib/pair-match/words";

import { pairKey } from "./keys";
import { PairFace, PairPaper } from "./PairPaper";
import { PairText } from "./PairText";

const LINE = "border-t border-(--kr-seam-line)";

/** 단계마다 채운 칸의 자리가 다르다. 단계 이름을 곁에 늘 적는다. */
const TIER_STEP = { low: 0, mid: 1, high: 2 } as const;

function TierMark({ tier }: Pick<PairAxis, "tier">): JSX.Element {
  return (
    <span aria-hidden="true" className="flex gap-0.5">
      {[0, 1, 2].map((step) => (
        <span key={step} className={`h-2.5 w-3.5 border border-(--kr-text) ${step === TIER_STEP[tier] ? "bg-(--kr-text)" : ""}`} />
      ))}
    </span>
  );
}

function AxisRow({ copy, axis: { id, tier }, open }: { copy: PairToolCopy; axis: PairAxis; open: boolean }): JSX.Element {
  const { headline, body, advice } = copy.axisLines[id][tier];
  return (
    <details open={open} data-ux-key={pairKey(`axis_${id.toLowerCase()}`)} className={`${LINE} group/axis`}>
      <summary className="grid min-h-14 cursor-pointer list-none grid-cols-[minmax(0,1fr)_auto_16px] items-center gap-x-3 py-3 [&::-webkit-details-marker]:hidden">
        <span className={KR_CAPTION}>{copy.axisTitles[id]}</span>
        <span className={`${KR_CAPTION} flex items-center gap-2 font-bold`}>
          <TierMark tier={tier} />
          {copy.axes.tiers[tier]}
        </span>
        <svg viewBox="0 0 16 16" width={16} height={16} aria-hidden="true" focusable="false" className="stroke-(--kr-text) group-open/axis:rotate-180">
          <path d="m3 6 5 5 5-5" fill="none" strokeWidth={2} />
        </svg>
        <span className={`${KR_BRAND} col-span-3 mt-0.5`}>{headline}</span>
      </summary>
      <div className="max-w-[640px] pb-5">
        <p className={KR_BODY}>{body}</p>
        <p className={`${KR_BODY} mt-2`}>
          <strong className="font-bold">{copy.axes.advice}</strong>
          {gapAfter(copy.axes.advice)}
          {advice}
        </p>
      </div>
    </details>
  );
}

function SajuLine({ locale, title, lines, children }: { locale: MatchPageLocale; title: string; lines: readonly string[]; children?: ReactNode }): JSX.Element {
  return (
    <div className={`${LINE} py-4`}>
      <h4 className={`${KR_LABEL} font-bold!`}>
        <PairText text={title} locale={locale} />
      </h4>
      <p className={`${KR_BODY} mt-1 max-w-[640px]`}>
        <PairText text={paragraph(lines)} locale={locale} />
      </p>
      {children}
    </div>
  );
}

function ElementsTable({ copy, reading: { people } }: { copy: PairToolCopy; reading: PairReading }): JSX.Element {
  const rows = [copy.me, copy.other] as const;
  return (
    <table data-ux-key={pairKey("elements")} className={`${KR_LABEL} mt-3 w-full max-w-[480px] table-fixed text-center tabular-nums`}>
      <caption className="sr-only">{copy.saju.elementsTable}</caption>
      <thead>
        <tr className="border-b border-(--kr-seam-line)">
          <th scope="col" className={`${KR_CAPTION} w-[26%] py-1.5 text-left`}>
            {copy.saju.elementsHead}
          </th>
          {ELEMENTS.map((element) => (
            <th key={element} scope="col" className="py-1.5 font-bold">
              {copy.elements[element]}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((who, index) => (
          <tr key={who} className="border-b border-(--kr-seam-line)">
            <th scope="row" className="py-1.5 text-left font-medium">
              {who}
            </th>
            {ELEMENTS.map((element) => {
              const count = people[index === 0 ? 0 : 1].elements[element];
              return (
                <td key={element} className={`py-1.5 ${count === 0 ? "text-(--kr-text-muted)" : "font-bold"}`}>
                  {count}
                </td>
              );
            })}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export function PairAnswer({
  locale,
  copy,
  reading,
  heading,
  pageTitle,
  shareUrl,
  inviteHref,
  onAnother,
}: {
  locale: MatchPageLocale;
  copy: PairToolCopy;
  reading: PairReading;
  heading: RefObject<HTMLHeadingElement | null>;
  pageTitle: string;
  shareUrl: string;
  inviteHref: string;
  onAnother: () => void;
}): JSX.Element {
  const names = { a: copy.me, b: copy.other };
  const day = dayText(copy, reading);
  const { axes, people } = reading;
  const clash = axes.some(({ tier }) => tier === "low");
  const noTime = people.some(({ hasTime }) => !hasTime);
  return (
    <div data-ux-key={pairKey("answer")}>
      <h2 ref={heading} tabIndex={-1} className="sr-only scroll-mt-20">
        {spokenText(copy, reading, names)}
      </h2>
      <PairPaper>
        <PairFace copy={copy} names={[copy.me, copy.other]} reading={reading} />
      </PairPaper>
      <div className="grid grid-cols-[minmax(0,1fr)] gap-10 min-[1100px]:grid-cols-2 min-[1100px]:gap-8">
        <section className="mt-3">
          <h3 data-ux-key={pairKey("day")} className={KR_HEADLINE}>
            {day.title}
          </h3>
          <p className={`${KR_BODY} mt-1`}>
            <PairText text={paragraph(day.body)} locale={locale} />
          </p>
          <p data-ux-key={pairKey("sum")} className={`${KR_BRAND} mt-3`}>
            {sumText(copy, reading)}
          </p>
          <ShareMessage title={pageTitle} text={sendText(copy, reading)} url={shareUrl} words={copy.share} uxKey={pairKey} look="primary" />
          <p data-ux-key={pairKey("score_note")} className={`${KR_BODY} mt-4`}>
            {paragraph([scoreText(copy, reading), ...(noTime ? [copy.score.times] : [])])}
          </p>
        </section>
        <section className="min-[1100px]:mt-3">
          <h3 className={`${KR_HEADLINE} mb-3`}>{copy.axes.title}</h3>
          {axes.map((axis, index) => (
            <AxisRow key={axis.id} copy={copy} axis={axis} open={clash ? axis.tier === "low" : index === 0} />
          ))}
        </section>
      </div>
      <section data-ux-key={pairKey("saju")} className="mt-10">
        <h3 className={`${KR_HEADLINE} mb-3`}>
          <PairText text={copy.saju.title} locale={locale} />
        </h3>
        <SajuLine locale={locale} title={copy.saju.signTitle} lines={signText(copy, reading)} />
        <SajuLine locale={locale} title={copy.saju.elementsTitle} lines={elementsText(copy, reading)}>
          <ElementsTable copy={copy} reading={reading} />
          <p className={`${KR_CAPTION} mt-2 text-(--kr-text-muted)`}>{lettersText(copy, reading)}</p>
          <p className={`${KR_BODY} mt-2 max-w-[640px]`}>{copy.saju.elementsOld}</p>
        </SajuLine>
        <SajuLine locale={locale} title={copy.saju.wonjinTitle} lines={wonjinText(copy, reading)} />
        <p className={`${LINE} ${KR_BODY} pt-4 font-bold`}>{copy.saju.apart}</p>
      </section>
      <div className="mt-8 max-w-[480px]">
        <Button variant="secondary" uxKey={pairKey("another")} onClick={onAnother}>
          {copy.next.another}
        </Button>
        <Button variant="secondary" href={inviteHref} uxKey={pairKey("invite")} className="mt-3">
          {copy.next.invite}
        </Button>
        <p className={`${KR_CAPTION} mt-2 text-(--kr-text-muted)`}>
          <PairText text={copy.next.inviteNote} locale={locale} />
        </p>
        <p data-ux-key={pairKey("kept")} className={`${KR_LABEL} mt-5`}>
          <PairText text={copy.next.kept} locale={locale} />
        </p>
      </div>
    </div>
  );
}
