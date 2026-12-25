// 같은 물음에 답하던 해설 글을 합친 자리다. next.config 가 읽는 모듈이라 상대 import 만 쓴다.
import { DEFAULT_LOCALE, type SupportedLocale } from "../../i18n/config";
import { publicPath } from "../../i18n/public-path";

/**
 * 없어진 글(`slug`)과 그 내용을 이어받은 페이지(`kind`·`target`)다. 옛 주소가 검색에 남아 있어 이동 규칙을 지우지 않는다.
 * `index` 는 해설 글 목록에서 그 글이 있던 자리다. 앞엣것부터 끼워 넣는다.
 */
export const MERGED_GUIDES = [
  { slug: "what-is-saju", kind: "system", target: "saju", index: 1 },
  { slug: "saju-vs-astrology", kind: "compare", target: "saju-vs-western", index: 2 },
] as const;

export type MergedGuide = (typeof MERGED_GUIDES)[number];

export function mergedGuidePath(locale: SupportedLocale, { kind, target }: MergedGuide): string {
  return publicPath(locale, `/${kind}/${target}`);
}

/**
 * 켜진 언어마다 옛 글 주소를 같은 언어의 남은 페이지로 한 번에 옮긴다.
 * 한국어는 접두어를 붙인 주소(`/ko/guides/…`)로도 열리던 글이라 두 주소를 모두 받는다.
 */
export function mergedGuideRedirects(
  enabled: readonly SupportedLocale[],
): readonly { source: string; destination: string; permanent: true }[] {
  return enabled.flatMap((locale) =>
    MERGED_GUIDES.flatMap((merged) => {
      const from = `/guides/${merged.slug}`;
      const sources = locale === DEFAULT_LOCALE ? [from, `/${locale}${from}`] : [publicPath(locale, from)];
      return sources.map((source) => ({ source, destination: mergedGuidePath(locale, merged), permanent: true as const }));
    }),
  );
}
