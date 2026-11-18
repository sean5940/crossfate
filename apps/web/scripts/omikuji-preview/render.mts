/**
 * 공유 미리보기 PNG 를 미리 그리는 개발 스크립트다 (ADR-0041 2.4·6절). TASK-1 이 채운다.
 *
 * 지금은 `previewSpecs` 가 빈 배열을 내고 `previewInputHash` 만 실제 값이다. 이 파일은 `satori`·`@resvg/resvg-js` 를
 * 값으로 import 하지 않는다(두 의존은 TASK-1 이 `package.json` 에 더한다).
 */

import { createHash } from "node:crypto";

import type { OmikujiVerse } from "@/content/omikuji/verses.ko";
import type { OmikujiGrade } from "@/server/omikuji/grades";

export interface PreviewSpec {
  file: string;
  gradeName: string | null;
  sijo: readonly [string, string, string] | null;
  inkFile: string | null;
  footer: "교차운세 crossfate.app";
  version: string;
}

export function previewSpecs(pool?: Readonly<Record<OmikujiGrade, readonly OmikujiVerse[]>>): PreviewSpec[] {
  void pool;
  return [];
}

/** `JSON.stringify(spec)` 의 sha256 hex */
export function previewInputHash(spec: PreviewSpec): string {
  return createHash("sha256").update(JSON.stringify(spec)).digest("hex");
}
