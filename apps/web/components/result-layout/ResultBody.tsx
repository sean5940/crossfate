import type { JSX } from "react";
import type { Locale as AppLocale } from "@crossfate/narrate";

import { ReactionList } from "@/components/reactions/ReactionList";
import type { ReactionMessages } from "@/components/reactions/messages";
import { ART_VERSION } from "@/lib/artVersion";
import type { ResultBodyModel } from "@/server/result-view/assemble";
import { resultSectionKeyOf } from "@/server/result-view/section-groups";
import { traitAxisOfSource } from "@/server/result-view/timing-item";

import { FoldedSectionList } from "./FoldedSectionList";
import type { FoldedSectionGroupProps, FoldedSectionProps } from "./FoldedSectionList";
import { TimingBlock } from "./TimingBlock";
import { resultUxKey } from "./ux-key";

export interface ResultBodyProps {
  model: ResultBodyModel;
  resultId: string;
  locale: AppLocale;
  /** 유료 안내 자리 안에 넣을 리포트 자리. `model.paidSlotShown` 이 거짓이면 페이지가 만들지 않고 null 을 넘긴다. */
  paidSlot: JSX.Element | null;
  customSectionBodies: Readonly<Record<string, JSX.Element>>;
  reactionMessages: ReactionMessages;
  /** 시기 특징 바로 다음 luck-deep 진입. `model.luckDeepEntryShown` 이 거짓이면 받아도 그리지 않는다. */
  luckDeepEntry?: JSX.Element | null;
  // 아래 네 칸은 ADR-0029 2.9 대로 필수다. 아직 렌더에 쓰지 않고 운영 페이지는 null 을 넘긴다.
  guideCard: JSX.Element | null;
  reportArea: JSX.Element | null;
  salesOffNotice: JSX.Element | null;
  /** 창작자면 반응 목록, 다른 브라우저면 시기 블록이 들어갈 칸이다. */
  afterSections: JSX.Element | null;
}

export function ResultBody({
  model,
  resultId,
  paidSlot,
  customSectionBodies,
  reactionMessages,
  luckDeepEntry = null,
}: ResultBodyProps): JSX.Element {
  const entry = model.luckDeepEntryShown ? luckDeepEntry : null;
  const sections: FoldedSectionProps[] = [];
  for (const section of model.sections) {
    if (section.kind === "sentences") {
      sections.push({
        id: section.id,
        title: section.title,
        sectionKey: resultSectionKeyOf(section.id),
        initiallyOpen: false,
        body: (
          <div className="space-y-2 pb-4">
            {section.sentences.map((text, index) => (
              <p key={index} data-ux-key={resultUxKey("02", "section_sentence")}>
                {text}
              </p>
            ))}
          </div>
        ),
      });
      continue;
    }
    const body = customSectionBodies[section.id];
    if (!body) {
      console.error("result-view: 직접 그리는 구획 본문이 없다", section.id, resultId);
      continue;
    }
    sections.push({ id: section.id, title: section.title, sectionKey: resultSectionKeyOf(section.id), initiallyOpen: false, body });
  }
  // 묶음 나누기는 이후 task 몫이라 지금은 모든 구획을 한 묶음에 담는다. 목록은 묶음 제목을 그리지 않는다.
  const groups: FoldedSectionGroupProps[] = [{ id: "self", heading: "", sections }];

  return (
    <div data-ux-key={resultUxKey("01", "result_body")} className="space-y-6">
      <section
        data-ux-key={resultUxKey("01", "fortune_summary")}
        className="space-y-2 rounded-2xl border border-[var(--color-line)] bg-[var(--color-gold)]/8 p-5"
      >
        <h2 data-ux-key={resultUxKey("01", "fortune_summary_title")} className="font-display text-xl font-bold break-keep">
          {model.fortuneSummary.title}
        </h2>
        {model.fortuneSummary.lines.length > 0 && (
          <ul className="list-disc space-y-2 pl-5 text-[length:var(--fs-lead)]">
            {model.fortuneSummary.lines.map((line, index) => (
              <li key={index} data-ux-key={resultUxKey("01", "fortune_summary_line")}>
                {line}
              </li>
            ))}
          </ul>
        )}
        {model.fortuneSummary.birthTimeNotice && (
          <p data-ux-key={resultUxKey("01", "birth_time_notice")} className="text-sm text-[var(--color-muted)]">
            {model.fortuneSummary.birthTimeNotice}
          </p>
        )}
      </section>
      {/* 판매가 닫힌 언어 판의 사지 않은 결과는 자리 자체를 두지 않아 다음 형제가 유형 덩어리다(ADR-0016 2절, UXDR-0020). */}
      {model.paidSlotShown && paidSlot && <div data-ux-key={resultUxKey("01", "paid_slot")}>{paidSlot}</div>}
      <div data-ux-key={resultUxKey("01", "type_block")} className="flex items-center gap-4">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          data-ux-key={resultUxKey("01", "type_image")}
          src={`${model.typeBlock.imageSrc}?v=${ART_VERSION}`}
          alt={model.typeBlock.imageAlt}
          className="h-[72px] w-[72px] rounded-full object-cover"
        />
        <span data-ux-key={resultUxKey("01", "type_name")} className="font-display text-xl font-bold break-keep">
          {model.typeBlock.name}
        </span>
      </div>
      {/* 반응 묶음이 없는 브라우저(결과를 만들지 않은 곳)는 유형 바로 다음에 시기 문단을 본다. */}
      {model.reactions === null && <TimingBlock text={model.timing.text} entry={entry} />}
      {model.reactions && (
        <ReactionList
          resultId={resultId}
          items={model.reactions.items.map((item) => ({
            itemKey: item.itemKey,
            text: item.text,
            axis: traitAxisOfSource(item.source),
          }))}
          saved={model.reactions.saved}
          messages={reactionMessages}
          timingItem={{ itemKey: model.timing.itemKey, text: model.timing.text, axis: model.timing.axis }}
          afterTiming={entry}
        />
      )}
      <FoldedSectionList groups={groups} />
    </div>
  );
}
