// @vitest-environment node
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

import { PASTEL_TOKENS, pastelFade } from "../pastel-tokens";

const WEB_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../../..");
const OG_FILES = ["app/[locale]/result/[id]/opengraph-image.tsx", "app/[locale]/match/[id]/opengraph-image.tsx"];

describe("pastelFade", () => {
  it("모든 토큰에서 같은 색의 알파 0 판(#rrggbb00)을 낸다", () => {
    for (const token of Object.values(PASTEL_TOKENS)) {
      expect(pastelFade(token)).toBe(`${token}00`);
      expect(pastelFade(token)).toMatch(/^#[0-9a-f]{6}00$/);
    }
  });
});

describe("공유 이미지 배경 빛", () => {
  // 조각보 카드(ADR-0082)에는 그라데이션이 없다. 다시 쓰게 되면 이 검사가 지킨다.
  // transparent 는 투명한 검정이라 satori·resvg 가 그 사이를 회색으로 섞는다(S5 TC-epic-20261104-038 서명 실패).
  it.each(OG_FILES)("%s 의 그라데이션이 transparent 로 끝나지 않는다", (file) => {
    const source = readFileSync(resolve(WEB_ROOT, file), "utf8");
    const gradients = source.match(/radial-gradient\([^`]*/g) ?? [];
    for (const gradient of gradients) expect(gradient).not.toMatch(/\btransparent\b/);
  });
});
