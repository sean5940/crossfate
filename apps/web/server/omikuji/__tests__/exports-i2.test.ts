/**
 * ADR-0041 6절이 정한 새 공개 이름이 모두 그 경로에서 export 되는지 본다.
 * 이름은 `.planning/epics/omikuji-draw-i2/context/TASK-0a.md` 3절 순서로 든다. 아무도 import 하지 않는 스텁은
 * export 가 빠져도 typecheck 가 통과하므로 소스의 export 줄을 직접 찾는다(앞 증분 `exports.test.ts` 와 같은 방식).
 * 6절에 있어도 앞 증분 `exports.test.ts` 가 이미 보는 이름과 뒤 task 가 바꾸는 파일(`OmikujiDrawPanel.tsx` 의
 * 새 props·`events.ts` 의 `reward_*`·`handlers.ts`·`KR.ko.json`)은 이 표에 없다.
 */
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

const WEB_ROOT = fileURLToPath(new URL("../../../", import.meta.url));

function readSource(relativePath: string): string {
  return readFileSync(`${WEB_ROOT}${relativePath}`, "utf8");
}

/** 파일(apps/web 기준)과 그 파일이 내보내야 하는 이름 */
const EXPORT_TABLE: readonly (readonly [string, readonly string[]])[] = [
  ["server/omikuji/share-id.ts", ["SHARE_ID_LENGTH", "SHARE_ID_PATTERN", "newShareId"]],
  [
    "server/omikuji/paths.ts",
    [
      "omikujiSharePath",
      "OMIKUJI_SHARE_QUERY",
      "omikujiShareUrl",
      "OMIKUJI_PREVIEW_VERSION",
      "OMIKUJI_PREVIEW_SIZE",
      "omikujiPreviewPath",
      "OMIKUJI_BURNED_PREVIEW_PATH",
      "formatDrawDateKo",
    ],
  ],
  [
    "server/omikuji/verses.ts",
    [
      "OMIKUJI_MIN_VERSES_PER_GRADE",
      "HYUNG_FORBIDDEN_TERMS",
      "BURN_FORBIDDEN_TERMS",
      "BURN_TIME_PATTERN",
      "burnCopyViolations",
    ],
  ],
  [
    "server/omikuji/burn-store.ts",
    [
      "BURN_REQUEST_ID_PATTERN",
      "newBurnRequestId",
      "BURN_REQUEST_RETENTION_HOURS",
      "BurnRequestStatus",
      "BurnGrantResult",
      "OmikujiBurnStore",
      "getOmikujiBurnStore",
    ],
  ],
  ["server/omikuji/d1-burn-store.ts", ["createD1OmikujiBurnStore"]],
  ["server/omikuji/file-burn-store.ts", ["createFileOmikujiBurnStore"]],
  ["server/omikuji/memory-burn-store.ts", ["MemoryOmikujiBurnStore", "createMemoryOmikujiBurnStore"]],
  [
    "server/omikuji/burn.ts",
    [
      "OMIKUJI_BURNS_ENDPOINT",
      "burnOfferVisible",
      "BurnRequestErrorCode",
      "BurnRequestResponse",
      "BurnStatusResponse",
      "BurnDeps",
      "handleBurnRequest",
      "handleBurnStatus",
    ],
  ],
  ["app/api/omikuji/burns/route.ts", ["POST"]],
  ["app/api/omikuji/burns/[requestId]/route.ts", ["GET"]],
  [
    "server/omikuji/result-view.ts",
    ["OmikujiResultView", "OmikujiPageDeps", "loadResultView", "OmikujiSharedView", "loadSharedView"],
  ],
  [
    "components/omikuji/copy.ts",
    [
      "OmikujiDrawCopy",
      "OmikujiResultCopy",
      "OmikujiBurnCopy",
      "OMIKUJI_BURN_COPY_KO",
      "OmikujiSharedCopy",
      "OMIKUJI_SHARED_COPY_KO",
    ],
  ],
  ["components/omikuji/ux-key.ts", ["OmikujiI2Screen", "uxKeyI2"]],
  [
    "components/omikuji/sound.ts",
    [
      "SOUND_PREF_KEY",
      "OMIKUJI_SOUND_SRC",
      "SOUND_VOLUME",
      "SHAKE_CUE_INTERVAL_MS",
      "SHAKE_VIBRATION_MS",
      "OPEN_VIBRATION_PATTERN",
      "readSoundPreference",
      "writeSoundPreference",
      "SoundCue",
      "SoundPlayer",
      "createSoundPlayer",
      "vibrate",
      "FeedbackGate",
      "createFeedbackGate",
    ],
  ],
  ["components/omikuji/SoundToggle.tsx", ["SoundToggle"]],
  ["components/omikuji/burn-client.ts", ["PostBurnResult", "postBurnRequest", "waitForBurnGrant"]],
  [
    "components/omikuji/OmikujiBurnStage.tsx",
    ["OMIKUJI_BURN_DURATION_MS", "OMIKUJI_BURN_EASING", "OmikujiBurnStage"],
  ],
  ["components/omikuji/OmikujiBurnBlock.tsx", ["OmikujiBurnBlockProps", "OmikujiBurnBlock"]],
  ["components/omikuji/OmikujiBurnedView.tsx", ["OmikujiBurnedView"]],
  ["components/omikuji/OmikujiShared.tsx", ["OmikujiShared"]],
  ["components/omikuji/OmikujiShareNotFound.tsx", ["OmikujiShareNotFound"]],
  ["app/[locale]/omikuji/result/[day]/[n]/page.tsx", ["renderOmikujiResultPage"]],
  [
    "app/[locale]/omikuji/s/[shareId]/page.tsx",
    ["dynamic", "generateMetadata", "renderOmikujiSharedPage"],
  ],
  ["app/[locale]/legal/[slug]/editions/[date]/page.tsx", ["generateMetadata"]],
  ["i18n/legal/editions.ts", ["legalEditionHref", "findPastEdition"]],
  ["scripts/omikuji-preview/render.mts", ["PreviewSpec", "previewSpecs", "previewInputHash"]],
  [
    "test-support/omikuji.ts",
    [
      "OmikujiTestWorld",
      "createOmikujiTestWorld",
      "seedOmikujiDraw",
      "omikujiPageDeps",
      "seedOmikujiBurn",
      "HOLD_ADVANCE_MS",
    ],
  ],
];

/** 기본 export 로 페이지·not-found 를 내보내야 하는 새 라우트 파일 */
const DEFAULT_EXPORT_FILES: readonly string[] = [
  "app/[locale]/omikuji/s/[shareId]/page.tsx",
  "app/[locale]/omikuji/s/[shareId]/not-found.tsx",
  "app/[locale]/legal/[slug]/editions/[date]/page.tsx",
];

function hasExportLine(source: string, name: string): boolean {
  const pattern = new RegExp(`^export (?:type|interface|const|function|async function) ${name}\\b`, "m");
  return pattern.test(source);
}

describe("ADR-0041 6절 공개 이름", () => {
  it.each(EXPORT_TABLE)("%s 에 표의 이름마다 export 줄이 있다", (file, names) => {
    const source = readSource(file);
    expect(names.filter((name) => !hasExportLine(source, name))).toEqual([]);
  });

  it.each(DEFAULT_EXPORT_FILES)("%s 에 기본 export 줄이 있다", (file) => {
    expect(readSource(file)).toMatch(/^export default (?:async )?function \w+/m);
  });
});
