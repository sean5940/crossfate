import type { TimingBand } from "@crossfate/axes";

import type { LuckDeepSaleSpot } from "@/components/result-layout/luck-deep-checkout-href";
import type { ResultLayoutMessages } from "@/components/result-layout/messages";
import { paidEntryOpenForLocale, type SaleContext } from "../global-launch/sale-offer";
import type { ReportView } from "../open-step/report-view";
import type { ReactionValue } from "../reactions/reaction-store";
import { pickFortuneSummary } from "./fortune-summary";
import { pickReactionItems } from "./reaction-items";
import type { ReactionItem } from "./reaction-items";
import type { ResultReading } from "./result-reading-source";
import { timingItemKey } from "./timing-item";

// 선택 골든(`selection-snapshot.ts`)이 성격 특징 구획을 이 이름으로 고정했다. 반응 항목 시험이
// 이 상수로 골든 구획을 찾으므로 두 이름을 같게 둔다(ADR-0016 6절 스텁 값 "personality" 에서 바꿈).
export const PERSONALITY_SECTION_ID = "personality_features";

export type FoldedSectionModel =
  | { id: string; title: string; kind: "sentences"; sentences: readonly string[] }
  | { id: string; title: string; kind: "custom" };

export interface ResultBodyModel {
  fortuneSummary: { title: string; lines: readonly string[]; birthTimeNotice: string | null };
  /** 유료 안내 자리를 렌더 트리에 둘지. 페이지가 판매 제안(`locale_closed` 면 자리 없음)과 구매 여부로 정한다(ADR-0012 2절·ADR-0021). */
  paidSlotShown: boolean;
  typeBlock: ResultReading["typeBlock"];
  reactions: { items: readonly ReactionItem[]; saved: Readonly<Record<string, ReactionValue>> } | null;
  sections: readonly FoldedSectionModel[];
  timing: { band: TimingBand; text: string; itemKey: string; axis: "E2" };
  /** 시기 특징 바로 다음에 luck-deep 진입을 그릴지. 페이지가 `luckDeepEntryShownFor` 로 정한다. */
  luckDeepEntryShown: boolean;
  /** 진입이 가는 판매 자리 앵커 주소. 진입을 그리지 않으면 null 이다. */
  luckDeepEntryHref: string | null;
  /** 진입 글. 진입을 그리지 않으면 null 이다. */
  luckDeepEntryLabel: string | null;
}

export function assembleResultBody(input: {
  reading: ResultReading;
  isCreator: boolean;
  saved: Readonly<Record<string, ReactionValue>>;
  messages: ResultLayoutMessages;
  paidSlotShown: boolean;
  luckDeepEntryShown: boolean;
  luckDeepEntryHref: string | null;
  luckDeepEntryLabel: string | null;
}): ResultBodyModel {
  const { reading, isCreator, saved, messages } = input;
  const items = isCreator ? pickReactionItems(reading.personality.features) : [];
  const timingKey = timingItemKey(reading.timing.band);
  // 창작자면 반응 묶음이 늘 있다. 성격 특징이 3개 미만이어도 시기 항목을 둘 목록이 필요하다(ADR-0027 2.3).
  const reactions = isCreator
    ? {
        items,
        saved: Object.fromEntries(
          [...items.map((i) => i.itemKey), timingKey].filter((key) => key in saved).map((key) => [key, saved[key]!]),
        ),
      }
    : null;

  const personalitySentences = [
    ...reading.personality.features.slice(items.length),
    ...reading.personality.others,
  ].map((s) => s.text);
  const personality: FoldedSectionModel[] =
    personalitySentences.length > 0
      ? [{ id: PERSONALITY_SECTION_ID, title: messages.personalityTitle, kind: "sentences", sentences: personalitySentences }]
      : [];

  // 문장이 0개인 구획은 제목째 뺀다. custom 은 문장 수를 몰라 그대로 둔다.
  const rest: FoldedSectionModel[] = reading.sections.flatMap((section): FoldedSectionModel[] => {
    if (section.kind === "custom") return [section];
    if (section.sentences.length === 0) return [];
    return [{ id: section.id, title: section.title, kind: "sentences", sentences: section.sentences.map((s) => s.text) }];
  });

  return {
    fortuneSummary: {
      title: messages.fortuneSummaryTitle,
      lines: pickFortuneSummary(reading.yearFortune).lines,
      birthTimeNotice: reading.birthTimeKnown ? null : messages.birthTimeNotice,
    },
    paidSlotShown: input.paidSlotShown,
    typeBlock: reading.typeBlock,
    reactions,
    timing: { band: reading.timing.band, text: reading.timing.text, itemKey: timingKey, axis: "E2" },
    sections: [...personality, ...rest],
    luckDeepEntryShown: input.luckDeepEntryShown,
    luckDeepEntryHref: input.luckDeepEntryHref,
    luckDeepEntryLabel: input.luckDeepEntryLabel,
  };
}

/**
 * luck-deep 진입을 보일지. 사지 않은 결과(`unchanged`)이고 그 접속 문맥에서 판매가 열렸고
 * 같은 요청에서 판매 자리를 실제로 그렸을 때만 참이다. 환불했거나 match-deep 만 산 결과도 `unchanged` 라 참이 될 수 있다.
 * 한국어는 늘 열고 영어 판매는 판매 스위치(`salesOpen`)로 정한다(`paidEntryOpenForLocale`). EU·영국·차단 접속은 판매 제안이 `sell` 이 아니라 판매 자리가 null 이다.
 */
export function luckDeepEntryShownFor(
  view: ReportView,
  saleCtx: SaleContext,
  saleSpot: LuckDeepSaleSpot | null,
): boolean {
  return view.kind === "unchanged" && paidEntryOpenForLocale(saleCtx.locale, saleCtx.salesOpen) && saleSpot !== null;
}

/** `afterId` 구획 바로 뒤에 구획을 끼운 사본을 낸다. `afterId` 가 없으면 끝에 붙인다. */
export function insertSectionAfter(
  model: ResultBodyModel,
  afterId: string,
  section: FoldedSectionModel,
): ResultBodyModel {
  const index = model.sections.findIndex((s) => s.id === afterId);
  const at = index === -1 ? model.sections.length : index + 1;
  return { ...model, sections: [...model.sections.slice(0, at), section, ...model.sections.slice(at)] };
}
