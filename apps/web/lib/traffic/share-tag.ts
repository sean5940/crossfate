/* eslint-disable @typescript-eslint/no-unused-vars -- 몸체는 TASK-1 이 채우는 스텁 */
/**
 * 공유 링크에 붙이는 출처 표지(utm 셋)를 만들고 떼는 순수 모듈이다 (ADR-0034 6절).
 * 브라우저와 서버가 함께 쓴다. 이 폴더 안에서는 `@/` 별칭을 쓰지 않는다(Worker 번들이 풀지 못한다).
 *
 * 지금은 스텁이다. `tagShareUrl`·`stripShareTag` 는 입력을 그대로 돌려주지 않고 빈 문자열을 낸다.
 */

export type ShareMethod = "kakao" | "copy" | "native";
export type ShareCampaign = "result" | "match" | "group";

export const SHARE_UTM_MEDIUM = "share";
export const SHARE_UTM_KEYS: readonly ["utm_source", "utm_medium", "utm_campaign"] = [
  "utm_source",
  "utm_medium",
  "utm_campaign",
];

/** 로캘 접두를 뗀 첫 마디로 캠페인을 고른다. result 는 result, match·invite 는 match, group 은 group, 그 밖은 null 이다. */
export function shareCampaignOf(url: string): ShareCampaign | null {
  return null;
}

/** 캠페인이 null 이면 url 그대로, 아니면 기존 utm 셋을 지우고 source, medium, campaign 순으로 쿼리 끝(해시 앞)에 붙인다. */
export function tagShareUrl(url: string, method: ShareMethod): string {
  return "";
}

/** utm 셋만 지운 주소를 낸다. 쿼리가 비면 `?` 도 뗀다. */
export function stripShareTag(url: string): string {
  return "";
}
