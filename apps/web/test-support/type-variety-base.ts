/**
 * 유형 가르기를 바꾸기 전 화면과 주소를 뽑는 시험 도움(ADR-0079 2.7).
 *
 * 바꾸기 전 커밋에도 있던 공개 함수만 부른다. 그래서 이 파일을 옛 커밋에 옮겨도 그대로 돈다.
 *
 * `resultPageObservation` 은 jsdom 에서만 돈다. `vi.mock` 은 도움 모듈에서 끌어올려지지 않으므로
 * 부르는 시험 파일이 머리에 아래를 그대로 둔다(실제 예: `../scripts/dump-type-variety-base.test.ts`).
 *
 * - `// @vitest-environment jsdom` 과 `// @vitest-environment-options {"url": "https://crossfate.app/"}`
 * - `node:url`: jsdom 에서 vite 가 `new URL(…, import.meta.url)` 을 http 주소로 바꾼다. `observationNodeUrlModule` 이 파일 경로로 되돌린다.
 * - `server-only`: 빈 객체
 * - `next/headers`: `observationHeadersModule`. 만든 사람 쿠키를 이 도움이 넣는다.
 * - `next/navigation`: `useRouter`·`usePathname`·`useSearchParams` 대역
 * - `next/cache`: `revalidatePath`·`revalidateTag` 빈 함수
 *
 * `apps/web` 밖의 시험은 `next/…` 대신 `@/node_modules/next/….js`, `server-only` 대신 `@/node_modules/server-only/index.js` 를 대체한다.
 * `@/lib/db` 와 무료 열기 판정은 대체하지 않는다. 결과는 메모리 D1 에 담고 열기 상태는 운영 값을 쓴다.
 */

import type { TypeKey } from "@crossfate/axes";
import type { BirthInput } from "@crossfate/engines";

import type { AppLocale } from "../i18n/config";

export interface TypeVarietyBaseDump {
  baseCommit: string;
  sampleB: readonly { id: string; typeKey: TypeKey }[];
  sitemapPaths: readonly string[];
  typePagePaths: readonly string[];
  resultPages: readonly {
    id: string;
    sections: readonly string[];
    events: readonly { name: string; paramNames: readonly string[] }[];
  }[];
  legacyShares: readonly {
    kind: "personal" | "group" | "compat";
    id: string;
    rows: Readonly<Record<string, unknown>>[];
  }[];
}

// ---------------------------------------------------------------- 모듈 대체 값

let requestCookie = "";

/** `next/headers` 대체 값. 요청에는 이 도움이 넣은 쿠키만 있다. */
export const observationHeadersModule = {
  headers: async () => new Headers(requestCookie === "" ? {} : { cookie: requestCookie }),
  cookies: async () => ({ get: () => undefined, getAll: () => [], has: () => false, set: () => undefined, delete: () => undefined }),
};

/** `node:url` 대체 값을 만든다. vite 가 http 주소로 바꾼 파일 주소를 경로로 되돌린다. */
export function observationNodeUrlModule(original: typeof import("node:url")) {
  const fileURLToPath = (url: string | URL): string => {
    if (String(url).startsWith("file:")) return original.fileURLToPath(url);
    const pathname = decodeURIComponent(new URL(String(url)).pathname);
    if (pathname.startsWith("/@fs/")) return pathname.slice("/@fs".length);
    return pathname.startsWith(process.cwd()) ? pathname : `${process.cwd()}${pathname}`;
  };
  return { ...original, default: { ...original, fileURLToPath }, fileURLToPath };
}

// ---------------------------------------------------------------- 결과 화면 관측

const OPENED_ENV = {
  ENABLED_LOCALES: "ko,en",
  GLOBAL_LAUNCH: "on",
  OWNER_SECRET: "type-variety-observation",
  NEXT_PUBLIC_SITE_URL: "https://crossfate.app",
};

/** 두 언어와 소유 서명 열쇠와 사이트 주소를 잠시 넣고 되돌린다. */
async function withOpenedEnv<T>(run: () => Promise<T>): Promise<T> {
  const before = Object.keys(OPENED_ENV).map((name) => [name, process.env[name]] as const);
  Object.assign(process.env, OPENED_ENV);
  try {
    return await run();
  } finally {
    for (const [name, value] of before) {
      if (value === undefined) delete process.env[name];
      else process.env[name] = value;
    }
  }
}

/** 모든 이벤트에 붙는 칸. 결과 주소처럼 돌릴 때마다 바뀌는 값이 있어 관측에서 뺀다. */
const COMMON_EVENT_PARAMS = new Set([
  "page_location",
  "page_referrer",
  "page_title",
  "event_callback",
  "event_timeout",
  "transport_type",
]);

/** 저장할 때마다 새로 생기는 결과 아이디를 바꿔 적는 글자. */
const FIXED_RESULT_ID = "observed-result";

/** 반응 저장 요청만 성공으로 답한다. 다른 요청이 나가면 던진다. */
function reactionFetch(endpoint: string): typeof fetch {
  return async (input, init) => {
    const url = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
    if (!url.endsWith(endpoint)) throw new Error(`결과 화면 관측 중 예상하지 못한 요청: ${url}`);
    const { value } = JSON.parse(String(init?.body)) as { value: unknown };
    return Response.json({ status: "saved", value });
  };
}

/**
 * 결과를 만든 사람이 동의를 수락한 상태로 개인 결과 화면을 열고, 접힌 구획을 모두 펼친 뒤 시기 항목에 「맞다」 를 저장한다.
 * `sections` 는 화면 순서의 구획 이름, `events` 는 보낸 순서의 이벤트, `html` 은 손대기 전 화면이다.
 */
export async function resultPageObservation(
  input: BirthInput,
  locale: AppLocale,
): Promise<{
  sections: readonly string[];
  events: readonly { name: string; params: Readonly<Record<string, unknown>> }[];
  html: string;
}> {
  const { act, cleanup, fireEvent, render, waitFor } = await import("@testing-library/react");
  const { seedLegacyShares } = await import("./reading-accuracy");
  // 넣을 행 없이 불러 메모리 D1 만 연다.
  await seedLegacyShares([]);
  const { store } = await import("../lib/db");
  const { ownerCookieHeader } = await import("../lib/ownership");
  const { installGtagProbe } = await import("../lib/analytics/__tests__/gtag-probe");
  const { resetAnalyticsForTest } = await import("../lib/analytics/client");
  const { resultPageElement } = await import("../components/result-layout/result-page-element");
  const { resultUxKey, timingUxKey } = await import("../components/result-layout/ux-key");
  const { resultSectionKeyOf } = await import("../server/result-view/section-groups");
  const { RESULT_REACTIONS_ENDPOINT } = await import("../server/reactions/handle-reaction");

  const keyed = (root: ParentNode, key: string) => [...root.querySelectorAll<HTMLElement>(`[data-ux-key="${key}"]`)];
  const settle = () => act(() => new Promise<void>((done) => setTimeout(done, 20)));

  return withOpenedEnv(async () => {
    const { id } = await store().saveReading(input);
    const pageUrl = window.location.href;
    const realFetch = globalThis.fetch;
    requestCookie = await ownerCookieHeader([id]);
    window.localStorage.clear();
    window.sessionStorage.clear();
    window.history.replaceState(null, "", `/${locale}/result/${id}`);
    resetAnalyticsForTest();
    const probe = installGtagProbe({ consent: "granted" });
    globalThis.fetch = reactionFetch(RESULT_REACTIONS_ENDPOINT);
    try {
      const { container } = render(await resultPageElement(locale, id));
      await settle();
      const html = container.innerHTML.replaceAll(id, FIXED_RESULT_ID);

      const toggles = keyed(container, resultUxKey("02", "section_toggle"));
      const sections = toggles.map((toggle) => {
        // `aria-controls` 는 `<useId>-<구획 id>` 다. 구획 id 에는 `-` 가 없다.
        const controls = toggle.getAttribute("aria-controls") ?? "";
        return resultSectionKeyOf(controls.slice(controls.lastIndexOf("-") + 1));
      });
      for (const toggle of toggles) {
        if (toggle.getAttribute("aria-expanded") === "false") fireEvent.click(toggle);
      }
      await settle();

      const yes = keyed(container, timingUxKey("02", "timing_yes"))[0];
      if (yes === undefined) throw new Error("시기 항목의 반응 단추가 없다.");
      fireEvent.click(yes);
      await waitFor(() => {
        if (keyed(container, timingUxKey("02", "timing_saved")).length === 0) throw new Error("반응이 저장되지 않았다.");
      });
      await settle();

      const events = probe.calls.flatMap(({ command, name, params }) =>
        command === "event" && name !== undefined
          ? [{ name, params: Object.fromEntries(Object.entries(params ?? {}).filter(([key]) => !COMMON_EVENT_PARAMS.has(key))) }]
          : [],
      );
      return { sections, events, html };
    } finally {
      cleanup();
      probe.restore();
      resetAnalyticsForTest();
      globalThis.fetch = realFetch;
      requestCookie = "";
      window.history.replaceState(null, "", pageUrl);
    }
  });
}

// ---------------------------------------------------------------- 주소

/** 두 언어를 모두 연 사이트맵의 경로. 색인 스위치와 운영 주소에 기대지 않는다. */
export async function sitemapPaths(): Promise<readonly string[]> {
  const { buildSitemap } = await import("../server/seo/sitemap-entries");
  return withOpenedEnv(async () => buildSitemap().map(({ url }) => new URL(url).pathname));
}

export async function typePagePaths(): Promise<readonly string[]> {
  const { TYPE_KEYS } = await import("@crossfate/axes");
  const { typePagePath } = await import("../server/type-pages/type-page-content");
  return TYPE_KEYS.map((typeKey) => typePagePath(typeKey));
}
