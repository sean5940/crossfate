import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { CLUSTER_RELATED, type ClusterRef } from "@/content/guides/cluster-related";

import { clusterRefKey, listClusterPages, relatedReadingFor, validateClusterRelated } from "../cluster-related";

const ENV = { ENABLED_LOCALES: "ko,en" };
const SAJU: ClusterRef = { kind: "system", slug: "saju" };
const THAI: ClusterRef = { kind: "system", slug: "thai" };
const WESTERN: ClusterRef = { kind: "system", slug: "western" };

beforeEach(() => {
  vi.stubEnv("ENABLED_LOCALES", "ko,en");
  vi.stubEnv("GLOBAL_LAUNCH", "on");
  vi.stubEnv("SEO_GEO_AEO_INDEXING", "on");
  vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://crossfate.app");
});

afterEach(() => {
  vi.unstubAllEnvs();
});

function tableWith(refs: readonly ClusterRef[] | undefined): typeof CLUSTER_RELATED {
  const ko: Record<string, readonly ClusterRef[]> = { ...CLUSTER_RELATED.ko };
  if (refs) ko["system:saju"] = refs;
  else delete ko["system:saju"];
  return { ko, en: CLUSTER_RELATED.en };
}

describe("이어서 읽기 표", () => {
  it("cluster related table validates for both locales", () => {
    expect(validateClusterRelated()).toEqual([]);
    for (const locale of ["ko", "en"] as const) {
      const keys = listClusterPages(locale, ENV).map(clusterRefKey);
      expect(keys).toHaveLength(20);
      expect(Object.keys(CLUSTER_RELATED[locale]).sort()).toEqual([...keys].sort());
    }
  });

  it("표의 잘못마다 이유 한 줄을 낸다", () => {
    const line = (reason: string) => [`ko system:saju: ${reason}`];
    expect(validateClusterRelated(tableWith(undefined), ENV)).toEqual(line("missing_entry"));
    expect(validateClusterRelated(tableWith([THAI]), ENV)).toEqual(line("fewer_than_min"));
    expect(validateClusterRelated(tableWith([SAJU, THAI, WESTERN]), ENV)).toEqual(line("self"));
    expect(validateClusterRelated(tableWith([THAI, WESTERN, THAI]), ENV)).toEqual(line("duplicate"));
    expect(validateClusterRelated(tableWith([THAI, WESTERN, { kind: "guide", slug: "nope" }]), ENV)).toEqual(
      line("missing_target"),
    );
  });

  it("항목은 표 순서와 그 언어 주소를 따르고 제목과 설명이 있다", () => {
    for (const locale of ["ko", "en"] as const) {
      for (const ref of listClusterPages(locale)) {
        const items = relatedReadingFor(ref, locale);
        expect(items.map((i) => i.ref)).toEqual(CLUSTER_RELATED[locale][clusterRefKey(ref)]);
        for (const item of items) {
          expect(item.href.startsWith("/en/")).toBe(locale === "en");
          expect(item.title.trim()).not.toBe("");
          expect(item.summary).not.toMatch(/^\s*$|[{}]/);
        }
      }
    }
  });

  it("비교 글 제목은 두 토막 사이를 띄운다", () => {
    for (const locale of ["ko", "en"] as const) {
      const titles = listClusterPages(locale).flatMap((ref) =>
        relatedReadingFor(ref, locale)
          .filter((item) => item.ref.kind === "compare")
          .map((item) => item.title),
      );
      expect(titles.length).toBeGreaterThan(0);
      for (const title of titles) expect(title).not.toMatch(/[,:]\S/);
    }
  });

  it("영어가 꺼지면 영어 항목이 없다", () => {
    expect(relatedReadingFor(SAJU, "en", { ENABLED_LOCALES: "ko" })).toEqual([]);
  });
});
