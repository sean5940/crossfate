import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

import { KR_PRIMARY_BUTTON, KR_SECONDARY_BUTTON } from "@/components/newyear/kr-ui";
import { FIELD_CLASS } from "@/components/ui/Field";

const WEB_ROOT = fileURLToPath(new URL("../../", import.meta.url));

/** 버튼 조합을 정의하는 곳이다. */
const BUTTON_SOURCE = "components/newyear/kr-ui.tsx";

/**
 * 모든 쪽의 묶음에 실려 공통 부품을 부르지 않는 오류 화면이다. 이 파일만 조합을 직접 적는다.
 * 공통 부품과 클래스가 같은지는 `components/error-screen/__tests__/error-screens.test.tsx` 가 본다.
 */
const INLINE_BUTTON_SCREEN = "app/[locale]/error.tsx";

const SKIPPED_DIRS = new Set(["__tests__", "node_modules"]);

/** 화면과 부품 소스 전부다. 시험은 뺀다. */
function screenSources(): { path: string; text: string }[] {
  const out: { path: string; text: string }[] = [];
  const walk = (dir: string) => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const path = join(dir, entry.name);
      if (entry.isDirectory()) {
        if (!SKIPPED_DIRS.has(entry.name)) walk(path);
      } else if (/\.(?:tsx?|css)$/.test(entry.name)) {
        out.push({ path: path.slice(WEB_ROOT.length), text: readFileSync(path, "utf8") });
      }
    }
  };
  walk(join(WEB_ROOT, "components"));
  walk(join(WEB_ROOT, "app"));
  return out;
}

function filesMatching(pattern: RegExp): string[] {
  return screenSources()
    .filter(({ text }) => pattern.test(text))
    .map(({ path }) => path);
}

/** 화면에 같은 문자열이 다시 적히면 한쪽만 고쳐지는 일이 되풀이된다. */
const SHARED_BUTTONS = {
  primary: "min-h-14 w-full items-center justify-center gap-2 rounded-[4px] bg-(--kr-hongwha)",
  secondary: "min-h-12 w-full items-center justify-center gap-2 rounded-[4px] border-[1.5px] border-(--kr-text)",
};

describe("공통 부품 하나로 그리는 화면", () => {
  it("옛 부품 파일이 없다", () => {
    const old = [
      "components/ui.ts",
      "components/omikuji/calm.ts",
      "components/Paywall.tsx",
      "components/StickyBuyBar.tsx",
      "components/premium/StickyBuyBar.tsx",
    ];
    expect(old.filter((path) => existsSync(join(WEB_ROOT, path)))).toEqual([]);
  });

  it("옛 부품을 부르거나 이름을 적은 소스가 없다", () => {
    expect(filesMatching(/components\/ui"|components\/Paywall|StickyBuyBar/)).toEqual([]);
    expect(filesMatching(/\bCalm[A-Z]\w*|\bCALM_\w+|omikuji\/calm|--radius-calm/)).toEqual([]);
  });

  it("화면 소스가 공통 버튼 조합을 직접 적지 않는다", () => {
    const repeats = screenSources().flatMap(({ path, text }) =>
      path === BUTTON_SOURCE || path === INLINE_BUTTON_SCREEN
        ? []
        : Object.entries(SHARED_BUTTONS)
            .filter(([, combo]) => text.includes(combo))
            .map(([name]) => `${path} → ${name}`),
    );
    expect(repeats, "components/ui/Button.tsx 를 쓴다").toEqual([]);
  });

  it("정의한 조합이 위 감시 문자열을 담고 있다", () => {
    // 감시 문자열과 실제 정의가 따로 놀면 위 검사가 아무것도 잡지 못한다.
    expect(KR_PRIMARY_BUTTON).toContain(SHARED_BUTTONS.primary);
    expect(KR_SECONDARY_BUTTON).toContain(SHARED_BUTTONS.secondary);
  });

  it("입력칸은 aria-invalid 로 표시하면 테두리 색이 바뀐다", () => {
    expect(FIELD_CLASS).toContain("aria-invalid:border-");
  });
});
