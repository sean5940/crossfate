/**
 * 공유 미리보기 PNG 를 미리 그리는 개발 스크립트다 (ADR-0041 2.4·6절).
 *
 * `previewSpecs` 는 문구 풀의 모든 글(retired 포함)과 재 상태 한 장의 그림 입력을 낸다. `previewInputHash` 는 그 입력의
 * sha256 이고 `manifest.json` 에 파일 이름별로 적힌다. 문구를 고치면 해시가 바뀌어 일치 시험이 다시 그리라고 막는다.
 */

import { createHash } from "node:crypto";

import { OMIKUJI_SHARED_COPY_KO } from "../../components/omikuji/copy.ts";
import { OMIKUJI_VERSES_KO } from "../../content/omikuji/verses.ko.ts";
import type { OmikujiVerse } from "../../content/omikuji/verses.ko.ts";
import { OMIKUJI_GRADE_NAMES_KO, OMIKUJI_GRADES } from "../../server/omikuji/grades.ts";
import type { OmikujiGrade } from "../../server/omikuji/grades.ts";
import { OMIKUJI_PREVIEW_VERSION } from "../../server/omikuji/paths.ts";

export interface PreviewSpec {
  file: string;
  gradeName: string | null;
  sijo: readonly [string, string, string] | null;
  inkFile: string | null;
  footer: "교차운세 crossfate.app";
  version: string;
}

/**
 * 글마다 `<grade>-<no>.png` 한 장과 재 상태 `burned.png` 한 장이다. `inkFile` 은 그 단계 수묵화 원본 파일 이름이다.
 * 재 상태는 단계·시조·수묵화가 없어 세 칸이 null 이다.
 */
export function previewSpecs(pool: Readonly<Record<OmikujiGrade, readonly OmikujiVerse[]>> = OMIKUJI_VERSES_KO): PreviewSpec[] {
  const footer = OMIKUJI_SHARED_COPY_KO.previewFooter;
  const specs: PreviewSpec[] = OMIKUJI_GRADES.flatMap((grade) =>
    pool[grade].map((verse) => ({
      file: `${grade}-${verse.no}.png`,
      gradeName: OMIKUJI_GRADE_NAMES_KO[grade],
      sijo: [verse.chojang, verse.jungjang, verse.jongjang] as const,
      inkFile: `${grade}.png`,
      footer,
      version: OMIKUJI_PREVIEW_VERSION,
    })),
  );
  specs.push({ file: "burned.png", gradeName: null, sijo: null, inkFile: null, footer, version: OMIKUJI_PREVIEW_VERSION });
  return specs;
}

/** `JSON.stringify(spec)` 의 sha256 hex */
export function previewInputHash(spec: PreviewSpec): string {
  return createHash("sha256").update(JSON.stringify(spec)).digest("hex");
}
