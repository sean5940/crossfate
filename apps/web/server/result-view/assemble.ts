import type { TimingBand } from "@crossfate/axes";
import { isNarrateLocale } from "@crossfate/narrate";

import type { LuckDeepSaleSpot } from "@/components/result-layout/luck-deep-checkout-href";
import type { ResultLayoutMessages } from "@/components/result-layout/messages";
import { sharedSentenceRuns, type SentenceRun } from "@/components/result-layout/shared-sentences";
import type { AppLocale, SupportedLocale } from "@/i18n/config";
import resultDictionary from "@/i18n/epic-20261104-result.json";
import { localeScreens } from "@/i18n/locale-screens";
import { publicPath } from "@/i18n/public-path";
import type { MonetizationSlot } from "../ad-unlock/slot";
import { isLocaleClosedOffer, paidEntryOpenForLocale, type SaleContext, type SaleOffer } from "../global-launch/sale-offer";
import type { ReportView } from "../open-step/report-view";
import type { ReactionValue } from "../reactions/reaction-store";
import { fieldItemOf } from "./fixed-judgments";
import { pickFortuneSummary } from "./fortune-summary";
import { itemKeyOf, personalityBodySentences } from "./reaction-items";
import type { ReactionItem } from "./reaction-items";
import { reactionItemsForLocale } from "./reaction-keys";
import type { ReadingSentence, ResultReading } from "./result-reading-source";
import { RESULT_SECTION_TYPE_PAGE_SECTION } from "./follow-type-page";
import { buildSectionGroups } from "./section-groups";
import type { ResultSectionGroupMessages, SectionGroupModel } from "./section-groups";
import { sourceNotesFor } from "./source-notes";
import type { SourceNoteModel } from "./source-notes";
import { typeJudgmentSentencesOf } from "./subtype-reading";
import { SUBTYPE_SYSTEM, WEALTH_SECTION_ID } from "./subtypes";
import { timingItemKey } from "./timing-item";

// 선택 골든(`selection-snapshot.ts`)이 성격 특징 구획을 이 이름으로 고정했다. 반응 항목 시험이
// 이 상수로 골든 구획을 찾으므로 두 이름을 같게 둔다(ADR-0016 6절 스텁 값 "personality" 에서 바꿈).
export const PERSONALITY_SECTION_ID = "personality_features";

export type FoldedSectionModel =
  | {
      id: string;
      title: string;
      kind: "sentences";
      sentences: readonly string[];
      /** 모양 없는 묶음에 드는 문장 구간. 묶음 없는 구획에는 키가 없다. */
      groupRuns?: readonly SentenceGroupRun[];
      /** 세부형 문장 묶음 구간(ADR-0039 2.5). 세부형 문장이 없는 구획에는 키가 없다. */
      subtypeRuns?: readonly SubtypeRun[];
      /** 유형 페이지와 나누는 공용 문장 묶음 구간(ADR-0053 2.2). 나눌 수 없는 대유형 결과의 대응표 구획에만 키가 있다. */
      sharedRuns?: readonly SentenceRun[];
    }
  | { id: string; title: string; kind: "custom"; sourceNotes?: readonly SourceNoteModel[] };

/** 유료 안내 자리에 무엇을 그릴지(ADR-0029 6절). null 이면 자리가 없다. `reward_card` 는 광고 모드의 광고 열기 카드다(ADR-0037). */
export type PaidSlotContent = "guide_card" | "report_area" | "sales_off" | "reward_card" | null;

/**
 * result_body 직계 자식의 순서(ADR-0029 6절 자리, 값은 ADR-0054 2.1). 운세 요약 → 유료 안내 자리 → 유형 차례다.
 * `ResultBody` 가 이 상수 차례로 자식을 낸다. paid_slot 은 paidSlotContent 가 null 이면 없다.
 * 마지막 자리는 창작자면 반응 목록이고 다른 브라우저면 시기 블록이다. 값은 반응 목록 쪽으로 적었다.
 */
export const RESULT_BODY_CHILD_ORDER: readonly [
  "ux.result_expectation_gap.01.fortune_summary",
  "ux.result_expectation_gap.01.paid_slot",
  "ux.result_expectation_gap.01.type_block",
  "ux.result_expectation_gap.02.section_list",
  "ux.result_expectation_gap.03.reaction_list" | "ux.e2_e3_54_23.01.timing_block",
] = [
  "ux.result_expectation_gap.01.fortune_summary",
  "ux.result_expectation_gap.01.paid_slot",
  "ux.result_expectation_gap.01.type_block",
  "ux.result_expectation_gap.02.section_list",
  "ux.result_expectation_gap.03.reaction_list",
];

/** 고친 판정이 문장을 내는 묶음(ADR-0033 6절). 화면은 이 묶음마다 UX Key 를 단다. */
export type FixedJudgmentGroup = "personality_traits" | "wealth_text" | "business_text";

/** 문장 목록 `[start, end)` 연속 구간 하나가 한 묶음에 든다. */
export interface SentenceGroupRun {
  group: FixedJudgmentGroup;
  start: number;
  end: number;
}

const FIELD_ITEM_GROUP = { wealth: "wealth_text", business: "business_text" } as const;

/**
 * 구획 문장 가운데 모양 없는 묶음에 드는 문장의 연속 구간을 낸다. 문장 하나는 묶음 하나나 없음이다.
 * 위치가 `personalityFeatureCount` 미만이면 `personality_traits` 이고 아니면 출처가 재물·사업 항목(`fieldItemOf`)일 때
 * `wealth_text`·`business_text` 다. 같은 묶음이고 이웃한 문장은 한 구간으로 합치고 묶음 없는 문장이 끼면 구간이 갈린다.
 * `personalityFeatureCount` 는 성격 설명 구획 앞쪽 특징 문장 수이고 그 밖 구획은 0 이다.
 */
export function sentenceGroupRuns(
  sentences: readonly ReadingSentence[],
  options: { personalityFeatureCount: number },
): readonly SentenceGroupRun[] {
  const runs: SentenceGroupRun[] = [];
  sentences.forEach((sentence, index) => {
    const field = fieldItemOf(sentence.source);
    const group: FixedJudgmentGroup | null =
      index < options.personalityFeatureCount ? "personality_traits" : field === null ? null : FIELD_ITEM_GROUP[field];
    if (group === null) return;
    const last = runs[runs.length - 1];
    if (last !== undefined && last.group === group && last.end === index) last.end = index + 1;
    else runs.push({ group, start: index, end: index + 1 });
  });
  return runs;
}

/** 세부형 문장이 드는 묶음(ADR-0039 6절). 성격 설명 구획은 `subtype_personality`, 재물 구획은 `subtype_wealth` 다. */
export type SubtypeGroup = "subtype_personality" | "subtype_wealth";

/** 문장 목록 `[start, end)` 연속 구간 하나가 세부형 묶음 하나에 든다. */
export interface SubtypeRun {
  group: SubtypeGroup;
  start: number;
  end: number;
}

/**
 * 세부형 출처 문장의 연속 구간을 낸다. 이웃한 세부형 문장은 한 구간으로 합치고 다른 문장이 끼면 구간이 갈린다.
 * `splitAt` 에 든 위치(판정 묶음의 `start`·`end`)에서는 이웃해도 새 구간을 연다. 그래서 구간 하나는 판정 묶음 하나의 안이나 밖에 통째로 든다.
 */
export function subtypeRunsOf(
  sentences: readonly ReadingSentence[],
  group: SubtypeGroup,
  splitAt: readonly number[] = [],
): readonly SubtypeRun[] {
  const runs: SubtypeRun[] = [];
  sentences.forEach((sentence, index) => {
    if (sentence.source.system !== SUBTYPE_SYSTEM) return;
    const last = runs[runs.length - 1];
    if (last !== undefined && last.end === index && !splitAt.includes(index)) last.end = index + 1;
    else runs.push({ group, start: index, end: index + 1 });
  });
  return runs;
}

export interface ResultBodyModel {
  fortuneSummary: { title: string; lines: readonly string[]; birthTimeNotice: string | null };
  /** 유료 안내 자리를 렌더 트리에 둘지. 페이지가 판매 제안(`locale_closed` 면 자리 없음)과 구매 여부로 정한다(ADR-0012 2절·ADR-0021). */
  paidSlotShown: boolean;
  /** 머리 h1 글. 닉네임이 있으면 로캘 문구에 넣고 없으면 `titleFallback` 이다. */
  title: string;
  /** href 는 유형 해설 페이지 주소다. */
  typeBlock: ResultReading["typeBlock"] & { href: string };
  /** 유료 안내 자리에 그릴 것. 산 결과는 report_area, 판매가 열렸으면 guide_card, 닫혔으면 salesOffSlot 이 정한다. */
  paidSlotContent: PaidSlotContent;
  /** `sections` 를 세 묶음으로 나눈 것이다. 구획이 없는 묶음은 없다. */
  sectionGroups: readonly SectionGroupModel[];
  reactions: { items: readonly ReactionItem[]; saved: Readonly<Record<string, ReactionValue>> } | null;
  /** `reaction_view` 의 `variant` 다. 반응 항목 묶음이 그려지고 항목이 1개 이상일 때만 그 결과의 세부형 코드이고 아니면 null 이다. */
  reactionViewVariant: string | null;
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
  // 아래 일곱 칸은 ADR-0029 2.9 대로 필수다. 앞 셋은 유료 안내 자리 판정(`paidSlotInputOf` 가 만든다)이다.
  purchased: boolean;
  saleOpen: boolean;
  salesOffSlot: "notice" | "omit";
  nickname: string | null;
  titleFallback: string;
  typeSlug: string;
  groupMessages: ResultSectionGroupMessages;
  /** 광고 모드의 유료 안내 자리 판정이다. 없거나 `unchanged` 면 출력이 이 칸이 없던 때와 같다. */
  monetization?: MonetizationSlot;
  /** 반응 항목 키를 정하는 정본(`ko`) 읽기다(ADR-0049). 없으면 `reading` 을 정본으로 쓴다. */
  canonicalReading?: ResultReading;
}): ResultBodyModel {
  const { reading, isCreator, saved, messages } = input;
  const items = isCreator ? reactionItemsForLocale(input.canonicalReading ?? reading, reading) : [];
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

  const personalitySentences = personalityBodySentences(reading.personality, isCreator ? items : null);
  // 본문 앞쪽에 남은 특징 문장 수다. 마지막 반응 항목이 `others` 의 세부형 문장으로 바뀌면 특징 문장이 하나 더 남는다.
  const itemKeys = new Set(items.map((i) => i.itemKey));
  const personalityRuns = sentenceGroupRuns(personalitySentences, {
    personalityFeatureCount: reading.personality.features.filter((f) => !itemKeys.has(itemKeyOf(f.source))).length,
  });
  const personalitySubtypeRuns = subtypeRunsOf(personalitySentences, "subtype_personality", runEdgesOf(personalityRuns));
  // 나눌 수 없는 대유형의 문장 자료가 있는 언어 결과만 공용 문장을 유형 페이지 문장으로 따르므로(`followTypePageSentences`) 그때만 묶음을 둔다.
  // 세부형 칸이 생기기 전 꼴로 만든 읽기(시험 픽스처)에는 `subtype` 이 없어 나눌 수 있는 대유형처럼 묶음 없이 둔다.
  const subtype = reading.subtype as ResultReading["subtype"] | undefined;
  const undivided = subtype?.axis === null && isNarrateLocale(reading.locale);
  const sharedRunsOf = (sectionId: string, sentences: readonly ReadingSentence[]): readonly SentenceRun[] =>
    RESULT_SECTION_TYPE_PAGE_SECTION[sectionId] === undefined ? [] : sharedSentenceRuns(sentences, undivided);
  const personalitySharedRuns = sharedRunsOf(PERSONALITY_SECTION_ID, personalitySentences);
  const personality: FoldedSectionModel[] =
    personalitySentences.length > 0
      ? [
          {
            id: PERSONALITY_SECTION_ID,
            title: messages.personalityTitle,
            kind: "sentences",
            sentences: personalitySentences.map((s) => s.text),
            ...(personalityRuns.length > 0 ? { groupRuns: personalityRuns } : {}),
            ...(personalitySubtypeRuns.length > 0 ? { subtypeRuns: personalitySubtypeRuns } : {}),
            ...(personalitySharedRuns.length > 0 ? { sharedRuns: personalitySharedRuns } : {}),
          },
        ]
      : [];

  // 근거 보기 출처 줄은 성격 설명 전체 → 직업 → 재물 문장 순으로 판정마다 한 번 낸다. 반응 항목으로 옮긴 특징도
  // 넣어야 만든 브라우저와 다른 브라우저의 출처 줄이 같다. 판정 이름이 없는 로캘은 내지 않는다.
  // 세부형 출처 문장은 바꾸기 전 판정 출처로 되돌려 읽는다. 그러지 않으면 `domain:A`·`domain:B` 줄이 사라진다.
  const sourceNotes = isNarrateLocale(reading.locale)
    ? sourceNotesFor(
        [
          ...typeJudgmentSentencesOf(reading.personality.features, "A"),
          ...typeJudgmentSentencesOf(reading.personality.others, "A"),
          ...sectionSentencesOf(reading, "domain_d"),
          ...typeJudgmentSentencesOf(sectionSentencesOf(reading, WEALTH_SECTION_ID), "B"),
        ],
        reading.locale,
        { showJudgmentName: true },
      )
    : [];

  // 문장이 0개인 구획은 제목째 뺀다. custom 은 문장 수를 몰라 그대로 둔다.
  // 행운 구획은 태어난 해(태국 달력)를 적고 색·방향은 태어난 요일을, 숫자는 생명수를 드러낸다. 받은 사람에게는 제목째 뺀다.
  const rest: FoldedSectionModel[] = reading.sections.flatMap((section): FoldedSectionModel[] => {
    if (section.id === "lucky_items" && !isCreator) return [];
    if (section.kind === "custom") {
      return [section.id === "cross_compare" && sourceNotes.length > 0 ? { ...section, sourceNotes } : section];
    }
    if (section.sentences.length === 0) return [];
    const wealth = section.id === WEALTH_SECTION_ID;
    const runs = sentenceGroupRuns(wealth ? typeJudgmentSentencesOf(section.sentences, "B") : section.sentences, {
      personalityFeatureCount: 0,
    });
    const subtypeRuns = wealth ? subtypeRunsOf(section.sentences, "subtype_wealth", runEdgesOf(runs)) : [];
    const sharedRuns = sharedRunsOf(section.id, section.sentences);
    return [
      {
        id: section.id,
        title: section.title,
        kind: "sentences",
        sentences: section.sentences.map((s) => s.text),
        ...(runs.length > 0 ? { groupRuns: runs } : {}),
        ...(subtypeRuns.length > 0 ? { subtypeRuns } : {}),
        ...(sharedRuns.length > 0 ? { sharedRuns } : {}),
      },
    ];
  });

  const sections = [...personality, ...rest];
  // 광고 갈래가 구매·판매 판정보다 먼저다. 영어 판매 닫힘 판에서 페이지가 자리를 빼라고 넘겨도 광고 카드는 그 자리에 둔다(UXDR-0030).
  // 광고 카드와 시기 특징 뒤 진입이 같은 상품을 두 번 권하지 않게 진입은 끈다.
  const rewardCard = input.monetization !== undefined && input.monetization.kind !== "unchanged";
  const paidSlotContent = rewardCard ? "reward_card" : paidSlotContentOf(input);

  return {
    fortuneSummary: {
      title: messages.fortuneSummaryTitle,
      lines: pickFortuneSummary(reading.yearFortune).lines,
      birthTimeNotice: reading.birthTimeKnown ? null : messages.birthTimeNotice,
    },
    paidSlotShown: rewardCard || input.paidSlotShown,
    title: resultTitle(input.nickname, reading.locale, input.titleFallback),
    typeBlock: { ...reading.typeBlock, href: typePagePath(reading.locale, input.typeSlug) },
    paidSlotContent,
    sectionGroups: buildSectionGroups(sections, input.groupMessages),
    reactions,
    reactionViewVariant: reactions !== null && items.length > 0 ? reading.subtype.code : null,
    timing: { band: reading.timing.band, text: reading.timing.text, itemKey: timingKey, axis: "E2" },
    sections,
    luckDeepEntryShown: !rewardCard && input.luckDeepEntryShown,
    luckDeepEntryHref: rewardCard ? null : input.luckDeepEntryHref,
    luckDeepEntryLabel: rewardCard ? null : input.luckDeepEntryLabel,
  };
}

/** 판정 묶음 구간의 시작·끝 위치. 세부형 구간을 이 위치에서 자른다. */
function runEdgesOf(runs: readonly SentenceGroupRun[]): number[] {
  return runs.flatMap((run) => [run.start, run.end]);
}

/** 읽기 결과에서 id 가 맞는 문장 구획의 문장. 없거나 직접 그리는 구획이면 빈 목록이다. */
function sectionSentencesOf(reading: ResultReading, id: string): readonly ReadingSentence[] {
  const section = reading.sections.find((s) => s.id === id);
  return section?.kind === "sentences" ? section.sentences : [];
}

/** 유료 안내 자리 내용. 산 결과가 먼저고 그다음이 판매 열림이며 마지막이 판매 안내 문장을 두는지다. */
function paidSlotContentOf(input: {
  purchased: boolean;
  saleOpen: boolean;
  salesOffSlot: "notice" | "omit";
}): PaidSlotContent {
  if (input.purchased) return "report_area";
  if (input.saleOpen) return "guide_card";
  return input.salesOffSlot === "notice" ? "sales_off" : null;
}

/**
 * 결과 페이지가 아는 사실에서 유료 안내 자리 입력 셋(`purchased`·`saleOpen`·`salesOffSlot`)을 정한다. 위에서부터 처음 걸리는 갈래다.
 * (1) 결제 확인된 구매(pre_open·opened)는 산 결과다.
 * (2) 한국어·영어 밖 언어와 판매 스위치가 꺼진 영어 화면(`locale_closed`)은 자리를 뺀다.
 * (3) 결제 미확인처럼 `unchanged` 가 아닌 나머지 리포트 뷰와 무료 기간 기록 구매가 열린 결과는 리포트 자리를 그리는 산 결과다.
 * (4) 판매 제안이 `sell` 이면 판매가 열린 것이다. (5) 그 밖(EU·영국 등)은 자리를 두고 판매 안내 문장을 보인다.
 */
export function paidSlotInputOf(input: {
  reportView: ReportView;
  legacyBodyOpen: boolean;
  locale: string;
  reportLocale: AppLocale;
  offer: SaleOffer;
}): { purchased: boolean; saleOpen: boolean; salesOffSlot: "notice" | "omit" } {
  // 결제 확인되고 환불되지 않은 구매(pre_open·opened)만 닫힌 언어 판에서도 자리를 지킨다(ADR-0016 3절, UXDR-0020).
  // 결제 미확인·결제 확인 전 행(무료 기간 기록 갈래로 읽히는 것 포함)은 닫힌 언어 판에서 사지 않은 결과처럼 자리를 뺀다
  // (TASK-5 전 판 page.tsx 의 omitPaidOffer 와 같다, AC-result-expectation-gap-006).
  const confirmed = input.reportView.kind === "pre_open" || input.reportView.kind === "opened";
  if (confirmed) {
    return { purchased: true, saleOpen: false, salesOffSlot: "notice" };
  }
  if (input.locale !== input.reportLocale || isLocaleClosedOffer(input.offer)) {
    return { purchased: false, saleOpen: false, salesOffSlot: "omit" };
  }
  if (input.reportView.kind !== "unchanged" || input.legacyBodyOpen) {
    return { purchased: true, saleOpen: false, salesOffSlot: "notice" };
  }
  return { purchased: false, saleOpen: input.offer.kind === "sell", salesOffSlot: "notice" };
}

const RESULT_HEADER: Readonly<Record<string, (typeof resultDictionary)["ko"]["resultHeader"]>> = {
  ko: resultDictionary.ko.resultHeader,
  en: resultDictionary.en.resultHeader,
};

/**
 * 닉네임이 있으면 로캘 문구의 `{nickname}` 자리에 넣고 없으면(null·빈 문자열) `fallback` 을 그대로 쓴다.
 * 제목 문구가 없는 언어는 닉네임이 있어도 `fallback`(그 언어의 결과 제목)을 쓴다.
 */
export function resultTitle(nickname: string | null, locale: SupportedLocale, fallback: string): string {
  const header = localeScreens(locale)?.resultHeader ?? (Object.hasOwn(RESULT_HEADER, locale) ? RESULT_HEADER[locale] : undefined);
  if (nickname === null || nickname === "" || header === undefined) return fallback;
  return header.titleWithName.replace("{nickname}", () => nickname);
}

/** 유형 해설 페이지의 공개 주소다. 한국어는 접두어가 없고 그 밖의 언어는 `/en` 처럼 언어 접두어가 붙는다. */
export function typePagePath(locale: SupportedLocale, typeSlug: string): string {
  return publicPath(locale, `/type/${typeSlug}`);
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

/**
 * `afterId` 구획 바로 뒤에 구획을 끼운 사본을 낸다. `afterId` 가 없으면 끝에 붙인다.
 * 구획 수가 달라지면 처음 펼침 여부도 달라져서 묶음을 다시 만든다.
 */
export function insertSectionAfter(
  model: ResultBodyModel,
  afterId: string,
  section: FoldedSectionModel,
  groupMessages: ResultSectionGroupMessages,
): ResultBodyModel {
  const index = model.sections.findIndex((s) => s.id === afterId);
  const at = index === -1 ? model.sections.length : index + 1;
  const sections = [...model.sections.slice(0, at), section, ...model.sections.slice(at)];
  return { ...model, sections, sectionGroups: buildSectionGroups(sections, groupMessages) };
}
