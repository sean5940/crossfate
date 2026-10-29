/**
 * seo-geo-aeo 위젯 인수 시험(jsdom)이 한 경로로 가져다 쓰는 모음이다.
 *
 * 이전 에픽의 위젯 공용 모음(open-to-unlock shared.ts)을 다시 내보내고 seo 상수·주소 도우미·글 픽스처를 더한다.
 * seo 쪽은 이름을 하나씩 적어 내서 이전 에픽 이름과 겹쳐도 seo 쪽이 이긴다.
 * apps/web 의 타입은 `import type` 으로만 가져온다.
 */

export * from "../../open-to-unlock/support/shared";
export { COMPARE_PATHS, EN_HEADING_KEYS, LEGAL_PATHS, OFF_LOCALES, OTHER_ORIGIN, PROD_ORIGIN, SYSTEM_PATHS, TYPE_NAMES, TYPE_SLUGS } from "../../../../integration_test/acceptance/seo-geo-aeo/support/constants";
export { expectedPublicUrls, pp } from "../../../../integration_test/acceptance/seo-geo-aeo/support/public-urls";
export { GUIDE_FIXTURES, G_EN_ONLY, G_KO_ONLY, G_PAIR } from "../../../../integration_test/acceptance/seo-geo-aeo/fixtures/guides";
