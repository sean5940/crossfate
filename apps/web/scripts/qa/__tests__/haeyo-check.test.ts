/**
 * 해요체 점검 스크립트의 출력 줄과 종료 코드를 본다 (TASK-4 V4). 실제 목록 대신 견본 문장을 넘긴다.
 */
import { describe, expect, it, vi } from "vitest";

import { HAEYO_ALLOWLIST } from "../../../lib/copy/haeyo";
import type { ScreenSentence } from "../../../lib/copy/haeyo";
import { main } from "../haeyo-check";

vi.setConfig({ testTimeout: 60_000 });

const listOf = (sentences: readonly ScreenSentence[]) => () => Promise.resolve(sentences);

describe("해요체 점검 스크립트", () => {
  it("허용 목록 밖 합쇼체 문장이 있으면 그 문장만 source:key 끝맺음 한 줄로 내고 종료 코드 1 이다", async () => {
    const allowed = HAEYO_ALLOWLIST[0];
    expect(allowed, "허용 목록 첫 항목").toBeDefined();
    if (allowed === undefined) return;

    const result = await main([], {
      listSentences: listOf([
        { source: "apps/web/i18n/ko/ui.json", key: "birth.lead", text: "가입은 필요 없습니다." },
        { source: "apps/web/i18n/ko/ui.json", key: "birth.title", text: "생년월일을 넣어요." },
        { source: allowed.source, key: allowed.key, text: "환불할 수 없습니다." },
      ]),
    });

    expect(result.stdout).toEqual(["apps/web/i18n/ko/ui.json:birth.lead 습니다"]);
    expect(result.exitCode).toBe(1);
  });

  it("합쇼체 문장이 없으면 표준 출력이 비고 종료 코드 0 이다", async () => {
    const result = await main([], {
      listSentences: listOf([{ source: "apps/web/i18n/ko/ui.json", key: "birth.title", text: "생년월일을 넣어요." }]),
    });

    expect(result.stdout).toEqual([]);
    expect(result.exitCode).toBe(0);
  });
});
