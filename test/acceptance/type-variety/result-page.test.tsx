// @vitest-environment jsdom
// @vitest-environment-options {"url": "https://crossfate.app/"}
/** 개인 결과 페이지의 자기 칸(TC-011). 진짜 저장소로 화면을 열어 `@/lib/db` 를 대체하지 않는다. */

import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

import {
  BASIS_SENTENCE,
  IPCHUN_SENTENCE,
  leakedValues,
  loadReadingAccuracy,
  loadTypeVariety,
  loadTypeVarietyBase,
  pageSamples,
  resultPageProblems,
} from "./support/variety";

vi.mock("node:url", async (importOriginal) =>
  (await import("@/test-support/type-variety-base")).observationNodeUrlModule(await importOriginal<typeof import("node:url")>()),
);
vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/node_modules/next/headers.js", async () => (await import("@/test-support/type-variety-base")).observationHeadersModule);
vi.mock("@/node_modules/next/navigation.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  useRouter: () => ({ push: () => undefined, replace: () => undefined, refresh: () => undefined, back: () => undefined, prefetch: () => undefined }),
  usePathname: () => window.location.pathname,
  useSearchParams: () => new URLSearchParams(window.location.search),
}));
vi.mock("@/node_modules/next/cache.js", () => ({ revalidatePath: () => undefined, revalidateTag: () => undefined }));
vi.setConfig({ testTimeout: 600_000, hookTimeout: 60_000 });

const TYPE_BLOCK = '[data-ux-key="ux.result_expectation_gap.01.type_block"]';
const TYPE_NAME = '[data-ux-key="ux.result_expectation_gap.01.type_name"]';
/** 1월·2월에 태어난 표본. */
const IPCHUN_PAGES = ["00", "01", "12", "13", "24", "25", "30", "31", "32", "33"].map((k) => `page-${k}`);
const PART_NAMES = ["name", "text", "basis", "ipchun"] as const;

let restoreNetwork: () => void = () => undefined;

beforeAll(async () => {
  restoreNetwork = (await loadReadingAccuracy()).blockNetwork();
});

afterAll(() => restoreNetwork());

/** 유형 묶음에 보이는 칸 글. 유형 이름보다 앞에 있는 요소는 자리를 함께 적는다. */
function shownCell(html: string): Record<(typeof PART_NAMES)[number], string[]> {
  const page = new DOMParser().parseFromString(html, "text/html");
  const typeName = page.querySelector(`${TYPE_BLOCK} ${TYPE_NAME}`);
  if (typeName === null) throw new Error("결과 화면에 유형 이름이 없다");
  const textsOf = (part: string) =>
    [...page.querySelectorAll(`[data-birth-cell="${part}"]`)].map((element) => {
      const after = (typeName.compareDocumentPosition(element) & Node.DOCUMENT_POSITION_FOLLOWING) !== 0;
      const inside = element.closest(TYPE_BLOCK) !== null;
      return `${inside ? "" : "(유형 묶음 밖) "}${after ? "" : "(유형 이름 앞) "}${element.textContent ?? ""}`;
    });
  return { name: textsOf("name"), text: textsOf("text"), basis: textsOf("basis"), ipchun: textsOf("ipchun") };
}

describe("개인 결과 페이지", () => {
  it("TC-type-variety-011 개인 결과 페이지에 자기 칸 글이 보이고 구획 목록과 이벤트 매개변수 이름은 바꾸기 전과 같다", async () => {
    const { birthCellOutput, loadTypeVarietyBaseDump } = await loadTypeVariety();
    const { resultPageObservation } = await loadTypeVarietyBase();
    const dump = await loadTypeVarietyBaseDump();
    expect(resultPageProblems(dump), "덤프의 결과 페이지").toEqual([]);
    const tampered = { resultPages: dump.resultPages.map((page, k) => (k === 20 ? { ...page, id: "page-99" } : page)) };
    expect(resultPageProblems(tampered), "한 칸을 바꾼 덤프에서 찾은 자리").toHaveLength(1);

    const samples = pageSamples();
    expect(samples.filter(({ input }) => ["01", "02"].includes(input.date.slice(5, 7))).map(({ id }) => id), "1·2월 표본").toEqual(IPCHUN_PAGES);

    const noCell: string[] = [];
    const [shown, expected]: [unknown[], unknown[]] = [[], []];
    const [structure, structureBefore]: [unknown[], unknown[]] = [[], []];
    const leaks: string[] = [];
    for (const [k, { id, input }] of samples.entries()) {
      const { sections, events, html } = await resultPageObservation(input, "ko");
      const cell = birthCellOutput(input);
      if (cell === null) noCell.push(id);

      shown.push({ id, ...shownCell(html) });
      expected.push({
        id,
        name: [cell?.name ?? "(칸 없음)"],
        text: [cell?.text ?? "(칸 없음)"],
        basis: [BASIS_SENTENCE],
        ipchun: IPCHUN_PAGES.includes(id) ? [IPCHUN_SENTENCE] : [],
      });

      const before = dump.resultPages[k]!;
      structure.push({ id, sections, events: events.map(({ name, params }) => ({ name, paramNames: Object.keys(params).sort() })) });
      structureBefore.push({ id: before.id, sections: before.sections, events: before.events });
      const names = new Set(events.map(({ name }) => name));
      for (const name of ["result_view", "result_section_open", "trait_feedback"]) {
        if (!names.has(name)) leaks.push(`${id}: ${name} 이 나지 않았다`);
      }
      for (const { name, params } of events) leaks.push(...leakedValues(params, input, cell).map((leak) => `${id} ${name} ${leak}`));
    }
    expect.soft(structure, "구획 목록과 이벤트 매개변수 이름").toEqual(structureBefore);
    expect.soft(leaks, "빠진 이벤트와 매개변수에 드러난 생년월일·칸").toEqual([]);
    expect.soft(noCell, "자기 칸이 없는 페이지").toEqual([]);
    expect.soft(shown, "유형 묶음의 칸 글").toEqual(expected);
  });
});
