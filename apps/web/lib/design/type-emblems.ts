/**
 * 유형 상징 그림(emblem) 자리 (ADR-0029 6절). 함수는 이후 task 가 채우는 기본값 스텁이다.
 */
import type { TypeKey } from "@crossfate/axes";

/** 스텁이다. 공개 경로를 내는 일은 이후 task 가 채운다. */
export function typeEmblemPath(typeKey: TypeKey): string {
  void typeKey;
  return "";
}

/** 스텁이다. SVG 의 칠 색을 읽는 일은 이후 task 가 채운다. */
export function svgPaintColors(svg: string): readonly string[] {
  void svg;
  return [];
}

/**
 * 유형 키를 SVG sha256 으로 옮기는 목록 파일의 위치다. 공개 폴더 밖에 두고 파일은 이후 task 가 만든다.
 */
export const TYPE_EMBLEM_MANIFEST_PATH = "apps/web/lib/design/type-emblems.sha256.json";
