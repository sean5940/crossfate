// @vitest-environment node
/**
 * 운영 밖 호스트로 요청해도 운영 주소만 내는지(008)와 소유 확인 메타(032) 인수 테스트.
 */

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { ENV_OPS, OTHER_ORIGIN, PROD_ORIGIN, TYPE_SLUGS } from "./support/constants";
import { resetRequestHost, setRequestHost } from "./support/request-host";
import { attempt, errorText, metadataOf, stubEnvs, type Meta } from "./support/tc-helpers";

// 루트 node_modules 에는 next 와 server-only 가 없고 apps/web 에만 있다. 대체 키는 apps/web 쪽 실제 파일 경로다.
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/node_modules/next/headers.js", async () => (await import("./support/request-host")).nextHeadersHostModule);
vi.mock("@/node_modules/next/navigation.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("../open-to-unlock/support/page-env")).navigationHooks,
}));
vi.mock("@/node_modules/next/cache.js", async () => (await import("../open-to-unlock/support/page-env")).nextCacheModule);
vi.mock("@/node_modules/next/og.js", async () => (await import("../open-to-unlock/support/page-env")).nextOgModule);
vi.mock("@/server/seo/release", () => ({ isIndexingReleased: () => true, SEO_INDEXING_ENV: "SEO_GEO_AEO_INDEXING" }));

beforeEach(() => {
  stubEnvs({ ...ENV_OPS, NEXT_PUBLIC_SITE_URL: PROD_ORIGIN });
  setRequestHost(PROD_ORIGIN);
});

afterEach(() => {
  vi.unstubAllEnvs();
  resetRequestHost();
});

describe("운영 밖 호스트 요청", () => {
  it("TC-seo-geo-aeo-008 운영 밖 호스트로 요청해도 대표 주소·대체 주소·llms.txt 링크가 운영 주소다", async () => {
    setRequestHost(OTHER_ORIGIN);
    const otherHost = new URL(OTHER_ORIGIN).host;
    const typeSlug = TYPE_SLUGS.ko[0] ?? "none";

    for (const url of [`${PROD_ORIGIN}/`, `${PROD_ORIGIN}/en`, `${PROD_ORIGIN}/type/${typeSlug}`]) {
      const meta = await attempt(() => metadataOf(url));
      expect(meta.ok, `${url} 메타데이터 ${meta.ok ? "" : errorText(meta.error)}`).toBe(true);
      const alternates = meta.ok ? meta.value.alternates : undefined;
      const canonical = alternates?.canonical;
      expect(typeof canonical, `${url} canonical 형`).toBe("string");
      const addresses = [String(canonical), ...Object.values(alternates?.languages ?? {}).map(String)];
      expect(addresses.length, `${url} 대표·대체 주소 수`).toBeGreaterThan(1);
      for (const address of addresses) {
        expect(address.startsWith(`${PROD_ORIGIN}/`), `${url} 의 ${address} 가 운영 주소로 시작`).toBe(true);
        expect(address.includes(otherHost), `${url} 의 ${address} 에 운영 밖 호스트`).toBe(false);
      }
    }

    const llms = await attempt(async () => (await import("@/app/llms.txt/route")).GET().text());
    expect(llms.ok, llms.ok ? "" : errorText(llms.error)).toBe(true);
    const text = llms.ok ? llms.value : "";
    const targets = [...text.matchAll(/\]\(([^)]*)\)/g)].map((m) => m[1] ?? "");
    expect(targets.length, "llms.txt 마크다운 링크 수").toBeGreaterThan(0);
    expect(targets.filter((t) => !t.startsWith(PROD_ORIGIN)), "운영 주소로 시작하지 않는 링크").toEqual([]);
    expect(text.includes(otherHost), "llms.txt 의 운영 밖 호스트").toBe(false);

    const origin = await attempt(() => import("@/server/seo/site-origin"));
    expect(origin.ok, origin.ok ? "" : errorText(origin.error)).toBe(true);
    for (const [label, value] of [["지움", undefined], ["ftp", "ftp://x"]] as const) {
      stubEnvs({ NEXT_PUBLIC_SITE_URL: value });
      const got = await attempt(() => (origin.ok ? origin.value.getSiteOrigin() : ""));
      expect(got.ok, `NEXT_PUBLIC_SITE_URL ${label} 일 때 getSiteOrigin 이 던짐`).toBe(false);
      expect(got.ok ? "" : (got.error as { constructor?: { name?: string } }).constructor?.name, `${label} 일 때 오류 종류`).toBe("SiteOriginError");
    }
  });
});

const GOOGLE_VALUE = "g-test-123";
const NAVER_VALUE = "n-test-456";

/** 메타데이터에서 구글·네이버 소유 확인 값을 읽는다. 없으면 undefined 다. */
function verificationValues(meta: Meta | undefined): { google: unknown; naver: unknown } {
  const verification = meta?.verification;
  const google = [verification?.google].flat()[0];
  const naver = [verification?.other?.["naver-site-verification"]].flat()[0];
  return { google, naver };
}

describe("소유 확인 메타", () => {
  it("TC-seo-geo-aeo-032 소유 확인 메타는 값이 있을 때만 홈의 모든 켜진 언어판에 나온다", async () => {
    const homes = [`${PROD_ORIGIN}/`, `${PROD_ORIGIN}/en`];
    const typeUrl = `${PROD_ORIGIN}/type/${TYPE_SLUGS.ko[0] ?? "none"}`;

    stubEnvs({ GOOGLE_SITE_VERIFICATION: GOOGLE_VALUE, NAVER_SITE_VERIFICATION: NAVER_VALUE });
    for (const url of homes) {
      const meta = await attempt(() => metadataOf(url));
      expect(meta.ok, `${url} ${meta.ok ? "" : errorText(meta.error)}`).toBe(true);
      expect(verificationValues(meta.ok ? meta.value : undefined), `${url} 값이 있을 때`).toEqual({ google: GOOGLE_VALUE, naver: NAVER_VALUE });
    }

    for (const [label, value] of [["빈 문자열", ""], ["지움", undefined]] as const) {
      stubEnvs({ GOOGLE_SITE_VERIFICATION: value, NAVER_SITE_VERIFICATION: value });
      for (const url of homes) {
        const meta = await attempt(() => metadataOf(url));
        expect(meta.ok, `${url} ${label} ${meta.ok ? "" : errorText(meta.error)}`).toBe(true);
        expect(verificationValues(meta.ok ? meta.value : undefined), `${url} ${label} 일 때`).toEqual({ google: undefined, naver: undefined });
      }
    }

    stubEnvs({ GOOGLE_SITE_VERIFICATION: GOOGLE_VALUE, NAVER_SITE_VERIFICATION: NAVER_VALUE });
    const type = await attempt(() => metadataOf(typeUrl));
    expect(type.ok, type.ok ? "" : errorText(type.error)).toBe(true);
    expect(type.ok ? type.value.verification : "호출 실패", "유형 페이지 verification").toBeUndefined();

    const mod = await attempt(() => import("@/server/seo/verification"));
    expect(mod.ok, mod.ok ? "" : errorText(mod.error)).toBe(true);
    const partial = await attempt(() => (mod.ok ? mod.value.siteVerificationMetadata({ GOOGLE_SITE_VERIFICATION: "", NAVER_SITE_VERIFICATION: NAVER_VALUE }) : undefined));
    expect(partial.ok, partial.ok ? "" : errorText(partial.error)).toBe(true);
    const verification = partial.ok ? (partial.value as Meta["verification"]) : undefined;
    expect(verification?.google, "구글 값이 빈 문자열일 때 google").toBeUndefined();
    expect(Object.keys(verification?.other ?? {}), "네이버 키만 담김").toEqual(["naver-site-verification"]);
    expect(verification?.other?.["naver-site-verification"]).toBe(NAVER_VALUE);
    expect(mod.ok && mod.value.SITE_VERIFICATION_ENV, "SITE_VERIFICATION_ENV").toEqual({
      google: "GOOGLE_SITE_VERIFICATION",
      naver: "NAVER_SITE_VERIFICATION",
    });
  });
});
