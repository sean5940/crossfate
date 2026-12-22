/**
 * 「이어서 읽기」 표를 등록표와 맞춰 화면에 낼 항목으로 바꾸고 표를 검사한다 (ADR-0076 2.3·6절).
 * 지금은 스텁이라 키를 만드는 함수 말고는 빈 목록을 낸다.
 */
import type { CLUSTER_RELATED, ClusterRef } from "@/content/guides/cluster-related";

type Env = Readonly<Record<string, string | undefined>>;

/** 페이지마다 이어 읽을 글이 이보다 적으면 표 검사가 잡는다. */
export const RELATED_READING_MIN = 2;

export function clusterRefKey(ref: ClusterRef): string {
  return `${ref.kind}:${ref.slug}`;
}

/** 그 언어로 열린 해설 글·체계 해설·비교 페이지를 등록표 순서로 낸다. */
export function listClusterPages(locale: "ko" | "en", env?: Env): readonly ClusterRef[] {
  void locale;
  void env;
  return [];
}

export interface RelatedReadingItem {
  ref: ClusterRef;
  /** 공개 경로 */
  href: string;
  title: string;
  summary: string;
}

/** 표 순서대로 낸다. 그 언어로 열리지 않은 대상은 건너뛴다. */
export function relatedReadingFor(ref: ClusterRef, locale: "ko" | "en", env?: Env): readonly RelatedReadingItem[] {
  void ref;
  void locale;
  void env;
  return [];
}

/** 표의 문제를 `<locale> <kind>:<slug>: <이유>` 줄로 낸다. 문제가 없으면 빈 배열이다. */
export function validateClusterRelated(table?: typeof CLUSTER_RELATED, env?: Env): readonly string[] {
  void table;
  void env;
  return [];
}
