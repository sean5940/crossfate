/**
 * ADR-0054 6절이 정한 공개 이름이 모두 있는지 확인한다(선례 `adr-0053-exports.test.ts`).
 * 상태는 TASK-0a 가 정한 값이다. 「실제」 는 이 task 가 몸체를 둔 심볼, 「스텁」 은 시그니처만 맞추고 TASK-2 가 몸체를 채울 심볼이다.
 * 「타입」 은 값이 없는 타입 이름, 「기존」 은 출발 브랜치에 이미 있던 심볼, 「넓힘」 은 있던 심볼에 칸을 더한 것이다.
 * TASK-2 가 스텁 몸체를 채우고 `ResultLoadingFrameHeader` 를 더했다. `ResultBody` 는 export 이름이 바뀌지 않아 표에 없다.
 */
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

import { getResultServiceName } from "../../components/result-layout/messages";
import { RESULT_SPLIT_BODY_CLASS, RESULT_SPLIT_SLOT_CLASS } from "../../components/result-layout/layout";
import {
  LOADING_SERVICE_NAME_LINE_UX_KEY,
  RESULT_LAYOUT_UX_KEY,
  RESULT_SERVICE_NAME_LINE_UX_KEY,
} from "../../components/result-layout/ux-key-2";
import enUi from "../../i18n/en/ui.json";
import koUi from "../../i18n/ko/ui.json";
import * as resultLayoutBrowser from "../result-layout-browser";

const REPO_ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "..", "..");

type Status = "실제" | "스텁" | "타입" | "기존" | "넓힘";

const EXPORT_TABLE: readonly (readonly [string, readonly (readonly [string, Status])[]])[] = [
  ["apps/web/server/result-view/assemble.ts", [["RESULT_BODY_CHILD_ORDER", "기존"]]],
  [
    "apps/web/components/result-layout/layout.ts",
    [
      ["PaidSlotState", "기존"],
      ["ResultBodyLayout", "기존"],
      ["resultBodyLayout", "기존"],
      ["resultBodyGridRows", "실제"],
      ["RESULT_SPLIT_BODY_CLASS", "실제"],
      ["RESULT_SPLIT_SLOT_CLASS", "실제"],
    ],
  ],
  [
    "apps/web/components/result-layout/ux-key-2.ts",
    [
      ["RESULT_LAYOUT_UX_KEY", "실제"],
      ["RESULT_SERVICE_NAME_LINE_UX_KEY", "실제"],
      ["LOADING_SERVICE_NAME_LINE_UX_KEY", "실제"],
    ],
  ],
  [
    "apps/web/components/result-layout/ResultPageFrame.tsx",
    [
      ["ResultPageFrameProps", "넓힘"],
      ["ResultPageFrame", "기존"],
    ],
  ],
  [
    "apps/web/components/result-layout/ResultServiceNameLine.tsx",
    [
      ["ResultServiceNameLineProps", "실제"],
      ["ResultServiceNameLine", "실제"],
    ],
  ],
  ["apps/web/components/result-layout/ResultLoadingFrameHeader.tsx", [["ResultLoadingFrameHeader", "실제"]]],
  ["apps/web/components/result-layout/messages.ts", [["getResultServiceName", "실제"]]],
  [
    "apps/web/test-support/folded-out-chunks.ts",
    [
      ["FoldedOutChunk", "타입"],
      ["countFoldedOutChunks", "실제"],
    ],
  ],
  [
    "apps/web/test-support/paid-slot-golden.ts",
    [
      ["PaidSlotGoldenState", "타입"],
      ["PaidSlotGolden", "타입"],
      ["readPaidSlotGolden", "실제"],
      ["paidSlotInnerMarkup", "실제"],
      ["normalizePaidSlotMarkup", "실제"],
    ],
  ],
  [
    "apps/web/test-support/result-layout-browser.ts",
    [
      ["ResultLayoutRect", "타입"],
      ["ResultLayoutMeasure", "타입"],
      ["measureResultLayoutForTest", "실제"],
      ["closeResultLayoutBrowser", "실제"],
    ],
  ],
];

function hasExportLine(source: string, name: string): boolean {
  const pattern = new RegExp(`^export (?:type|interface|const|function|async function) ${name}\\b`, "m");
  return pattern.test(source);
}

describe("ADR-0054 6절 공개 이름", () => {
  it.each(EXPORT_TABLE)("%s 에 표의 이름마다 export 줄이 있다", (file, names) => {
    const source = readFileSync(join(REPO_ROOT, file), "utf8");
    expect(names.filter(([name]) => !hasExportLine(source, name)).map(([name]) => name)).toEqual([]);
  });

  it("한 파일 안에서 표의 이름이 서로 겹치지 않는다", () => {
    const repeated = EXPORT_TABLE.flatMap(([file, names]) =>
      names.filter(([name], index) => names.findIndex(([other]) => other === name) !== index).map(([name]) => `${file}:${name}`),
    );
    expect(repeated).toEqual([]);
  });
});

describe("ADR-0054 실제 심볼의 값", () => {
  it("이 에픽 Key 문자열 셋이 레지스트리 값과 같다", () => {
    expect([RESULT_LAYOUT_UX_KEY, RESULT_SERVICE_NAME_LINE_UX_KEY, LOADING_SERVICE_NAME_LINE_UX_KEY]).toEqual([
      "ux.result_expectation_gap_2.01.result_layout",
      "ux.result_expectation_gap_2.01.service_name_line",
      "ux.result_expectation_gap_2.02.service_name_line",
    ]);
  });

  it("두 단 클래스 이름은 옛 TASK-25 가 쓰던 이름 그대로다", () => {
    expect([RESULT_SPLIT_BODY_CLASS, RESULT_SPLIT_SLOT_CLASS]).toEqual(["result-split-body", "result-split-slot"]);
  });

  it("서비스 이름은 ko·en 판이 이미 쓰는 사이트 이름 문구(ui.json meta.brand)를 읽는다", () => {
    expect(getResultServiceName("ko")).toBe("교차운세");
    expect(getResultServiceName("ko")).toBe(koUi.meta.brand);
    expect(getResultServiceName("en")).toBe(enUi.meta.brand);
    expect(getResultServiceName("en")).not.toBe("");
  });

  it("브라우저 측정 도움은 import 만으로 브라우저나 서버를 띄우지 않는다", () => {
    expect(typeof resultLayoutBrowser.measureResultLayoutForTest).toBe("function");
    expect(typeof resultLayoutBrowser.closeResultLayoutBrowser).toBe("function");
  });
});
