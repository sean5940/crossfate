/**
 * TC-007(언어 문맥별 반응 키) 도움이다. 표본 결과 넣기·언어 문맥 정의·기록하는 결과 읽기 원천·켜진 언어 목록을 바꾸는 모듈 대체 값·
 * 결과별 키 표를 둔다.
 *
 * - 시험 파일은 머리의 `vi.mock` 줄(`server-only`·`@/lib/db`·구매 저장소·`next/headers`·`next/navigation`·`next/cache`)과
 *   아래 줄을 먼저 걸어야 한다.
 *
 *   vi.mock("@/i18n/config", async (o) => (await import("./support/tc007-reaction")).configModuleWithHolder(await o<typeof import("@/i18n/config")>()));
 *
 * - apps/web 모듈은 함수 안에서 동적 import 한다. 이 모듈 안에서는 단언하지 않는다.
 */

import type { BirthInput } from "@crossfate/engines";

import { R0 } from "./heads";

/**
 * 반응 요청의 언어 문맥이다. `locale` 은 화면 읽기에 넘기는 값이고 나머지 둘은 요청 헤더·쿠키다.
 * 시험이 켜 둔 언어는 `ko`·`en` 이라 `ja` 부터는 모두 켜지지 않은 언어 코드다. 화면이 있는 여섯 언어를 모두 읽어
 * 어느 언어를 열어도 화면 항목 키가 같은지 본다.
 * `zz` 는 화면이 없는 코드다. 그 주소는 404 라 화면 읽기가 없고(`locale: null`) 요청 헤더·쿠키에만 싣는다.
 */
export const CONTEXTS = [
  { name: "ko", locale: "ko", acceptLanguage: "ko-KR,ko;q=0.9", cookieLocale: "ko" },
  { name: "en", locale: "en", acceptLanguage: "en-US,en;q=0.9", cookieLocale: "en" },
  { name: "ja", locale: "ja", acceptLanguage: "ja-JP,ja;q=0.9", cookieLocale: "ja" },
  { name: "zh-hant", locale: "zh-hant", acceptLanguage: "zh-TW,zh;q=0.9", cookieLocale: "zh-hant" },
  { name: "th", locale: "th", acceptLanguage: "th-TH,th;q=0.9", cookieLocale: "th" },
  { name: "vi", locale: "vi", acceptLanguage: "vi-VN,vi;q=0.9", cookieLocale: "vi" },
  { name: "zz", locale: null, acceptLanguage: "zz", cookieLocale: "zz" },
] as const;
export type ReactionContext = (typeof CONTEXTS)[number];
export type ContextName = ReactionContext["name"];

/** `enabledLocales()` 를 바꿔 되풀이하는 세 목록이다(테스트 계획 TC-007 머리 단언). */
export const ENABLED_LOCALE_SETS: readonly (readonly string[])[] = [["ko"], ["ko", "en"], ["ko", "en", "xx"]];

const holder: { locales: readonly string[] } = { locales: ["ko", "en"] };

/** 켜진 언어 목록을 바꾼다. 시험 끝에서 기본(`ko`·`en`)으로 되돌린다. */
export function setEnabledLocales(locales: readonly string[]): void {
  holder.locales = [...locales];
}

/** `@/i18n/config` 의 켜진 언어 판정 셋을 홀더 값으로 바꾼 모듈 값이다. 환경 값은 건드리지 않는다. */
export function configModuleWithHolder<T extends object>(original: T): T {
  return {
    ...original,
    enabledLocales: () => [...holder.locales],
    isEnabledLocale: (value: string) => holder.locales.includes(value),
    isLocaleEnabled: (value: string) => holder.locales.includes(value),
  } as T;
}

const CREATED_AT = "2026-11-16T15:00:00.000Z";

type SeedDb = ReturnType<typeof import("@/test-support/epic-20261104/fixtures").resetFixtureDb>;

/** 표본 결과 아이디다(`s-<순번>`, 순번은 1부터). */
export const sampleResultId = (index: number): string => `s-${index + 1}`;

/** 표본 입력마다 `readings` 표에 `s-<순번>` 으로 넣는다(`seedFixtureResults` 와 같은 모양의 행). */
export async function seedSampleResults(db: SeedDb, sample: readonly { id: string; input: BirthInput }[]): Promise<void> {
  for (const [index, person] of sample.entries()) {
    await db
      .prepare("insert into readings (id, nickname, input, created_at) values (?, ?, ?, ?)")
      .bind(sampleResultId(index), null, JSON.stringify(person.input), CREATED_AT)
      .run();
  }
}

/** `reading(resultId, locale, now)` 호출의 locale 인자를 모으는 결과 읽기 원천이다. 읽기는 진짜 원천에 맡긴다. */
export function recordingSource<S extends { reading: (...args: never[]) => Promise<unknown> }>(real: S): { source: S; locales: string[] } {
  const locales: string[] = [];
  const reading = (async (...args: unknown[]) => {
    locales.push(String(args[1]));
    return (real.reading as (...inner: unknown[]) => Promise<unknown>)(...args);
  }) as unknown as S["reading"];
  return { source: { ...real, reading }, locales };
}

/** 결과 하나의 문맥별 화면 항목 키와 반응 API 쪽 키 목록이다. */
export interface ResultKeyRow {
  id: string;
  input: BirthInput;
  /** 결과를 만든 브라우저 쿠키(`creatorCookieHeader([id])`). */
  cookie: string;
  /** 문맥마다 `reactionItemsForLocale(canonical, localized)` 의 항목 키(순서 그대로). */
  screen: Record<ContextName, string[]>;
  /** `reactionKeysOfResult(source, id)` 가 낸 목록. null 이거나 던졌으면 null. */
  api: readonly string[] | null;
  /** 위 호출에서 원천의 `reading` 이 받은 locale 인자. */
  apiLocales: string[];
  apiError: string | null;
}

/** 표본 결과마다 문맥별 화면 항목 키와 반응 API 키 목록을 모은다. 시험 D1 에 표본이 들어 있어야 한다. */
export async function collectKeyRows(sample: readonly { id: string; input: BirthInput }[]): Promise<ResultKeyRow[]> {
  const { buildResultReading } = await import("@/server/result-view/result-reading");
  const { REACTION_KEY_LOCALE, reactionItemsForLocale, reactionKeysOfResult } = await import("@/server/result-view/reaction-keys");
  const { creatorCookieHeader } = await import("@/server/result-view/creator-check");
  const { getResultReadingSource } = await import("@/server/result-view/result-reading-source");

  const rows: ResultKeyRow[] = [];
  for (const [index, person] of sample.entries()) {
    const id = sampleResultId(index);
    const canonical = await buildResultReading(person.input, REACTION_KEY_LOCALE, R0());
    const screen = {} as Record<ContextName, string[]>;
    for (const context of CONTEXTS) {
      // 화면이 없는 언어의 요청은 다른 언어 화면에서 고른 키를 싣고 온다.
      const localized = context.locale === null ? canonical : await buildResultReading(person.input, context.locale, R0());
      screen[context.name] = reactionItemsForLocale(canonical, localized).map((item) => item.itemKey);
    }

    const { source, locales } = recordingSource(getResultReadingSource());
    let api: readonly string[] | null = null;
    let apiError: string | null = null;
    try {
      api = await reactionKeysOfResult(source, id);
    } catch (error) {
      apiError = error instanceof Error ? `${error.name}: ${error.message}` : String(error);
    }
    rows.push({ id, input: person.input, cookie: await creatorCookieHeader([id]), screen, api, apiLocales: locales, apiError });
  }
  return rows;
}

/** 문맥의 요청 헤더·언어 쿠키를 담아 `POST /api/result-reactions` 저장 요청을 만든다. */
export function saveRequest(context: ReactionContext, cookie: string, resultId: string, itemKey: string): Request {
  return new Request("http://localhost/api/result-reactions", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "accept-language": context.acceptLanguage,
      cookie: `${cookie}; NEXT_LOCALE=${context.cookieLocale}`,
    },
    body: JSON.stringify({ resultId, itemKey, op: "save", value: "yes" }),
  });
}

/** 시기 항목(`axis_e2` 계열) 키를 뺀다. 화면 항목은 시기 항목을 담지 않는다. */
export const withoutTimingKeys = (keys: readonly string[]): string[] => keys.filter((key) => !key.startsWith("axis_e2:"));

export const sameList = (a: readonly string[], b: readonly string[]): boolean => a.length === b.length && a.every((value, index) => value === b[index]);

/** 어긋난 곳 목록을 개수와 앞 셋으로 줄여 한 메시지에 싣는다(604명 전부가 어긋나도 출력이 짧다). */
export function summarize(title: string, problems: readonly string[]): string {
  return `${title}: 어긋난 곳 ${problems.length}개. 앞 셋: ${problems.slice(0, 3).join(" | ")}`;
}
