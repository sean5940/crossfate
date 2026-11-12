import type { TimingBand } from "@crossfate/axes";

import type { LuckDeepSaleSpot } from "@/components/result-layout/luck-deep-checkout-href";
import type { ResultLayoutMessages } from "@/components/result-layout/messages";
import type { AppLocale } from "@/i18n/config";
import { paidEntryOpenForLocale, type SaleContext } from "../global-launch/sale-offer";
import type { ReportView } from "../open-step/report-view";
import type { ReactionValue } from "../reactions/reaction-store";
import { pickFortuneSummary } from "./fortune-summary";
import { pickReactionItems } from "./reaction-items";
import type { ReactionItem } from "./reaction-items";
import type { ResultReading } from "./result-reading-source";
import type { ResultSectionGroupMessages, SectionGroupModel } from "./section-groups";
import { timingItemKey } from "./timing-item";

// 선택 골든(`selection-snapshot.ts`)이 성격 특징 구획을 이 이름으로 고정했다. 반응 항목 시험이
// 이 상수로 골든 구획을 찾으므로 두 이름을 같게 둔다(ADR-0016 6절 스텁 값 "personality" 에서 바꿈).
export const PERSONALITY_SECTION_ID = "personality_features";

export type FoldedSectionModel =
  | { id: string; title: string; kind: "sentences"; sentences: readonly string[] }
  | { id: string; title: string; kind: "custom" };

/** 유료 안내 자리에 무엇을 그릴지(ADR-0029 6절). null 이면 자리가 없다. */
export type PaidSlotContent = "guide_card" | "report_area" | "sales_off" | null;

/**
 * result_body 직계 자식의 순서(ADR-0029 6절). paid_slot 은 paidSlotContent 가 null 이면 없다.
 * 마지막 자리는 창작자면 반응 목록이고 다른 브라우저면 시기 블록이다. 값은 반응 목록 쪽으로 적었다.
 */
export const RESULT_BODY_CHILD_ORDER: readonly [
  "ux.result_expectation_gap.01.type_block",
  "ux.result_expectation_gap.01.fortune_summary",
  "ux.result_expectation_gap.01.paid_slot",
  "ux.result_expectation_gap.02.section_list",
  "ux.result_expectation_gap.03.reaction_list" | "ux.e2_e3_54_23.01.timing_block",
] = [
  "ux.result_expectation_gap.01.type_block",
  "ux.result_expectation_gap.01.fortune_summary",
  "ux.result_expectation_gap.01.paid_slot",
  "ux.result_expectation_gap.02.section_list",
  "ux.result_expectation_gap.03.reaction_list",
];

export interface ResultBodyModel {
  fortuneSummary: { title: string; lines: readonly string[]; birthTimeNotice: string | null };
  /** 유료 안내 자리를 렌더 트리에 둘지. 페이지가 판매 제안(`locale_closed` 면 자리 없음)과 구매 여부로 정한다(ADR-0012 2절·ADR-0021). */
  paidSlotShown: boolean;
  /** 머리 h1 글. 스텁이라 지금은 빈 문자열이다. */
  title: string;
  /** href 는 유형 해설 페이지 주소다. 스텁이라 지금은 빈 문자열이다. */
  typeBlock: ResultReading["typeBlock"] & { href: string };
  /** 스텁이라 지금은 null 이다. 이후 task 가 paidSlotShown 과 같은 뜻으로 맞춘다. */
  paidSlotContent: PaidSlotContent;
  /** paidSlotContent 가 'guide_card' 일 때 참이다. 스텁이라 지금은 거짓이다. */
  stickyBuyBarShown: boolean;
  /** 스텁이라 지금은 빈 목록이다. 화면은 아직 sections 로 그린다. */
  sectionGroups: readonly SectionGroupModel[];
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
  // 아래 일곱 칸은 ADR-0029 2.9 대로 필수다. 스텁이라 아직 읽지 않는다.
  purchased: boolean;
  saleOpen: boolean;
  salesOffSlot: "notice" | "omit";
  nickname: string | null;
  titleFallback: string;
  typeSlug: string;
  groupMessages: ResultSectionGroupMessages;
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
    title: "",
    typeBlock: { ...reading.typeBlock, href: "" },
    paidSlotContent: null,
    stickyBuyBarShown: false,
    sectionGroups: [],
    reactions,
    timing: { band: reading.timing.band, text: reading.timing.text, itemKey: timingKey, axis: "E2" },
    sections: [...personality, ...rest],
    luckDeepEntryShown: input.luckDeepEntryShown,
    luckDeepEntryHref: input.luckDeepEntryHref,
    luckDeepEntryLabel: input.luckDeepEntryLabel,
  };
}

/** 스텁이다. 닉네임으로 머리 제목을 만드는 일은 이후 task 가 채운다. */
export function resultTitle(nickname: string | null, locale: AppLocale, fallback: string): string {
  void nickname;
  void locale;
  void fallback;
  return "";
}

/** 스텁이다. 유형 해설 페이지 주소를 만드는 일은 이후 task 가 채운다. */
export function typePagePath(locale: AppLocale, typeSlug: string): string {
  void locale;
  void typeSlug;
  return "";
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
