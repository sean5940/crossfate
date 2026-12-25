import { useState, type JSX } from "react";

import type { TaekilPick, TaekilPurpose } from "@crossfate/engines/date-tools";

import { TrackOnFirstView } from "@/components/analytics/TrackOnFirstView";
import { KR_BODY, KR_BRAND, KR_CAPTION, KR_HEADLINE, KR_LABEL, KrIcon } from "@/components/newyear/kr-ui";
import { Button } from "@/components/ui/Button";
import { Patch, PatchGrid } from "@/components/ui/Patch";
import type { DateToolScreenCopy } from "@/content/date-tools";
import { fmt } from "@/i18n/format";
import { trackEvent } from "@/lib/analytics/client";
import { dateToolHref } from "@/lib/date-tools/entries";

import type { DateToolResult } from "./compute";
import { EmptyCalendarFigure } from "./figures";
import { dateToolKey, dateWords, iljinDayText, lunarText } from "./messages";
import { Disclaimer, RESULT_TITLE_ID, RuleList } from "./result-parts";
import { TaekilShare } from "./TaekilShare";

const key = (name: string) => dateToolKey("taekil", name);

function PickRow({
  copy,
  pick,
  purpose,
  onReasonSeen,
}: {
  copy: DateToolScreenCopy;
  pick: TaekilPick;
  purpose: TaekilPurpose;
  /** 까닭 버튼이 보였을 때 알릴 줄에만 준다. */
  onReasonSeen: (() => void) | null;
}) {
  const [open, setOpen] = useState(false);
  const words = copy.taekil;
  const { monthDay, monthDayWeekday, day } = dateWords(copy.date, pick.date);
  const reasonId = `date-tool-reason-${pick.date}`;
  return (
    <li className="grid grid-cols-[72px_minmax(0,1fr)] gap-[2px]">
      <div
        aria-hidden="true"
        className={
          "flex justify-center bg-(--kr-yeonchija) pt-4 font-[family-name:var(--kr-font-serif)] text-[40px] " +
          "leading-[48px] font-bold text-(--kr-jjok) dark:bg-(--kr-jjok-night) dark:text-(--kr-mosi)"
        }
      >
        {day}
      </div>
      <div className="min-w-0 bg-(--kr-saemosi) p-4 dark:bg-(--kr-ottchil-raised)">
        <h3 data-ux-key={key("pick_date")} className={KR_BRAND}>
          {monthDayWeekday}
        </h3>
        <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1">
          <p data-ux-key={key("pick_lunar")} className={KR_LABEL}>
            {lunarText(copy.date, pick.lunar)}
          </p>
          {pick.sonFree ? (
            <p
              data-ux-key={key("pick_son")}
              className={`${KR_CAPTION} bg-(--kr-yeonssuk) px-2 py-0.5 font-bold dark:bg-(--kr-ssuk-night)`}
            >
              {copy.sonFree}
            </p>
          ) : null}
        </div>
        <p data-ux-key={key("pick_relation")} className={`${KR_LABEL} mt-1`}>
          {iljinDayText(copy, pick.iljin)} · {pick.relationLabel}
        </p>
        <TrackOnFirstView
          event="taekil_reason_view"
          params={{}}
          enabled={onReasonSeen !== null}
          onTracked={onReasonSeen ?? undefined}
        >
          <button
            type="button"
            data-ux-key={key("reason_toggle")}
            aria-expanded={open}
            aria-controls={reasonId}
            aria-label={fmt(open ? words.hideReasonOf : words.showReasonOf, { date: monthDay })}
            onClick={() => {
              if (!open) trackEvent("taekil_reason_open", { purpose });
              setOpen(!open);
            }}
            className={`${KR_LABEL} mt-3 inline-flex min-h-12 items-center gap-2 rounded-[4px] border-[1.5px] border-(--kr-text) px-4`}
          >
            {open ? words.hideReason : words.showReason}
            <span className={open ? "rotate-180" : undefined}>
              <KrIcon name="down" size={20} />
            </span>
          </button>
        </TrackOnFirstView>
        <p id={reasonId} hidden={!open} data-ux-key={key("pick_reason")} className={`${KR_BODY} mt-3`}>
          {pick.reason}
        </p>
      </div>
    </li>
  );
}

export function TaekilResult({
  copy,
  result: { picked, rules },
  reasonSeen,
  onReasonSeen,
  onOtherMonth,
}: {
  copy: DateToolScreenCopy;
  result: Extract<DateToolResult, { tool: "taekil" }>;
  reasonSeen: boolean;
  onReasonSeen: () => void;
  onOtherMonth: () => void;
}): JSX.Element {
  const words = copy.taekil;
  const { month } = dateWords(copy.date, picked.month);
  const count = picked.picks.length;
  const empty = count === 0;
  const title = empty ? words.titleEmpty : count === 1 ? words.titleOne : words.titleMany;
  return (
    <>
      <section
        aria-labelledby={RESULT_TITLE_ID}
        className="min-[1100px]:col-start-1 min-[1100px]:row-span-2 min-[1100px]:row-start-1"
      >
        <h2 id={RESULT_TITLE_ID} tabIndex={-1} data-ux-key={key("result_title")} className={`${KR_HEADLINE} mb-3 scroll-mt-4`}>
          {fmt(title, { month, count })}
        </h2>
        {empty ? (
          <PatchGrid columns={1}>
            <Patch tone="kr-saemosi" weave className="space-y-4">
              <EmptyCalendarFigure className="h-[88px] w-28" />
              <p data-ux-key={key("empty_reason")} className={KR_BODY}>
                {fmt(words.empty[picked.purpose], { month })}
              </p>
              <Button variant="secondary" uxKey={key("other_month")} onClick={onOtherMonth}>
                {words.otherMonth}
              </Button>
            </Patch>
          </PatchGrid>
        ) : (
          <>
            <ul className="grid gap-[2px] bg-(--kr-seam-line) p-[2px]">
              {picked.picks.map((pick, index) => (
                <PickRow
                  copy={copy}
                  key={pick.date}
                  pick={pick}
                  purpose={picked.purpose}
                  onReasonSeen={index === 0 && !reasonSeen ? onReasonSeen : null}
                />
              ))}
            </ul>
            <TaekilShare copy={copy} purpose={picked.purpose} picks={picked.picks} />
          </>
        )}
      </section>
      <PatchGrid
        columns={1}
        className="min-[1100px]:col-start-2 min-[1100px]:row-span-3 min-[1100px]:row-start-2 min-[1100px]:self-start"
      >
        <Patch tone="kr-saemosi" weave>
          <RuleList tool="taekil" title={words.rules} rules={rules} />
          {words.lunarNote === "" ? null : (
            <p data-ux-key={key("lunar_note")} className={`${KR_CAPTION} mt-3 text-(--kr-text-muted)`}>
              {words.lunarNote}
            </p>
          )}
        </Patch>
      </PatchGrid>
      <div className="space-y-4 min-[1100px]:col-start-1 min-[1100px]:row-start-3">
        <PatchGrid columns={2}>
          <Patch tone="kr-yeonjjok" weave href={dateToolHref("manse", copy.locale)} uxKey={key("link_manse")}>
            <span className={`${KR_BRAND} block`}>{words.manseName}</span>
            <span className={`${KR_CAPTION} mt-1 block`}>{words.manseNote}</span>
          </Patch>
          <Patch tone="kr-yeonssuk" weave href={dateToolHref("iljin", copy.locale)} uxKey={key("link_iljin")}>
            <span className={`${KR_BRAND} block`}>{words.iljinName}</span>
            <span className={`${KR_CAPTION} mt-1 block`}>{words.iljinNote}</span>
          </Patch>
        </PatchGrid>
        <Disclaimer tool="taekil" text={picked.disclaimer} />
      </div>
    </>
  );
}
