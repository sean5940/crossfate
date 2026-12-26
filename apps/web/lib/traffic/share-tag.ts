/**
 * 공유 링크에 붙이는 출처 표지(utm 셋)를 만들고 떼는 순수 모듈이다 (ADR-0034 2.1·6절).
 * 브라우저와 서버가 함께 쓴다. 이 폴더 안에서는 `@/` 별칭을 쓰지 않는다(Worker 번들이 풀지 못한다).
 *
 * 다른 쿼리 조각은 원문 글자 그대로 둔다. `URLSearchParams` 로 다시 쓰면 `%20` 이 `+` 로 바뀌는 등
 * 인코딩이 달라져 「표지 셋을 뺀 주소가 배포 전과 같다」(AC-epic-20261115-2-001)가 깨진다.
 */

export type ShareMethod = "kakao" | "copy" | "native";
export type ShareCampaign = "result" | "match" | "group" | "wish";

export const SHARE_UTM_MEDIUM = "share";
export const SHARE_UTM_KEYS: readonly ["utm_source", "utm_medium", "utm_campaign"] = [
  "utm_source",
  "utm_medium",
  "utm_campaign",
];

/** 경로 첫 마디가 로캘 접두(`en`·`ja`·`zh-hant` 꼴)인지 본다. 자리 이름(result 등)은 이 꼴이 아니다. */
const LOCALE_SEGMENT = /^[a-z]{2}(?:-[a-z]+)?$/;

const CAMPAIGN_BY_SEGMENT: Readonly<Record<string, ShareCampaign>> = {
  result: "result",
  match: "match",
  invite: "match",
  group: "group",
  wish: "wish",
};

interface SplitUrl {
  /** 쿼리·해시 앞까지(경로 포함) */
  base: string;
  /** `?` 뒤 원문 조각들. `?` 가 없으면 빈 배열이다. */
  parts: string[];
  /** `#` 부터 끝까지. 없으면 빈 문자열이다. */
  hash: string;
}

function splitUrl(url: string): SplitUrl {
  const hashAt = url.indexOf("#");
  const beforeHash = hashAt < 0 ? url : url.slice(0, hashAt);
  const hash = hashAt < 0 ? "" : url.slice(hashAt);
  const queryAt = beforeHash.indexOf("?");
  if (queryAt < 0) return { base: beforeHash, parts: [], hash };
  return { base: beforeHash.slice(0, queryAt), parts: beforeHash.slice(queryAt + 1).split("&"), hash };
}

function isShareTagPart(part: string): boolean {
  const eq = part.indexOf("=");
  const key = eq < 0 ? part : part.slice(0, eq);
  return (SHARE_UTM_KEYS as readonly string[]).includes(key);
}

function joinUrl(base: string, parts: readonly string[], hash: string): string {
  const query = parts.filter((part) => part !== "");
  return query.length === 0 ? `${base}${hash}` : `${base}?${query.join("&")}${hash}`;
}

/** 로캘 접두를 뗀 첫 마디로 캠페인을 고른다. result 는 result, match·invite 는 match, group 은 group, wish 는 wish, 그 밖은 null 이다. */
export function shareCampaignOf(url: string): ShareCampaign | null {
  let pathname: string;
  try {
    pathname = new URL(url, "https://share-tag.invalid").pathname;
  } catch {
    return null;
  }
  const segments = pathname.split("/").filter((segment) => segment !== "");
  const first = segments[0];
  const head = first !== undefined && LOCALE_SEGMENT.test(first) ? segments[1] : first;
  if (head === undefined) return null;
  return CAMPAIGN_BY_SEGMENT[head] ?? null;
}

/** 캠페인이 null 이면 url 그대로, 아니면 기존 utm 셋을 지우고 source, medium, campaign 순으로 쿼리 끝(해시 앞)에 붙인다. */
export function tagShareUrl(url: string, method: ShareMethod): string {
  const campaign = shareCampaignOf(url);
  if (campaign === null) return url;
  const { base, parts, hash } = splitUrl(url);
  const kept = parts.filter((part) => !isShareTagPart(part));
  const [source, medium, campaignKey] = SHARE_UTM_KEYS;
  return joinUrl(
    base,
    [...kept, `${source}=${method}`, `${medium}=${SHARE_UTM_MEDIUM}`, `${campaignKey}=${campaign}`],
    hash,
  );
}

/** utm 셋만 지운 주소를 낸다. 쿼리가 비면 `?` 도 뗀다. 지울 것이 없으면 입력 그대로다. */
export function stripShareTag(url: string): string {
  const { base, parts, hash } = splitUrl(url);
  if (!parts.some(isShareTagPart)) return url;
  return joinUrl(base, parts.filter((part) => !isShareTagPart(part)), hash);
}
