/**
 * 유형 단위 문장이 성격·재물 절과 반응 항목에 얼마나 닿는지, 결과가 세 갈래 가운데 어디에 드는지 세는 셈.
 * `calibrate-subtypes.ts` 가 부른다.
 *
 * 604명의 `ko` 결과 읽기(세부형 문장으로 바꾸기 전)에서 센다. 「유형 단위 문장」 은 `isTypeSentenceSource` 가 참인 문장이다.
 * 패키지와 서버 모듈은 모듈 해석 hook 이 걸린 뒤에 동적으로 가져온다(`alias-hook.mjs`).
 */

import type { ResultReading } from "../../server/result-view/result-reading-source.ts";
import type { SubtypeResultKind } from "../../server/result-view/subtype-reading.ts";

export interface Reach {
  personality: { withTypeSentence: number };
  wealth: { withTypeSentence: number };
  /** 지금 규칙이 고른 반응 항목에 유형 단위 문장이 하나도 없는 표본. */
  reactionWithoutTypeSentence: { count: number; firstIds: string[] };
  /** 그 가운데 특징 문장 뒤쪽에 유형 단위 문장이 있고 나눌 수 있는 대유형인 표본(마지막 자리가 바뀔 결과). */
  swapped: { count: number };
  /** 갈래별 표본 수. */
  kinds: Record<SubtypeResultKind, number>;
  /** `axis-only` 갈래가 나오는 대유형의 수와 목록(`TYPE_KEYS` 순서). */
  axisOnlyTypes: { count: number; types: string[] };
  /** 나눌 수 있는 대유형인데 성격 제목줄·설명(`personality.others`)에 유형 단위 문장이 없는 표본. */
  dividedWithoutOthersTypeSentence: { count: number; firstIds: string[] };
  /** 나눌 수 없는 대유형 쌍 가운데 성격이나 재물 공용 목록이 같은 쌍 `[유형 키, 유형 키, 절]`. */
  undividedSharedOverlap: [string, string, string][];
}

/**
 * 읽기 목록에서 `reach` 를 센다. 목록 순서가 `firstIds` 순서다.
 * `undividedTypes` 는 이번 셈이 나눌 수 없다고 낸 대유형이다(코드의 표가 아니라 셈 결과로 가른다).
 */
export async function countReach(
  readings: readonly { id: string; typeKey: string; reading: ResultReading }[],
  undividedTypes: readonly string[],
): Promise<Reach> {
  const axes = await import("@crossfate/axes");
  const sentences = await import("../../../../packages/narrate/src/subtypes/subtype-sentences.ts");
  const webSubtypes = await import("../../server/result-view/subtypes.ts");
  const subtypeReading = await import("../../server/result-view/subtype-reading.ts");
  const reactionItems = await import("../../server/result-view/reaction-items.ts");
  const isType = (source: ResultReading["personality"]["features"][number]["source"]): boolean =>
    webSubtypes.isTypeSentenceSource(source, "personality");

  let personality = 0;
  let wealth = 0;
  let swapped = 0;
  const withoutReaction: string[] = [];
  const withoutOthers: string[] = [];
  const kinds: Reach["kinds"] = { "subtype-trait": 0, "axis-only": 0, undivided: 0 };
  const axisOnly = new Set<string>();

  for (const { id, typeKey, reading } of readings) {
    const { features, others } = reading.personality;
    const divided = !undividedTypes.includes(typeKey);
    if ([...features, ...others].some((s) => isType(s.source))) personality += 1;

    const wealthSection = reading.sections.find((section) => section.id === webSubtypes.WEALTH_SECTION_ID);
    if (
      wealthSection?.kind === "sentences" &&
      wealthSection.sentences.some((s) => webSubtypes.isTypeSentenceSource(s.source, "wealth"))
    ) {
      wealth += 1;
    }

    const items = reactionItems.pickReactionItems(features);
    if (!items.some((item) => isType(item.source))) {
      withoutReaction.push(id);
      // 반응 항목이 없는 결과(특징 문장 3개 미만)는 바뀔 마지막 자리가 없다.
      if (divided && items.length > 0 && features.slice(items.length).some((s) => isType(s.source))) swapped += 1;
    }

    const kind = subtypeReading.subtypeKindOfFeatures(divided, features);
    kinds[kind] += 1;
    if (kind === "axis-only") axisOnly.add(typeKey);

    if (divided && !others.some((s) => isType(s.source))) withoutOthers.push(id);
  }

  const undividedSharedOverlap: [string, string, string][] = [];
  const ordered = axes.TYPE_KEYS.filter((typeKey) => undividedTypes.includes(typeKey));
  for (let i = 0; i < ordered.length; i++) {
    for (let j = i + 1; j < ordered.length; j++) {
      for (const section of ["personality", "wealth"] as const) {
        const a = sentences.sharedTypeSentences(ordered[i]!, section, "ko").join("\n");
        const b = sentences.sharedTypeSentences(ordered[j]!, section, "ko").join("\n");
        if (a === b) undividedSharedOverlap.push([ordered[i]!, ordered[j]!, section]);
      }
    }
  }

  const axisOnlyTypes = axes.TYPE_KEYS.filter((typeKey) => axisOnly.has(typeKey));
  return {
    personality: { withTypeSentence: personality },
    wealth: { withTypeSentence: wealth },
    reactionWithoutTypeSentence: { count: withoutReaction.length, firstIds: withoutReaction.slice(0, 5) },
    swapped: { count: swapped },
    kinds,
    axisOnlyTypes: { count: axisOnlyTypes.length, types: axisOnlyTypes },
    dividedWithoutOthersTypeSentence: { count: withoutOthers.length, firstIds: withoutOthers.slice(0, 5) },
    undividedSharedOverlap,
  };
}
