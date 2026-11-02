/**
 * 결과 읽기 픽스처(`READINGS`)를 만들고 `getResultReadingSource` 모듈 대체가 그것을 내게 하는 보관 모듈이다.
 *
 * 결과 id 는 `r-reg-<입력 id>` 다. 그 입력의 `buildResultReading(input, locale, SELECTION_REFERENCE_TIME)` 이 읽기가 되고
 * 모르는 id 에는 null 을 낸다. `buildResultReading` 은 대체하지 않는다.
 *
 * `vi.mock` 은 호이스팅 때문에 factory 가 시험 파일 변수를 못 본다. 시험 파일은 머리에 아래 줄을 복사한다.
 * 상대 경로는 integration_test/acceptance/result-expectation-gap/ 바로 아래 시험 파일 기준이다.
 *
 *   vi.mock("@/server/result-view/result-reading-source", async () => (await import("./support/reading-fixture")).readingSourceModule);
 *
 * 한 번도 갈아 끼우지 않았으면 `createReadingSource({})` 를 한 번 만들어 쓴다.
 *
 * 기본 입력 목록과 기본 만들기 함수는 호출 시점에 동적 import 로 얻는다. 구현이 `server-only` 를 끌어와도
 * 이 모듈만 불러서는 깨지지 않게 하려는 것이다. 이를 실제로 쓰는 시험 파일은 머리에서 server-only 를 대체한다.
 * apps/web 의 타입은 `import type` 으로만 가져온다.
 */

import type { Locale as AppLocale } from "@crossfate/narrate";

import type { ReactionItem } from "@/server/result-view/reaction-items";
import type { ResultReading, ResultReadingSource } from "@/server/result-view/result-reading-source";
import type { BirthFixtureInput } from "@/server/results/selection-snapshot";

export type FixtureInput = { id: string; input: BirthFixtureInput };

export type BuildReading = (input: BirthFixtureInput, locale: AppLocale, referenceTime: Date) => Promise<ResultReading>;

const READING_ID_PREFIX = "r-reg-";

export function readingIdOf(inputId: string): string {
  return `${READING_ID_PREFIX}${inputId}`;
}

export type ReadingPatch = Partial<ResultReading> | ((base: ResultReading, locale: AppLocale) => Partial<ResultReading>);

const variants = new Map<string, { baseId: string; patch: ReadingPatch }>();

/** `withReading` 이 만든 변형 id 를 모두 지운다. TC 가 `finally` 에서 부른다. */
export function resetReadingVariants(): void {
  variants.clear();
}

/**
 * base 결과 읽기에서 patch 한 칸만 바꾼 변형 id 를 돌려준다. 변형 읽기의 `resultId` 는 변형 id 다.
 * patch 는 부분 읽기이거나 base 읽기와 로캘을 받아 부분 읽기를 내는 함수다.
 */
export function withReading(baseId: string, patch: ReadingPatch): string {
  const variantId = `${baseId}-v${variants.size + 1}`;
  variants.set(variantId, { baseId, patch });
  return variantId;
}

/** `r-reg-` 로 시작하는 id 의 입력이 목록에 있으면 읽기를, 아니면 null 을 내는 원천이다. 변형 id 는 base 읽기에 patch 를 얹어 낸다. */
export function createReadingSource({
  inputs,
  build,
}: { inputs?: readonly FixtureInput[]; build?: BuildReading } = {}): ResultReadingSource {
  const source: ResultReadingSource = {
    reading: async (resultId, locale) => {
      const variant = variants.get(resultId);
      if (variant !== undefined) {
        const base = await source.reading(variant.baseId, locale);
        if (base === null) return null;
        const patch = typeof variant.patch === "function" ? variant.patch(base, locale) : variant.patch;
        return { ...base, ...patch, resultId };
      }
      if (!resultId.startsWith(READING_ID_PREFIX)) return null;
      const snapshot = await import("@/server/results/selection-snapshot");
      const list = inputs ?? snapshot.SELECTION_FIXTURE_INPUTS;
      const found = list.find((entry) => readingIdOf(entry.id) === resultId);
      if (found === undefined) return null;
      const builder = build ?? (await import("@/server/result-view/result-reading")).buildResultReading;
      return builder(found.input, locale, snapshot.SELECTION_REFERENCE_TIME);
    },
  };
  return source;
}

let current: ResultReadingSource | null = null;

/** 이후 `getResultReadingSource()` 가 낼 원천을 바꾼다. */
export function useReadingSource(source: ResultReadingSource): void {
  current = source;
}

/** `vi.mock` 의 factory 가 돌려줄 모듈 값이다. */
export const readingSourceModule = {
  getResultReadingSource: (): ResultReadingSource => {
    current ??= createReadingSource({});
    return current;
  },
};

export type ReadingEntry = { inputId: string; id: string; readings: Record<string, ResultReading> };

let cached: Promise<ReadingEntry[]> | null = null;

/** 입력마다 로캘별 읽기를 만든다. 한 번 만들면 캐시한다. 스텁 동안은 빈 목록이다. */
export function loadReadings(locales: readonly AppLocale[] = ["ko", "en"]): Promise<ReadingEntry[]> {
  cached ??= (async () => {
    const snapshot = await import("@/server/results/selection-snapshot");
    const { buildResultReading } = await import("@/server/result-view/result-reading");
    return Promise.all(
      snapshot.SELECTION_FIXTURE_INPUTS.map(async ({ id, input }) => {
        const pairs = await Promise.all(
          locales.map(async (locale) => [locale, await buildResultReading(input, locale, snapshot.SELECTION_REFERENCE_TIME)] as const),
        );
        return { inputId: id, id: readingIdOf(id), readings: Object.fromEntries(pairs) };
      }),
    );
  })();
  return cached;
}

export type Representatives = { R_MAIN: string | null; R_SECOND: string | null; k1: string | null; k2: string | null };

/**
 * `ko` 읽기 목록에서 대표 결과를 고른다. R_MAIN 은 반응 항목이 4개인 첫 결과이고 없으면 3개인 첫 결과다.
 * R_SECOND 는 그다음 결과다. k1·k2 는 R_MAIN 반응 항목의 첫째·둘째 itemKey 다. 해당이 없으면 null 이다.
 */
export function pickRepresentatives(
  entries: readonly { id: string; reading: ResultReading }[],
  pick: (features: ResultReading["personality"]["features"]) => readonly ReactionItem[],
): Representatives {
  const counted = entries.map((entry) => ({ id: entry.id, items: pick(entry.reading.personality.features) }));
  const mainIndex = [4, 3].map((count) => counted.findIndex((entry) => entry.items.length === count)).find((index) => index >= 0) ?? -1;
  const main = counted[mainIndex];
  return {
    R_MAIN: main?.id ?? null,
    R_SECOND: mainIndex < 0 ? null : (counted[mainIndex + 1]?.id ?? null),
    k1: main?.items[0]?.itemKey ?? null,
    k2: main?.items[1]?.itemKey ?? null,
  };
}
