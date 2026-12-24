/**
 * 뽑기 화면에 보이는 한국어 문자열을 키로 찾는 시험 도우미다 (ADR-0075).
 *
 * 키는 `<출처>:<점 경로>` 꼴이다.
 * - `ui:share.match.note` 는 `i18n/ko/ui.json`
 * - `home-omikuji-entry:homeOmikujiEntry.lead` 는 `i18n/ko/home-omikuji-entry.json`
 * - `copy:OMIKUJI_DRAW_COPY_KO.lead` 는 `components/omikuji/copy.ts` 가 내보낸 이름
 * 값이 함수면 대표 인자로 부른 결과를 낸다. 문자열이 아니거나 없는 키면 `undefined` 다.
 */

import * as copy from "../components/omikuji/copy";
import homeOmikujiEntry from "../i18n/ko/home-omikuji-entry.json";
import ui from "../i18n/ko/ui.json";

const SOURCES: ReadonlyMap<string, unknown> = new Map<string, unknown>([
  ["ui", ui],
  ["home-omikuji-entry", homeOmikujiEntry],
  ["copy", copy],
]);

/** 함수 값마다 넘길 대표 인자다. 여기 없는 함수는 숫자 1 하나를 받는다. */
const SAMPLE_ARGS: ReadonlyMap<string, readonly unknown[]> = new Map<string, readonly unknown[]>([
  ["OMIKUJI_SHARED_COPY_KO.pageTitle", ["대길"]],
  ["OMIKUJI_SHARED_COPY_KO.description", ["대길"]],
  ["OMIKUJI_SHARED_COPY_KO.slipDescription", ["대길"]],
  ["formatPastRoundLine", ["2026-12-21", 1]],
  ["formatPastSlipLine", ["2026-12-19"]],
]);

export function resolveOmikujiKoString(key: string): string | undefined {
  const separator = key.indexOf(":");
  if (separator < 0) return undefined;
  const path = key.slice(separator + 1);

  let value = SOURCES.get(key.slice(0, separator));
  for (const part of path.split(".")) {
    if (typeof value !== "object" || value === null || !Object.hasOwn(value, part)) return undefined;
    value = (value as Record<string, unknown>)[part];
  }
  if (typeof value === "function") value = value(...(SAMPLE_ARGS.get(path) ?? [1]));
  return typeof value === "string" ? value : undefined;
}
