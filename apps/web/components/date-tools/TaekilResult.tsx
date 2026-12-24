import { useState, type JSX } from "react";

import type { TaekilPick, TaekilPurpose } from "@crossfate/engines/date-tools";

import { TrackOnFirstView } from "@/components/analytics/TrackOnFirstView";
import { KR_BODY, KR_BRAND, KR_CAPTION, KR_HEADLINE, KR_LABEL, KrIcon } from "@/components/newyear/kr-ui";
import { Button } from "@/components/ui/Button";
import { Patch, PatchGrid } from "@/components/ui/Patch";
import { trackEvent } from "@/lib/analytics/client";
import { dateToolHref } from "@/lib/date-tools/entries";

import type { DateToolResult } from "./compute";
import { EmptyCalendarFigure } from "./figures";
import { dateToolKey, dateWords, emptyReason, lunarText } from "./messages";
import { Disclaimer, RESULT_TITLE_ID, RuleList } from "./result-parts";
import { TaekilShare } from "./TaekilShare";

const key = (name: string) => dateToolKey("taekil", name);

function PickRow({
  pick,
  purpose,
  onReasonSeen,
}: {
  pick: TaekilPick;
  purpose: TaekilPurpose;
  /** 까닭 버튼이 보였을 때 알릴 줄에만 준다. */
  onReasonSeen: (() => void) | null;
}) {
  const [open, setOpen] = useState(false);
  const { month, day, weekday } = dateWords(pick.date);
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
          {month}월 {day}일 {weekday}
        </h3>
        <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1">
          <p data-ux-key={key("pick_lunar")} className={KR_LABEL}>
            {lunarText(pick.lunar)}
          </p>
          {pick.sonFree ? (
            <p
              data-ux-key={key("pick_son")}
              className={`${KR_CAPTION} bg-(--kr-yeonssuk) px-2 py-0.5 font-bold dark:bg-(--kr-ssuk-night)`}
            >
              손 없는 날
            </p>
          ) : null}
        </div>
        <p data-ux-key={key("pick_relation")} className={`${KR_LABEL} mt-1`}>
          {pick.iljin.stem}
          {pick.iljin.branch}일 · {pick.relationLabel}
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
            aria-label={`${month}월 ${day}일 까닭 ${open ? "접기" : "보기"}`}
            onClick={() => {
              if (!open) trackEvent("taekil_reason_open", { purpose });
              setOpen(!open);
            }}
            className={`${KR_LABEL} mt-3 inline-flex min-h-12 items-center gap-2 rounded-[4px] border-[1.5px] border-(--kr-text) px-4`}
          >
            까닭 {open ? "접기" : "보기"}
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
  result: { picked, rules },
  reasonSeen,
  onReasonSeen,
  onOtherMonth,
}: {
  result: Extract<DateToolResult, { tool: "taekil" }>;
  reasonSeen: boolean;
  onReasonSeen: () => void;
  onOtherMonth: () => void;
}): JSX.Element {
  const { month } = dateWords(picked.month);
  const empty = picked.picks.length === 0;
  return (
    <>
      <section
        aria-labelledby={RESULT_TITLE_ID}
        className="min-[1100px]:col-start-1 min-[1100px]:row-span-2 min-[1100px]:row-start-1"
      >
        <h2 id={RESULT_TITLE_ID} tabIndex={-1} data-ux-key={key("result_title")} className={`${KR_HEADLINE} mb-3 scroll-mt-4`}>
          {empty ? `${month}월에는 고른 날이 없어요` : `${month}월에 고른 날 ${picked.picks.length}일`}
        </h2>
        {empty ? (
          <PatchGrid columns={1}>
            <Patch tone="kr-saemosi" weave className="space-y-4">
              <EmptyCalendarFigure className="h-[88px] w-28" />
              <p data-ux-key={key("empty_reason")} className={KR_BODY}>
                {emptyReason(picked.purpose, month)}
              </p>
              <Button variant="secondary" uxKey={key("other_month")} onClick={onOtherMonth}>
                다른 달 고르기
              </Button>
            </Patch>
          </PatchGrid>
        ) : (
          <>
            <ul className="grid gap-[2px] bg-(--kr-seam-line) p-[2px]">
              {picked.picks.map((pick, index) => (
                <PickRow
                  key={pick.date}
                  pick={pick}
                  purpose={picked.purpose}
                  onReasonSeen={index === 0 && !reasonSeen ? onReasonSeen : null}
                />
              ))}
            </ul>
            <TaekilShare purpose={picked.purpose} picks={picked.picks} />
          </>
        )}
      </section>
      <PatchGrid
        columns={1}
        className="min-[1100px]:col-start-2 min-[1100px]:row-span-3 min-[1100px]:row-start-2 min-[1100px]:self-start"
      >
        <Patch tone="kr-saemosi" weave>
          <RuleList tool="taekil" title="이렇게 골랐어요" rules={rules} />
        </Patch>
      </PatchGrid>
      <div className="space-y-4 min-[1100px]:col-start-1 min-[1100px]:row-start-3">
        <PatchGrid columns={2}>
          <Patch tone="kr-yeonjjok" weave href={dateToolHref("manse")} uxKey={key("link_manse")}>
            <span className={`${KR_BRAND} block`}>만세력</span>
            <span className={`${KR_CAPTION} mt-1 block`}>내 사주 표를 한눈에 봐요</span>
          </Patch>
          <Patch tone="kr-yeonssuk" weave href={dateToolHref("iljin")} uxKey={key("link_iljin")}>
            <span className={`${KR_BRAND} block`}>오늘의 일진</span>
            <span className={`${KR_CAPTION} mt-1 block`}>오늘 하루와 나의 관계를 읽어요</span>
          </Patch>
        </PatchGrid>
        <Disclaimer tool="taekil" text={picked.disclaimer} />
      </div>
    </>
  );
}
