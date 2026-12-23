// @vitest-environment node
/** 만세력 화면의 인수 시험이다. */
import { expect, it, vi } from "vitest";

import { computeManseTable } from "../../../packages/engines/src/date-tools";
import { personalResultBranchTenGods, toBirthInput } from "../../../apps/web/test-support/manse-daily-taekil-i2";
import { overflowWhileScrolling, SMALL_PHONE } from "../crossfate-s3-design-md/support/browser";
import { BIRTHS, branchTenGodByHand, draftOf } from "./fixtures/births";
import { runFailureFlows } from "./support/failure-flows";
import { COLUMNS, expectedManse, manseOf, readManse, shows } from "./support/results";
import { openTool, read, readAll, reopenBlank, settle, submitBirth, waitStatus } from "./support/screen";
import { useBrowser, useWeb } from "./support/suite";

vi.setConfig({ testTimeout: 600_000, hookTimeout: 2_400_000 });

const server = useWeb();
const chrome = useBrowser();

it("TC-manse-daily-taekil-i2-002 만세력 화면이 잘못된 입력과 계산 실패와 끊김에서 넣은 값을 남기고 까닭과 다음 행동을 보인다", async () => {
  await runFailureFlows(chrome.browser, server.web.baseUrl, {
    tool: "manse",
    failTitle: "네 기둥을 계산하지 못했어요",
    engineErrorFor1899: (birth) => {
      const result = computeManseTable(toBirthInput(draftOf(birth)));
      return result.ok ? null : result.error;
    },
    expectResult: async (page, birth) => {
      const expected = expectedManse(birth);
      expect(await settle(() => readManse(page), expected), `${birth.name} 의 네 기둥`).toEqual(expected);
    },
  });
});

it("TC-manse-daily-taekil-i2-003 만세력 화면의 값이 날짜 계산과 같고 지지 십신이 개인 결과의 계산과 같으며 빈 칸에 까닭이 있다", async () => {
  const { page, close } = await openTool(chrome.browser, server.web.baseUrl, "manse", { viewport: SMALL_PHONE });
  try {
    expect(await shows(page, "manse", "year_field"), "태어난 해를 넣는 칸이 보인다").toBe(true);
    const branches = new Set<string>();
    for (const birth of BIRTHS) {
      await reopenBlank(page, server.web.baseUrl, "manse");
      await submitBirth(page, "manse", birth);
      expect(await waitStatus(page, "manse", "result"), `${birth.name}: 상태`).toBe("result");
      const expected = expectedManse(birth);
      const shown = await settle(() => readManse(page), expected);
      expect(shown, `${birth.name}: 화면 값`).toEqual(expected);

      const table = manseOf(birth);
      const personal = personalResultBranchTenGods(toBirthInput(draftOf(birth)));
      for (const name of COLUMNS) {
        const column = table[name];
        if (column === null) {
          expect(personal[name], `${birth.name}: 시각이 없으면 개인 결과에도 시지 십신이 없다`).toBeNull();
          continue;
        }
        branches.add(column.pillar.branch);
        const byHand = branchTenGodByHand(table.dayMaster, column.pillar.branch);
        expect(
          { screen: shown.pillars[name].branchGod, personal: personal[name] },
          `${birth.name}: ${name} 지지 십신이 손으로 적은 정기 표와 같다`,
        ).toEqual({ screen: byHand, personal: byHand });
      }

      const hourNone = await readAll(page, "manse", "hour_none");
      expect(hourNone, `${birth.name}: 시주를 비운 까닭`).toEqual(
        birth.time === "" ? ["태어난 시간을 몰라 비워 두었어요."] : [],
      );
      const luckNone = await readAll(page, "manse", "luck_none");
      if (birth.gender === "") {
        expect(luckNone, `${birth.name}: 대운을 비운 까닭`).toEqual([expect.stringMatching(/^성별을 몰라 비워 두었어요\./)]);
        expect(shown.luck, `${birth.name}: 대운 칸`).toEqual([]);
      } else {
        expect(luckNone, `${birth.name}: 대운을 비운 까닭`).toEqual([]);
        expect(shown.luck.length, `${birth.name}: 대운 칸`).toBeGreaterThan(0);
        expect(await read(page, "manse", "note_luck"), `${birth.name}: 대운 풀이`).not.toBe("");
      }
      expect(await read(page, "manse", "note_ten_god"), `${birth.name}: 십신 풀이`).not.toBe("");
      expect(await read(page, "manse", "note_hidden"), `${birth.name}: 지장간 풀이`).not.toBe("");
      expect(await overflowWhileScrolling(page), `${birth.name}: 가로 넘침`).toEqual([]);
    }
    expect([...branches], "표본 전체의 지지").toEqual(expect.arrayContaining(["자", "사", "오", "해"]));
  } finally {
    await close();
  }
});
