import { Fragment } from "react";
import type { CSSProperties, JSX, ReactNode } from "react";
import type { BirthCellView, Locale as AppLocale } from "@crossfate/narrate";

import { epicUxKey } from "@/components/checkout/ux-key";
import { ReactionList } from "@/components/reactions/ReactionList";
import { ReactionViewTracker } from "@/components/reactions/ReactionViewTracker";
import type { ReactionMessages } from "@/components/reactions/messages";
import { KR_BODY, KR_BRAND, KR_CAPTION } from "@/components/newyear/kr-ui";
import { TYPE_ART_FRAME_CLASS } from "@/components/type-art-frame";
import { Link } from "@/components/ui/Link";
import { patchClass } from "@/components/ui/Patch";
import { getResultScreenMessages } from "@/i18n/result-screen";
import { RESULT_BODY_CHILD_ORDER, type ResultBodyModel } from "@/server/result-view/assemble";
import { variantOfSource } from "@/server/result-view/subtypes";
import { traitAxisOfSource } from "@/server/result-view/timing-item";

import { RESULT_SPLIT_BODY_CLASS, RESULT_SPLIT_SLOT_CLASS, resultBodyGridRows, type ResultBodyLayout } from "./layout";
import { SEAM_EDGE_CLASS } from "./seam-edge";
import { FoldedSectionList } from "./FoldedSectionList";
import type { FoldedSectionGroupProps, FoldedSectionProps } from "./FoldedSectionList";
import { SectionSentences } from "./SectionSentences";
import { TimingBlock } from "./TimingBlock";
import { resultUxKey } from "./ux-key";

export interface ResultBodyProps {
  model: ResultBodyModel;
  resultId: string;
  locale: AppLocale;
  customSectionBodies: Readonly<Record<string, JSX.Element>>;
  reactionMessages: ReactionMessages;
  /** 시기 특징 바로 다음 luck-deep 진입. `model.luckDeepEntryShown` 이 거짓이면 받아도 그리지 않는다. */
  luckDeepEntry?: JSX.Element | null;
  // 아래 세 칸은 유료 안내 자리 안에 들어간다. `model.paidSlotContent` 가 고른 칸 하나만 그린다(ADR-0029 6절).
  guideCard: JSX.Element | null;
  reportArea: JSX.Element | null;
  salesOffNotice: JSX.Element | null;
  /** 광고 모드의 광고 열기 카드. 유료 안내 자리 안에 들어가고 `model.paidSlotContent` 가 `reward_card` 일 때만 그린다. */
  rewardCard?: JSX.Element | null;
  /**
   * 구획 목록 다음 덩어리. null 이면 모델대로 창작자는 반응 목록, 다른 브라우저는 시기 블록을 그린다.
   * 뿌리 요소 하나로 넘긴다. 두 단 격자 줄 수(`--result-rows`)가 직계 자식 하나를 요소 하나로 센다.
   */
  afterSections: JSX.Element | null;
  /** 폭 1024 이상 배치(UXDR-0043). 없으면 한 단이다. */
  layout?: ResultBodyLayout;
  /** 태어난 날과 띠로 정한 자기 칸. 유형 이름 다음에 글로 그린다. 없으면 아무것도 더하지 않는다. */
  birthCell?: BirthCellView | null;
  /** 유형 풀이 링크 옆에 둘 단추(만든 사람의 「보내기」). 없으면 링크만 그린다. */
  typeAction?: JSX.Element | null;
}

type ResultBodyChildKey = (typeof RESULT_BODY_CHILD_ORDER)[number];

/** 화면 로캘의 유형 풀이 링크 글이다. ko·en 밖 로캘은 그 로캘 파일에서 읽는다. */
function typeLinkLabel(locale: AppLocale): string {
  return getResultScreenMessages(locale).resultType.link;
}

export function ResultBody({
  model,
  resultId,
  locale,
  customSectionBodies,
  reactionMessages,
  luckDeepEntry = null,
  guideCard,
  reportArea,
  salesOffNotice,
  rewardCard = null,
  afterSections,
  layout = "single",
  birthCell = null,
  typeAction = null,
}: ResultBodyProps): JSX.Element {
  const split = layout === "split";
  const entry = model.luckDeepEntryShown ? luckDeepEntry : null;
  // 묶음과 처음 펼침은 조립이 정했다. 여기서는 구획마다 본문 요소만 만든다.
  const groups: FoldedSectionGroupProps[] = model.sectionGroups.flatMap((group): FoldedSectionGroupProps[] => {
    const sections: FoldedSectionProps[] = [];
    for (const section of group.sections) {
      const { id, title, sectionKey, initiallyOpen } = section;
      if (section.kind === "sentences") {
        sections.push({
          id,
          title,
          sectionKey,
          initiallyOpen,
          body: (
            <SectionSentences
              sentences={section.sentences}
              groupRuns={section.groupRuns}
              subtypeRuns={section.subtypeRuns}
              sharedRuns={section.sharedRuns}
            />
          ),
        });
        continue;
      }
      const body = customSectionBodies[id];
      if (!body) {
        console.error("result-view: 직접 그리는 구획 본문이 없다", id, resultId);
        continue;
      }
      sections.push({ id, title, sectionKey, initiallyOpen, body });
    }
    // 본문을 못 만든 구획만 있던 묶음은 소제목째 뺀다.
    return sections.length === 0 ? [] : [{ id: group.id, heading: group.heading, sections }];
  });

  // 유료 안내 자리는 산 결과면 리포트, 판매가 열렸으면 안내 카드, 판매 불가 나라면 판매 안내 문장, 광고 모드면 광고 열기 카드다. null 이면 자리째 없다.
  const paidSlotChild =
    model.paidSlotContent === "guide_card"
      ? guideCard
      : model.paidSlotContent === "report_area"
        ? reportArea
        : model.paidSlotContent === "sales_off"
          ? salesOffNotice
          : model.paidSlotContent === "reward_card"
            ? rewardCard
            : null;
  const after =
    afterSections ??
    (model.reactions ? (
      <>
        {model.reactionViewVariant !== null && <ReactionViewTracker variant={model.reactionViewVariant} />}
        <ReactionList
          resultId={resultId}
          items={model.reactions.items.map((item) => ({
            itemKey: item.itemKey,
            text: item.text,
            axis: traitAxisOfSource(item.source),
            variant: variantOfSource(item.source),
          }))}
          saved={model.reactions.saved}
          messages={reactionMessages}
          timingItem={{ itemKey: model.timing.itemKey, text: model.timing.text, axis: model.timing.axis }}
          afterTiming={entry}
        />
      </>
    ) : (
      <TimingBlock text={model.timing.text} entry={entry} />
    ));

  const typeLink = (
    <Link
      href={model.typeBlock.href}
      data-ux-key={epicUxKey("03", "type_link")}
      className="inline-flex min-h-12 items-center text-[15px] leading-[22px] font-bold underline underline-offset-4 break-keep"
    >
      {typeLinkLabel(locale)}
    </Link>
  );

  // 직계 자식을 Key 별로 만든 뒤 RESULT_BODY_CHILD_ORDER 차례로 낸다. 두 단도 이 문서 순서 그대로 칸만 나눈다.
  // 마지막 자리는 상수 값대로 반응 목록 Key 칸에 두고 그 안에 반응 묶음·시기 덩어리·넘겨 받은 덩어리 가운데 하나를 담는다.
  const children: Partial<Record<ResultBodyChildKey, ReactNode>> = {
    "ux.result_expectation_gap.01.type_block": (
      <div
        data-ui="patch"
        data-ux-key={resultUxKey("01", "type_block")}
        className={`${patchClass("kr-yeonchija")} ${SEAM_EDGE_CLASS} flex! items-center gap-4`}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          data-ux-key={resultUxKey("01", "type_image")}
          src={model.typeBlock.imageSrc}
          alt={model.typeBlock.imageAlt}
          width={88}
          height={88}
          className={`h-22 w-22 shrink-0 ${TYPE_ART_FRAME_CLASS}`}
        />
        <div className="min-w-0">
          <p data-ux-key={resultUxKey("01", "type_name")} className={`${KR_BRAND} break-keep`}>
            {model.typeBlock.name}
          </p>
          {birthCell && (
            <>
              <p data-birth-cell="name" className={`mt-2 ${KR_BODY} font-bold break-keep wrap-break-word`}>
                {birthCell.name}
              </p>
              <p data-birth-cell="text" className={`mt-1 ${KR_BODY} break-keep wrap-break-word`}>
                {birthCell.text}
              </p>
              <p
                data-birth-cell="basis"
                className={`mt-2 ${KR_CAPTION} break-keep wrap-break-word text-(--kr-text-muted)`}
              >
                {birthCell.basis[0]}
              </p>
              {birthCell.basis[1] && (
                <p data-birth-cell="ipchun" className={`${KR_CAPTION} break-keep wrap-break-word text-(--kr-text-muted)`}>
                  {birthCell.basis[1]}
                </p>
              )}
            </>
          )}
          {typeAction ? (
            <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1">
              {typeLink}
              {typeAction}
            </div>
          ) : (
            typeLink
          )}
        </div>
      </div>
    ),
    "ux.result_expectation_gap.01.fortune_summary": (
      <section
        data-ui="patch"
        data-ux-key={resultUxKey("01", "fortune_summary")}
        className={`${patchClass("kr-saemosi")} ${SEAM_EDGE_CLASS} space-y-3`}
      >
        <h2 data-ux-key={resultUxKey("01", "fortune_summary_title")} className={`${KR_BRAND} break-keep`}>
          {model.fortuneSummary.title}
        </h2>
        {model.fortuneSummary.lines.length > 0 && (
          <ul className="list-disc space-y-2 pl-5">
            {model.fortuneSummary.lines.map((line, index) => (
              <li key={index} data-ux-key={resultUxKey("01", "fortune_summary_line")}>
                {line}
              </li>
            ))}
          </ul>
        )}
        {model.fortuneSummary.birthTimeNotice && (
          <p data-ux-key={resultUxKey("01", "birth_time_notice")} className={`${KR_CAPTION} text-(--kr-text-muted)`}>
            {model.fortuneSummary.birthTimeNotice}
          </p>
        )}
      </section>
    ),
    // 판매가 닫힌 언어 판의 사지 않은 결과는 자리 자체를 두지 않아 운세 요약 다음 형제가 유형이다(ADR-0054 2.1).
    "ux.result_expectation_gap.01.paid_slot":
      paidSlotChild === null ? null : (
        <div data-ux-key={resultUxKey("01", "paid_slot")} className={split ? RESULT_SPLIT_SLOT_CLASS : undefined}>
          {paidSlotChild}
        </div>
      ),
    "ux.result_expectation_gap.02.section_list": groups.length > 0 ? <FoldedSectionList groups={groups} /> : null,
    "ux.result_expectation_gap.03.reaction_list": after,
  };
  // 빈 칸(null)도 걸러 내지 않고 자리를 지킨다. 걸러 내면 뒤 형제의 위치가 당겨져 useId 값(접힌 구획 aria-controls)이
  // 유료 안내 자리 유무에 따라 달라진다.
  const ordered = RESULT_BODY_CHILD_ORDER.map((key) => [key, children[key] ?? null] as const);
  // 두 단이면 유료 안내 자리가 오른쪽 칸에서 왼쪽 자식이 차지하는 줄 전부와 마지막 남는 줄에 걸친다(ADR-0054 2.2).
  // 줄 값은 한 단에도 같이 단다. CSS 는 두 단 격자에서만 읽고, 자리 유무로 배치만 갈리는 결과끼리 마크업이 배치 속성 밖에서 같게 둔다.
  const leftCount = ordered.filter(([key, node]) => node !== null && key !== "ux.result_expectation_gap.01.paid_slot").length;
  const gridStyle = { "--result-rows": resultBodyGridRows(leftCount) } as CSSProperties;

  return (
    <div
      data-ux-key={resultUxKey("01", "result_body")}
      data-result-layout={layout}
      className={split ? `space-y-8 ${RESULT_SPLIT_BODY_CLASS}` : "space-y-8"}
      style={gridStyle}
    >
      {ordered.map(([key, node]) => (
        <Fragment key={key}>{node}</Fragment>
      ))}
    </div>
  );
}
