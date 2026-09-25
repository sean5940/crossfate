/**
 * 영역별 종합 서술.
 *
 * 축을 하나씩 늘어놓으면 산만하고, 무엇보다 읽는 사람이 원하는 형태가
 * 아니다. 운세를 보러 온 사람은 성격과 재물과 연애와 일을 묶어서 듣고
 * 싶어 한다. 대축 하나를 한 덩어리로 풀고, 소축은 더 보고 싶은 사람에게만
 * 남긴다.
 *
 * 체계 사이의 일치와 갈림은 화면의 주인공이 아니다. 갈리는 영역에는 한 줄을
 * 덧붙인다. 이 줄은 "다만"으로 앞말을 달래지 않고 그 사람이 실제로 어떻게
 * 보이는지만 적는다.
 *
 * 주어는 기운이나 재물이 아니라 사람이다. 판정 한 줄 뒤에 장면 한 줄을 둔다.
 * "~로 봅니다", "~형태예요" 같은 끝말을 되풀이하지 않는다.
 *
 * 문장은 언어별 locales/<언어>/domains.json 에 있다.
 */

import type { DomainId } from "@crossfate/axes";

import type { Locale } from "./locale";
import { pack } from "./packs";

export interface DomainCopy {
  title: string;
  headline: string;
  copy: string;
  points: string[];
}

type Side = "positive" | "negative";

export function domainCopy(domain: DomainId, average: number, locale: Locale): DomainCopy {
  const all = pack(locale).domains.copy as Record<DomainId, Record<Side, DomainCopy>>;
  return all[domain][average >= 0 ? "positive" : "negative"];
}

export function domainNuance(domain: DomainId, locale: Locale): string {
  return (pack(locale).domains.nuance as Record<DomainId, string>)[domain];
}
