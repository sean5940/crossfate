// @vitest-environment node
/**
 * TC-epic-20261116-i2-008(integration, `baseline: green`): 기존 인수 시험의 기대값이 바뀐 곳이 이 증분이 바꾸는 반응 항목·유형 페이지·
 * 나눌 수 없는 대유형 결과 시험뿐이다.
 *
 * 이 파일에는 F 머리 단언과 세부형 항목·`variant`·`reaction_view` 를 요구하는 머리 단언을 두지 않는다(`baseline: green`).
 * 변경 목록 파일은 QA 소유 경로 `test/acceptance/epic-20261116-i2/support/changed-expectations.json` 에 둔다(테스트 계획과 다르게 정한 곳. context 1절).
 * 기존 인수 시험 전체의 실패 0건은 CIC-0002 의 JSON 리포트로 본다. 이 시험은 그 리포트를 읽지 않는다.
 */

import { readFileSync } from "node:fs";
import { resolve } from "node:path";

import { describe, expect, it, vi } from "vitest";

import { REPO_ROOT } from "./support/heads";

vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));

const CHANGED_LIST_PATH = "test/acceptance/epic-20261116-i2/support/changed-expectations.json";
const ALLOWED_ACS = ["AC-epic-20261116-i2-001", "AC-epic-20261116-i2-005"];

interface ChangedEntry {
  path: string;
  acs: string[];
  reason: string;
}

describe("기존 인수 시험 기대값 변경 범위", () => {
  it("TC-epic-20261116-i2-008 기존 인수 시험의 기대값이 바뀐 곳이 이 증분이 바꾸는 반응 항목·유형 페이지·나눌 수 없는 대유형 결과 시험뿐이다", async () => {
    const { readSubtypeRegressionBase, changedAcceptanceTests, acceptanceTestSha256 } = await import("@/test-support/subtype-regression");
    const before = (await readSubtypeRegressionBase()).acceptanceTestSha256;

    // 머리: changedAcceptanceTests 가 거짓 통과하지 않는다. 바꾼 해시·지운 경로·새 경로를 각각 견주면 그 경로 하나가 나온다.
    const paths = Object.keys(before);
    expect(paths.length, "머리: 기준의 인수 시험 해시 칸 수").toBeGreaterThanOrEqual(2);
    const first = paths[0]!;
    const second = paths[1]!;
    expect(changedAcceptanceTests(before, { ...before, [first]: "0".repeat(64) }), "머리: 한 경로의 해시를 바꾼 사본").toEqual([first]);
    const withoutSecond = Object.fromEntries(Object.entries(before).filter(([path]) => path !== second));
    expect(changedAcceptanceTests(before, withoutSecond), "머리: 한 경로를 지운 사본").toEqual([second]);
    expect(changedAcceptanceTests(before, { ...before, "test/acceptance/새-경로.test.ts": "1".repeat(64) }), "머리: 새 경로를 더한 사본").toEqual(["test/acceptance/새-경로.test.ts"]);

    // 동작
    const current = acceptanceTestSha256();
    const changed = changedAcceptanceTests(before, current);
    const list = JSON.parse(readFileSync(resolve(REPO_ROOT, CHANGED_LIST_PATH), "utf8")) as ChangedEntry[];
    const listed = list.map((entry) => entry.path).sort();

    // 관측 결과
    expect(
      { 목록_밖에서_바뀐_경로: changed.filter((path) => !listed.includes(path)), 목록에만_있는_경로: listed.filter((path) => !changed.includes(path)) },
      "바뀐 경로 집합이 목록 파일의 path 집합과 정확히 같아야 한다",
    ).toEqual({ 목록_밖에서_바뀐_경로: [], 목록에만_있는_경로: [] });
    expect(new Set(listed).size, "목록의 path 중복").toBe(listed.length);
    for (const entry of list) {
      expect(entry.acs.length, `${entry.path} 의 acs 가 비어 있다`).toBeGreaterThan(0);
      expect(entry.acs.filter((ac) => !ALLOWED_ACS.includes(ac)), `${entry.path} 의 acs 가운데 허용 밖 AC`).toEqual([]);
      expect(entry.reason.trim(), `${entry.path} 의 reason`).not.toBe("");
    }
  });
});
