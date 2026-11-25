/**
 * 유형 그림의 기준 상수와 유형 키로 그림 주소를 내는 함수다(Product ADR-0051 6절).
 *
 * 예전 일러스트는 커밋 e7968547 바로 앞 판의 `apps/web/public/types` 에 있다. `type-emblems.ts` 를 대신한다.
 * 함수는 아직 스텁이라 빈 글을 돌려준다. 실제 값은 TASK-1 이 채운다.
 */
import type { TypeKey } from "@crossfate/axes";

import type { TypeArtFormat } from "./type-art-path";

export type { TypeArtFormat };

export const LEGACY_TYPE_ART_REV = "e7968547^";

/** 저장소 루트 기준이다. */
export const TYPE_ART_PUBLIC_DIR = "apps/web/public/types";

/**
 * 반입 스크립트가 쓸 매니페스트다(저장소 루트 기준). 기준 커밋의 스크립트가 쓰던 `type-emblems.sha256.json` 은
 * 이 에픽이 없애는 파일이라 새 이름을 둔다.
 */
export const TYPE_ART_MANIFEST_PATH = "apps/web/lib/design/type-art.manifest.json";

/** 화면 그림 둘레 띠의 폭(px)이다. */
export const TYPE_ART_BAND_PX = 4;

/** 공유 이미지 그림 지름은 지금 코드 값(결과 380, 궁합 220)을 두고 띠만 16 으로 둔다. ADR 6절의 360·300 과 다르다. */
export const OG_TYPE_ART = {
  result: { diameter: 380, band: 16 },
  match: { diameter: 220, band: 16 },
} as const;

/** 그 유형 그림의 파일 이름이다(`stone-bee.webp` 꼴). */
export function typeArtFileName(typeKey: TypeKey, format: TypeArtFormat): string {
  void typeKey;
  void format;
  return "";
}

/** 화면이 쓰는 유일한 그림 주소다. 웹피 파일 이름 뒤에 판 값 쿼리를 붙인다. */
export function typeArtSrc(typeKey: TypeKey): string {
  void typeKey;
  return "";
}
