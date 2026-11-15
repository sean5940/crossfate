/**
 * 공유 TC 의 표지 읽기 도우미다 (테스트 계획 1절 「공유 TC 의 표지 읽기」).
 * 원문 쿼리를 `&` 로 나눠 `utm_source`·`utm_medium`·`utm_campaign` 조각을 떼고 `{ base, tag, order }` 를 낸다.
 * 제품의 `stripShareTag` 는 쓰지 않는다. 이 TC 를 소유하지 않은 task 의 값을 견주지 않으려는 것이다.
 */

export interface SplitTag {
  /** 그 세 조각만 뺀 원문 글자 그대로의 주소다. 쿼리가 비면 `?` 도 뗀다. */
  base: string;
  /** 세 값이다. 조각이 없으면 그 칸도 없다. */
  tag: { source?: string; medium?: string; campaign?: string };
  /** 세 조각이 나온 순서다. */
  order: string[];
}

const TAG_FIELD: Record<string, "source" | "medium" | "campaign"> = {
  utm_source: "source",
  utm_medium: "medium",
  utm_campaign: "campaign",
};

export function splitTag(url: string): SplitTag {
  const hashAt = url.indexOf("#");
  const hash = hashAt === -1 ? "" : url.slice(hashAt);
  const beforeHash = hashAt === -1 ? url : url.slice(0, hashAt);
  const queryAt = beforeHash.indexOf("?");
  const path = queryAt === -1 ? beforeHash : beforeHash.slice(0, queryAt);
  const query = queryAt === -1 ? "" : beforeHash.slice(queryAt + 1);

  const kept: string[] = [];
  const tag: SplitTag["tag"] = {};
  const order: string[] = [];
  for (const piece of query === "" ? [] : query.split("&")) {
    const equalAt = piece.indexOf("=");
    const key = equalAt === -1 ? piece : piece.slice(0, equalAt);
    const value = equalAt === -1 ? "" : piece.slice(equalAt + 1);
    const field = TAG_FIELD[key];
    if (field === undefined) {
      kept.push(piece);
    } else {
      tag[field] = value;
      order.push(key);
    }
  }
  return { base: `${path}${kept.length === 0 ? "" : `?${kept.join("&")}`}${hash}`, tag, order };
}

/** 나간 링크에 붙어야 하는 표지 셋째 칸까지 담은 기대값이다. `medium` 은 늘 `share` 다. */
export function expectedTag(source: string, campaign: string): { source: string; medium: string; campaign: string } {
  return { source, medium: "share", campaign };
}

export const TAG_ORDER = ["utm_source", "utm_medium", "utm_campaign"];
