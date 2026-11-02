import type { JSX } from "react";
import type { Locale as AppLocale } from "@crossfate/narrate";

import { ReactionList } from "@/components/reactions/ReactionList";
import type { ReactionMessages } from "@/components/reactions/messages";
import { ART_VERSION } from "@/lib/artVersion";
import type { ResultBodyModel } from "@/server/result-view/assemble";

import { FoldedSectionList } from "./FoldedSectionList";
import type { FoldedSectionProps } from "./FoldedSectionList";
import { resultUxKey } from "./ux-key";

export interface ResultBodyProps {
  model: ResultBodyModel;
  resultId: string;
  locale: AppLocale;
  paidSlot: JSX.Element;
  customSectionBodies: Readonly<Record<string, JSX.Element>>;
  reactionMessages: ReactionMessages;
}

export function ResultBody({
  model,
  resultId,
  paidSlot,
  customSectionBodies,
  reactionMessages,
}: ResultBodyProps): JSX.Element {
  const sections: FoldedSectionProps[] = [];
  for (const section of model.sections) {
    if (section.kind === "sentences") {
      sections.push({
        id: section.id,
        title: section.title,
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
    sections.push({ id: section.id, title: section.title, body });
  }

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
      {model.paidSaleOpen ? (
        <div data-ux-key={resultUxKey("01", "paid_slot")}>{paidSlot}</div>
      ) : (
        <div data-ux-key={resultUxKey("01", "paid_slot")} data-empty="true" />
      )}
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
      {model.reactions && (
        <ReactionList
          resultId={resultId}
          items={model.reactions.items}
          saved={model.reactions.saved}
          messages={reactionMessages}
        />
      )}
      <FoldedSectionList sections={sections} />
    </div>
  );
}
