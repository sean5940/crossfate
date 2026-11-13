// @vitest-environment node
/**
 * 판매가 꺼진 두 판(영어 판·해외 판매를 끈 한국어 판)이 결과·궁합 화면에 결제 구획 자리와 판매 안내 문구를 어떻게 그렸는지 골든 JSON(`sales-off.json`)으로 뽑는다 (TASK-0q 골든 추출).
 * 원천 커밋(7eb59099)에서만 돈다. 이 에픽의 새 심볼은 import 하지 않는다.
 * 일반 시험 실행에는 잡히지 않고 `vitest.extract-q.config.ts` 로만 돈다.
 *
 * 렌더는 `global-launch/sales-closed.test.ts` 와 같은 모듈 대체와 진입점(`resultPageElement`·`matchPageElement`)을 쓴다.
 * 한국어 판은 `salesOpen: false` 를 못 쓰므로(진입점의 한국어 판은 늘 판매가 열려 있다) 해외 나라와 `overseasSales: false` 로 그린다.
 *
 * 모양은 이 골든을 읽는 TC-014(`integration_test/acceptance/epic-20261104/task5-entry.test.ts`)가 정한 `{ cases: [{ edition, screen, paidSlotPresent, noticeKey }] }` 를 따른다.
 * - `edition`: 영어 판은 `en`, 해외 판매를 끈 나라의 한국어 판은 `ko-foreign` 이다.
 * - `paidSlotPresent`: 결과는 `ux.result_expectation_gap.01.paid_slot`, 궁합은 `ux.global_launch.03.offer_area` 요소가 있는지다.
 * - `noticeText`: 화면의 `*.eu_unavailable_notice` 요소 글(공백을 한 칸으로 접은 것)이다. 요소가 없으면 null 이다.
 * - `noticeKey`: 그 글과 글자가 같은 사전 값의 경로다. `getMessages(locale)` 값은 점 경로 그대로(`ui.…`), 판매 문구 사전(`i18n/sale.json`)은 `sale.<언어>.<경로>` 로 적는다.
 *   글은 있는데 사전에서 하나로 못 찾으면 던진다.
 * - `inputs`: 그린 매개변수다.
 */

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { matchPageElement, resultPageElement } from "@/components/global-launch/__tests__/sale-screens";
import { getMessages } from "@/i18n/messages";
import saleDictionary from "@/i18n/sale.json";

import { renderStreamDocument } from "../../../../integration_test/acceptance/epic-20261102/support/tc-helpers";
import { restoreEnv, stubGlobalLaunchEnv } from "../../../../integration_test/acceptance/global-launch/support/switch";
import { writeGolden } from "./q-golden-write";

process.env.TZ = "UTC";

vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/i18n/config", async (importOriginal) =>
  (await import("../../../../integration_test/acceptance/global-launch/support/switch")).englishOnConfig(await importOriginal()),
);
vi.mock("@/node_modules/next/headers.js", async () => (await import("../../../../integration_test/acceptance/open-to-unlock/support/page-env")).nextHeadersModule);
vi.mock("@/node_modules/next/navigation.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("../../../../integration_test/acceptance/open-to-unlock/support/page-env")).navigationHooks,
}));
vi.mock("@/node_modules/next/cache.js", async () => (await import("../../../../integration_test/acceptance/open-to-unlock/support/page-env")).nextCacheModule);
vi.mock("@/node_modules/next/og.js", async () => (await import("../../../../integration_test/acceptance/open-to-unlock/support/page-env")).nextOgModule);
vi.mock("@/lib/db", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("../../../../integration_test/acceptance/open-to-unlock/support/page-env")).libDbModule,
}));
vi.mock("@/app/actions", () => ({ confirmPayment: async () => undefined, unlockReport: async () => undefined }));
vi.mock("@/node_modules/next/server.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("../../../../integration_test/acceptance/global-launch/support/render")).nextServerConnection,
}));

vi.setConfig({ testTimeout: 120_000 });

beforeEach(() => stubGlobalLaunchEnv());
afterEach(restoreEnv);

const RESULT_SLOT_KEY = "ux.result_expectation_gap.01.paid_slot";
const MATCH_SLOT_KEY = "ux.global_launch.03.offer_area";

interface Inputs {
  locale: "ko" | "en";
  country: string | null;
  salesOpen: boolean;
  overseasSales: boolean;
}

const EDITIONS = [
  { edition: "en", inputs: { locale: "en", country: "US", salesOpen: false, overseasSales: true } },
  { edition: "ko-foreign", inputs: { locale: "ko", country: "DE", salesOpen: true, overseasSales: false } },
] as const satisfies readonly { edition: string; inputs: Inputs }[];

/** 문자열 값마다 경로를 모은다. 배열 칸은 `[번호]` 로 적는다. */
function collectPaths(value: unknown, path: string, into: Map<string, string[]>): void {
  if (typeof value === "string") {
    into.set(value, [...(into.get(value) ?? []), path]);
  } else if (Array.isArray(value)) {
    value.forEach((item, index) => collectPaths(item, `${path}[${index}]`, into));
  } else if (value !== null && typeof value === "object") {
    for (const [key, child] of Object.entries(value)) collectPaths(child, path === "" ? key : `${path}.${key}`, into);
  }
}

function dictionaryPaths(locale: "ko" | "en"): Map<string, string[]> {
  const into = new Map<string, string[]>();
  collectPaths(getMessages(locale), "", into);
  collectPaths(saleDictionary[locale], `sale.${locale}`, into);
  return into;
}

function noticeOf(document: Document): string | null {
  const found = Array.from(document.querySelectorAll('[data-ux-key$="eu_unavailable_notice"]'));
  expect(found.length, "판매 안내 요소 수").toBeLessThanOrEqual(1);
  const text = found[0]?.textContent;
  return text === undefined || text === null ? null : text.replace(/\s+/g, " ").trim();
}

describe("판매 끈 판 골든", () => {
  it("sales-off", async () => {
    const cases: Record<string, unknown>[] = [];

    for (const { edition, inputs } of EDITIONS) {
      for (const screen of ["result", "match"] as const) {
        const make = screen === "result" ? resultPageElement : matchPageElement;
        const rendered = await renderStreamDocument(make({ ...inputs, id: `${screen}-sales-off` }));
        try {
          const slotKey = screen === "result" ? RESULT_SLOT_KEY : MATCH_SLOT_KEY;
          const slotPresent = rendered.document.querySelector(`[data-ux-key="${slotKey}"]`) !== null;
          const text = noticeOf(rendered.document);
          let key: string | null = null;
          if (text !== null) {
            const paths = dictionaryPaths(inputs.locale).get(text) ?? [];
            expect(paths.length, `${edition} ${screen} 판매 안내 글의 사전 경로 수 (${text})`).toBe(1);
            key = paths[0] ?? null;
          }
          cases.push({ edition, screen, paidSlotPresent: slotPresent, noticeKey: key, noticeText: text, inputs: { ...inputs } });
        } finally {
          rendered.close();
        }
      }
    }

    writeGolden("sales-off.json", { cases });
  });
});
