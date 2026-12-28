// @vitest-environment node
/**
 * 유형·체계 해설·비교 페이지의 본문 텍스트 골든 인수 테스트.
 * 골든은 이 에픽 전 코드로 `ko`·`en` 렌더한 본문 텍스트다. 만들 때는 명령에 `-u` 를 붙인다.
 *
 * 골든 대체(reading-accuracy-fix, ADR-0073 2.6): 유형 키 계산을 고치며 유형 자료(`content/type-pages/`)를 다시 만들어 ko 유형 페이지 골든을
 * 다시 뽑았다. 바뀐 것은 네 가지 풀이의 대표 값과 설명, 예시 생년월일, 그 값을 묻는 질문뿐이다. 유형 이름·주소와 체계·비교 페이지는 그대로다.
 *
 * 골든 대체(겹치는 해설 글 합치기): 해설 글 둘을 `/system/saju` 와 `/compare/saju-vs-western` 에 합치며 두 페이지와, 이어 읽기에서
 * 두 페이지나 없어진 글을 소개하던 체계·비교 페이지의 골든을 다시 뽑았다. 유형 페이지는 그대로다.
 *
 * 골든 대체(유형 쪽마다 다른 여덟으로 잇기): 유형 페이지 아래 「다른 유형」 목록이 쪽마다 달라져 ko·en 유형 페이지 예순네 쪽의 골든을 다시 뽑았다.
 * 바뀐 것은 그 목록의 이름과 한 줄 소개뿐이다. 체계·비교 페이지는 그대로다.
 *
 * 골든 대체(2026-12-26, fix/thai-day-table): 태국 요일의 방향과 색을 태국 자료에 맞춘 뒤 ko·en 태국 점성술 해설 쪽을 다시 뽑았다.
 * 바뀐 것은 요일 표의 네 칸뿐이다(화요일·수요일 낮·수요일 밤의 방향과 수요일 밤의 색).
 *
 * 골든 대체(2026-12-26, 한 사람에게 하나뿐인 값을 함께 나온다고 적은 문장): 생명수·요일·별자리는 한 사람에게 하나씩만 나온다.
 * 「둘이 같이 나오면」 류 열여덟 문장을 고친 뒤 ko·en 유형 쪽 서른여섯을 다시 뽑았다. 바뀐 것은 그 문장뿐이다.
 *
 * 골든 대체(2026-12-28, 한국어 해설 글 여덟 편을 다시 씀): 체계·비교 페이지의 「이어 읽기」 는 해설 글의 요약을 보여 준다.
 * 요약이 바뀌어 ko 체계·비교 페이지 열 쪽을 다시 뽑았다. 바뀐 것은 그 요약뿐이다. 유형 페이지는 그대로다.
 *
 * 골든 대체(2026-12-28, 영어 해설 글 여덟 편과 상승궁 문장): 영어 해설 글의 요약이 바뀌어 en 체계·비교 페이지 열 쪽을 다시 뽑았다.
 * 서양 점성술 해설은 상승궁이 바뀌는 시간을 「한두 시간」 으로 고쳐 ko·en 두 쪽의 그 문장도 바뀌었다. 유형 페이지는 그대로다.
 *
 * 골든 대체(2026-12-28, 체계 해설 네 쪽을 깊게 씀): 계산한 보기, 헷갈리는 것, 읽은 자료가 더해지고 셈과 다르던 문장을 고쳐
 * ko·en 체계 해설 여덟 쪽을 다시 뽑았다. 사주·태국 비교 표의 「시각이 미치는 영향」 칸 하나도 바뀌었다. 유형 페이지는 그대로다.
 *
 * 골든 대체(2026-12-28, 비교 여섯 쪽을 깊게 씀): 한 사람의 두 답, 자주 묻는 것, 읽은 자료가 더해지고 사실과 다르던 문장을 고쳐
 * ko·en 비교 열두 쪽을 다시 뽑았다. 수비학 해설 두 쪽은 「이어 읽기」 에 나오는 비교 쪽의 한 줄 소개만 바뀌었다. 유형 페이지는 그대로다.
 */

import { existsSync, readdirSync } from "node:fs";

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  COMPARE_PATHS,
  ENV_OPS,
  N_CMP,
  N_SYS,
  PROD_ORIGIN,
  SYSTEM_PATHS,
  TYPE_SLUGS,
} from "../../../integration_test/acceptance/seo-geo-aeo/support/constants";
import { renderUrl } from "../../../integration_test/acceptance/seo-geo-aeo/support/page-call";
import { pp } from "../../../integration_test/acceptance/seo-geo-aeo/support/paths";
import { resetRequestHost, setRequestHost } from "../../../integration_test/acceptance/seo-geo-aeo/support/request-host";
import { attempt, errorText, stubEnvs } from "../../../integration_test/acceptance/seo-geo-aeo/support/tc-helpers";
import { FIXED_NOW, bodyText, goldenPath, pageName } from "./support/golden";

// 루트 node_modules 에는 next 와 server-only 가 없고 apps/web 에만 있다. 대체 키는 apps/web 쪽 실제 파일 경로다.
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/node_modules/next/headers.js", async () => (await import("../../../integration_test/acceptance/seo-geo-aeo/support/request-host")).nextHeadersHostModule);
vi.mock("@/node_modules/next/navigation.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("../../../integration_test/acceptance/open-to-unlock/support/page-env")).navigationHooks,
}));
vi.mock("@/node_modules/next/server.js", async (importOriginal) => ({ ...(await importOriginal<object>()), connection: async () => undefined }));
vi.mock("@/node_modules/next/cache.js", async () => (await import("../../../integration_test/acceptance/open-to-unlock/support/page-env")).nextCacheModule);
vi.mock("@/node_modules/next/og.js", async () => (await import("../../../integration_test/acceptance/open-to-unlock/support/page-env")).nextOgModule);
// 이 에픽 전 코드는 영어가 꺼져 있어 en 페이지가 not-found 를 던진다. 이 파일의 렌더 동안만 영어를 켠 것으로 대체한다.
vi.mock("@/i18n/config", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/i18n/config")>()),
  ENABLED_LOCALES: ["ko", "en"],
  isEnabledLocale: (value: string) => value === "ko" || value === "en",
}));

beforeEach(() => {
  stubEnvs({ ...ENV_OPS, SEO_GEO_AEO_INDEXING: "on", NEXT_PUBLIC_SITE_URL: PROD_ORIGIN });
  setRequestHost(PROD_ORIGIN);
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date(FIXED_NOW));
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllEnvs();
  resetRequestHost();
});

type Locale = "ko" | "en";
const LOCALES: readonly Locale[] = ["ko", "en"];

/** 언어별로 렌더할 경로다. 유형 32개와 체계 해설과 비교다. */
function pagePaths(locale: Locale): string[] {
  return [...TYPE_SLUGS[locale].map((slug) => `/type/${slug}`), ...SYSTEM_PATHS, ...COMPARE_PATHS];
}

describe("본문 텍스트 골든", () => {
  it("TC-seo-geo-aeo-015 유형·체계 해설·비교 페이지의 본문 텍스트가 이 에픽 전과 같다", async () => {
    const listedBefore = LOCALES.flatMap((locale) => {
      const dir = goldenPath(`body-text/${locale}`);
      return existsSync(dir) ? readdirSync(dir).map((name) => `${locale}/${name}`) : [];
    }).sort();
    let rendered = 0;
    const goldenFiles = new Set<string>();
    for (const locale of LOCALES) {
      const paths = pagePaths(locale);
      expect(paths.length, `${locale} 렌더할 페이지 수`).toBeGreaterThan(0);
      for (const path of paths) {
        const url = PROD_ORIGIN + pp(locale, path);
        const page = await attempt(() => renderUrl(url));
        expect(page.ok, `${locale} ${path} 렌더 ${page.ok ? "" : errorText(page.error)}`).toBe(true);
        const html = page.ok ? page.value.html : null;
        expect(html, `${locale} ${path} 가 404 가 아니다`).not.toBeNull();
        const file = goldenPath(`body-text/${locale}/${pageName(path)}.txt`);
        goldenFiles.add(file);
        await expect(bodyText(html ?? "")).toMatchFileSnapshot(file);
        rendered += 1;
      }
    }

    const pageCount = 2 * (32 + N_SYS + N_CMP);
    expect(rendered, "렌더한 페이지 수").toBe(pageCount);
    expect(goldenFiles.size, "골든 파일 수(이름이 겹치지 않는다)").toBe(rendered);

    // 실행 전에 있던 골든 파일 이름이 렌더한 페이지에서 계산한 이름과 같다. 옛 이름이나 남는 파일이 있으면 어긋난다.
    // `-u` 로 만드는 실행은 파일이 실행 뒤에 쓰이므로 그때만 견주지 않는다. 골든이 통째로 없을 때도 `-u` 가 아니면 실패한다.
    const computed = [...goldenFiles].map((file) => file.slice(goldenPath("body-text").length + 1)).sort();
    const updating = expect.getState().snapshotState["_updateSnapshot"] === "all";
    if (!updating) expect(listedBefore, "골든 디렉토리의 파일 이름").toEqual(computed);
    // 84쪽을 한 번에 렌더한다. 구현이 페이지를 무겁게 만들어도 기본 5초에 걸려 끊기지 않게 넉넉히 둔다.
  }, 60_000);
});
