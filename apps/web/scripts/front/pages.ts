/** 저장본을 떠 볼 주소 목록이다. 공개 쪽 등록표에서 만든다. */
import routes from "../../front/routes.json";
import { routeMatches } from "../../front/routes.ts";
import { listPublicPages, type PublicPageKind } from "../../server/seo/public-pages.ts";

/**
 * 쪽 종류마다 떠 볼지 정한다. 새 종류를 더하면 여기에 답을 적어야 타입 검사가 통과한다.
 * `never` 는 이레 동안 같아 보여도 싣지 않는다. 종과 소원줄은 스위치로 급히 끌 수 있고 궁합은 나이 제한을 급히 바꿀 수 있다.
 */
export const SNAPSHOT_KINDS: Readonly<Record<PublicPageKind, "try" | "never">> = {
  home: "try",
  system: "try",
  compare: "try",
  type: "try",
  legal: "try",
  guide_index: "try",
  guide: "try",
  type_index: "try",
  omikuji: "try",
  newyear: "try",
  newyear_tojeong: "try",
  newyear_family: "try",
  newyear_ddi_index: "try",
  newyear_card: "try",
  newyear_greetings: "try",
  newyear_ddi: "try",
  date_tool: "try",
  sonnal: "try",
  bell: "never",
  age: "try",
  year_info: "try",
  samjae: "try",
  age_year: "try",
  calendar: "try",
  sinsal_index: "try",
  sinsal: "try",
  korean_name: "try",
  korean_name_how: "try",
  what_to_call: "try",
  method: "try",
  lunar: "try",
  zodiac: "try",
  careful_year: "try",
  zodiac_match_index: "try",
  zodiac_match: "try",
  pair_match: "never",
  name_match: "never",
  hwangap: "try",
  daeboreum: "try",
  seollal: "try",
  // 스위치도 손님마다 다른 값도 없다. 「언제 노나」 의 첫 줄은 한국 날짜로만 바뀌어 날마다 따로 뜨면 맞는다. 지금은 붙인 길에 없다.
  yut: "try",
  jesa_sang: "try",
  jesa: "try",
  jesa_jibang: "try",
  jesa_49jae: "try",
  jeolgi: "try",
  ipchun: "try",
  ganji: "try",
};

/** 사이트맵에 없지만 손님이 바로 오는 주소다. `/ko` 는 한국어 브라우저가 `/` 에서 옮겨 가는 곳이다. */
export const EXTRA_PATHS: readonly string[] = ["/ko", "/birth"];

/** Route 를 붙일 목록에 든 주소인지 본다. 붙이지 않는 주소의 저장본은 아무도 받지 못한다. */
export function isRouted(path: string): boolean {
  return routes.steps.some((step) => step.patterns.some((pattern) => routeMatches(pattern, path)));
}

/** `all` 이면 붙이지 않는 주소까지 낸다. 어느 길을 더할지 살펴볼 때 쓴다. */
export function snapshotPaths(env: Readonly<Record<string, string | undefined>>, all = false): string[] {
  const paths = listPublicPages(env)
    .filter((page) => SNAPSHOT_KINDS[page.kind] === "try")
    .flatMap((page) => [...page.paths.values()]);
  return [...new Set([...paths, ...EXTRA_PATHS])].filter((path) => all || isRouted(path)).sort();
}
