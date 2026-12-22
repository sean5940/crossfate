/**
 * 해설 글·체계 해설·비교 페이지가 서로 잇는 「이어서 읽기」 표다 (ADR-0076 2.3·6절). 손으로 쓴다.
 * 키는 `<kind>:<slug>` 이고 값의 순서가 화면 순서다. 지금은 비어 있다.
 */

export type ClusterKind = "guide" | "system" | "compare";

export interface ClusterRef {
  kind: ClusterKind;
  slug: string;
}

export const CLUSTER_RELATED: Readonly<Record<"ko" | "en", Readonly<Record<string, readonly ClusterRef[]>>>> = {
  ko: {},
  en: {},
};
