/** 띠 궁합 화면이 부르는 띠 이름과 검색 글이다. 이름은 신년 화면과 한 곳에서 읽는다. */
import { gapOf, YUKHAP_PAIRS } from "@crossfate/engines/zodiac-match";

import { zodiacMatchUi } from "@/content/zodiac-match";
import type { ZodiacHubText } from "@/content/zodiac-match/types";
import { fmt } from "@/i18n/format";
import type { ZodiacMatchLocale } from "@/i18n/zodiac-match-locales";
import type { SignNames, TieWords } from "@/lib/zodiac-match/words";
import { DDI_SLUGS, type DdiSlug } from "@/server/newyear/constants";
import { newyearDdiName } from "@/server/newyear/ddi-names";

const BRANCHES = DDI_SLUGS.map((_, branch) => branch);

/** 영어 이름은 신년 화면에서 「Rat (Jwi)」 로 적는다. 짝을 부를 때는 괄호가 걸려 뗀다. */
const bareName = (locale: ZodiacMatchLocale, branch: number): string => newyearDdiName(locale, branch).replace(/ \(.*\)$/, "");

export function signNames(locale: ZodiacMatchLocale): SignNames {
  const { sign } = zodiacMatchUi(locale);
  const tile = BRANCHES.map((branch) => bareName(locale, branch));
  return { tile, full: tile.map((name) => fmt(sign, { name })) };
}

/** 이름마다 화면에서 부르는 말이다. 뜻풀이 목록에서 뽑아 쪽마다 같은 말을 쓴다. */
export function tieWordsOf({ words }: ZodiacHubText): TieWords {
  return Object.fromEntries(words.map(({ key, word }) => [key, word])) as TieWords;
}

function yukhapOf(branch: number): number {
  const pair = YUKHAP_PAIRS.find((one) => one.includes(branch));
  return pair?.find((one) => one !== branch) ?? branch;
}

/** 띠 쪽의 제목 글이다. 짝·한편·맞은편 이름을 계산에서 넣어 글과 표가 어긋나지 않는다. */
export function signHeadText(locale: ZodiacMatchLocale, slug: DdiSlug): { title: string; heading: string } {
  const { seo, signHeading } = zodiacMatchUi(locale);
  const { full, tile } = signNames(locale);
  const host = DDI_SLUGS.indexOf(slug);
  const trio = BRANCHES.filter((branch) => gapOf(host, branch) === 4 || gapOf(host, branch) === 8);
  const [pair, opposite, first, second] = [yukhapOf(host), (host + 6) % 12, trio[0] ?? host, trio[1] ?? host];
  const vars = {
    sign: full[host] ?? "",
    pair: full[pair] ?? "",
    opposite: full[opposite] ?? "",
    pairName: tile[pair] ?? "",
    oppositeName: tile[opposite] ?? "",
    firstName: tile[first] ?? "",
    secondName: tile[second] ?? "",
  };
  return { title: fmt(seo.signTitle, vars), heading: fmt(signHeading, vars) };
}
