/**
 * 지금 판의 공유 그림 응답 바이트 sha256 을 기준 파일(`share-image-baseline.json`)과 같은 키로 만든다(TC-002·003).
 * 키는 `personal.<픽스처 id>.<로캘>`·`compat.<짝 id>.<로캘>` 이다. 시험 파일의 `vi.mock` 이 걸려 있어야 한다.
 * 그림을 못 그리면 던지지 않고 `errors` 에 이유를 담는다. 시험이 그 이유를 단언 실패로 낸다.
 * 이 모듈 안에서는 단언하지 않는다.
 */

import { LOCALES } from "./regression-heads";
import { regressionRenderer, withBaselineContext } from "./regression-after";

export interface CurrentShareImageHashes {
  hashes: Record<string, string>;
  errors: string[];
}

/** 기준 파일이 담아야 하는 견본 키 목록이다. 결과 공유 그림(픽스처 F)과 궁합 공유 그림(`SUBTYPE_REGRESSION_PAIRS`) 전부다. */
export async function expectedShareImageKeys(): Promise<{ personal: string[]; compat: string[] }> {
  const { subtypeKindFixtures, SUBTYPE_REGRESSION_PAIRS } = await import("@/test-support/subtype-sample");
  const fixtures = await subtypeKindFixtures();
  return {
    personal: fixtures.flatMap((fixture) => LOCALES.map((locale) => `personal.${fixture.id}.${locale}`)),
    compat: SUBTYPE_REGRESSION_PAIRS.flatMap((pair) => LOCALES.map((locale) => `compat.${pair.id}.${locale}`)),
  };
}

let memo: Promise<CurrentShareImageHashes> | undefined;

/** 파일마다 한 번만 만든다. */
export function currentShareImageHashes(): Promise<CurrentShareImageHashes> {
  memo ??= withBaselineContext(async () => {
    const { subtypeKindFixtures, SUBTYPE_REGRESSION_PAIRS } = await import("@/test-support/subtype-sample");
    const renderer = await regressionRenderer();
    const hashes: Record<string, string> = {};
    const errors: string[] = [];
    const message = (error: unknown): string => (error instanceof Error ? error.message : String(error)).split("\n")[0] ?? "";
    for (const fixture of await subtypeKindFixtures()) {
      for (const locale of LOCALES) {
        const key = `personal.${fixture.id}.${locale}`;
        try {
          hashes[key] = await renderer.personalShareImageSha256(fixture.id, locale);
        } catch (error) {
          errors.push(`${key}: ${message(error)}`);
        }
      }
    }
    for (const pair of SUBTYPE_REGRESSION_PAIRS) {
      for (const locale of LOCALES) {
        const key = `compat.${pair.id}.${locale}`;
        try {
          const { shareImageSha256 } = await renderer.compat(pair, locale);
          if (shareImageSha256 === undefined) errors.push(`${key}: 렌더러가 해시를 내지 않았다`);
          else hashes[key] = shareImageSha256;
        } catch (error) {
          errors.push(`${key}: ${message(error)}`);
        }
      }
    }
    return { hashes, errors };
  });
  return memo;
}
