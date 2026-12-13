/**
 * ko-omikuji-2026-11-i2-redo 인수 시험이 함께 쓰는 값이다.
 *
 * 환경은 테스트 계획 1절대로 운영 값과 같게 준다(ADR-0064 2.2). 하네스 배포가 빈 값을 채우는 세 값
 * (`GLOBAL_LAUNCH`·`ENABLED_LOCALES`·`SEO_GEO_AEO_INDEXING`)과 운영 주소다.
 * 소유 확인 값은 시험 안 고정 값만 쓴다(ADR-0064 7절). 실제 값은 어디에도 넣지 않는다.
 */

import { vi } from "vitest";

export const ORIGIN = "https://crossfate.app";
export const SITEMAP_URL = `${ORIGIN}/sitemap.xml`;

/** 운영 빌드 때 박히는 값과 같은 환경이다. `GLOBAL_LAUNCH` 만으로는 영어가 켜지지 않아 둘을 함께 둔다. */
export const ENV_OPS = {
  NEXT_PUBLIC_SITE_URL: ORIGIN,
  SEO_GEO_AEO_INDEXING: "on",
  ENABLED_LOCALES: "ko,en",
  GLOBAL_LAUNCH: "on",
} as const;

export const GOOGLE_TOKEN = "test-google-token";
export const NAVER_TOKEN = "test-naver-token";

export const VERIFICATION_ENV = {
  GOOGLE_SITE_VERIFICATION: GOOGLE_TOKEN,
  NAVER_SITE_VERIFICATION: NAVER_TOKEN,
} as const;

/** 운영 확인 CLI 가 쓰는 두 user-agent 다(테스트 계획 TC-004). */
export const CHECK_USER_AGENTS = ["curl/8.7.1", "Python-urllib/3.12"] as const;

/** 개인 결과·궁합·초대 경로 첫 조각이다. */
export const PRIVATE_SEGMENTS = ["result", "match", "invite"] as const;

/**
 * 첫 화면이 링크하는 등록표 밖 경로 가운데 이 증분에서 `NOINDEX_ROBOTS` 를 달 경로다.
 * 출처는 TASK-0a 확인 1 표(`impl/TASK-0a.md`)다. 이미 noindex 인 경로는 ADR-0064 2.1 이 고치지 않아 여기에 없다.
 */
export const NOINDEX_TARGET_PATHS = ["/birth"] as const;

/**
 * 운영 환경 값을 넣는다. 소유 확인 두 값은 기본으로 비워 CI 환경 값이 새어 들지 않게 한다.
 * `extra` 로 넘긴 값이 마지막에 덮는다. 끝에서 `vi.unstubAllEnvs()` 로 되돌린다.
 */
export function stubOpsEnv(extra: Readonly<Record<string, string | undefined>> = {}): void {
  const values: Record<string, string | undefined> = {
    ...ENV_OPS,
    GOOGLE_SITE_VERIFICATION: undefined,
    NAVER_SITE_VERIFICATION: undefined,
    ...extra,
  };
  for (const [key, value] of Object.entries(values)) {
    vi.stubEnv(key, value as string);
  }
}
